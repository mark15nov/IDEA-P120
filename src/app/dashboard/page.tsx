"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AREAS } from "@/config/sectors/types";
import type { AreaKey, KPIConfig } from "@/config/sectors/types";
import { ScoreGauge } from "@/components/ui/ScoreGauge";
import { useSector } from "@/lib/sector-context";
import { generateMockDiagnostic } from "@/lib/diagnostic-engine";
import type { DiagnosticResult } from "@/lib/diagnostic-engine";
import Link from "next/link";

// ---------------------------------------------------------------------------
// Helpers: generate KPI display values from config + diagnostic result
// ---------------------------------------------------------------------------

function seededRandom(seed: string): () => number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return () => {
    h = (h ^ (h >>> 16)) * 0x45d9f3b;
    h = (h ^ (h >>> 16)) * 0x45d9f3b;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 0xffffffff;
  };
}

function formatKPIValue(value: number, format: KPIConfig["format"]): string {
  switch (format) {
    case "currency":
      if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
      if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
      return `$${value.toFixed(0)}`;
    case "percentage":
      return `${value.toFixed(1)}%`;
    case "days":
      return `${Math.round(value)}`;
    case "number":
    default:
      if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
      if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
      return `${Math.round(value)}`;
  }
}

function getKPIUnit(format: KPIConfig["format"]): string {
  switch (format) {
    case "days":
      return "dias";
    case "currency":
    case "percentage":
      return "";
    case "number":
    default:
      return "";
  }
}

interface ComputedKPI {
  name: string;
  value: string;
  unit: string;
  benchmark: string;
  status: "danger" | "warning" | "ok";
  area: AreaKey;
  sparkline: number[];
}

function computeKPIs(
  kpiConfigs: KPIConfig[],
  result: DiagnosticResult,
  answers: Record<string, string | number>
): ComputedKPI[] {
  return kpiConfigs.map((kpi) => {
    const rng = seededRandom(kpi.id + result.sectorId);
    const areaScore = result.scores[kpi.area];
    const scoreNorm = (areaScore?.score ?? 5) / 10;

    // Generate a plausible value within/near the benchmark range
    const bMin = kpi.benchmarkMin ?? 0;
    const bMax = kpi.benchmarkMax ?? 100;
    const range = bMax - bMin;

    // Score-based offset: low scores push value outside benchmark
    let baseValue: number;
    if (kpi.higherIsBetter) {
      // Low score means value below benchmark
      baseValue = bMin + range * (0.3 + scoreNorm * 0.6) + (rng() - 0.5) * range * 0.3;
    } else {
      // Low score means value above benchmark (bad = high)
      baseValue = bMax - range * (0.3 + scoreNorm * 0.6) + (rng() - 0.5) * range * 0.3;
    }
    baseValue = Math.max(0, baseValue);

    // Determine status
    let status: "danger" | "warning" | "ok";
    if (kpi.higherIsBetter) {
      if (baseValue < bMin) status = "danger";
      else if (baseValue < bMin + range * 0.2) status = "warning";
      else status = "ok";
    } else {
      if (baseValue > bMax) status = "danger";
      else if (baseValue > bMax - range * 0.2) status = "warning";
      else status = "ok";
    }

    // Override with score-based heuristic for consistency
    if (areaScore && areaScore.score <= 3) status = "danger";
    else if (areaScore && areaScore.score <= 5) status = status === "ok" ? "warning" : status;

    // Benchmark label
    const benchmarkLabel =
      kpi.benchmarkMin != null && kpi.benchmarkMax != null
        ? `${formatKPIValue(kpi.benchmarkMin, kpi.format)} - ${formatKPIValue(kpi.benchmarkMax, kpi.format)}`
        : kpi.benchmarkMax != null
          ? `< ${formatKPIValue(kpi.benchmarkMax, kpi.format)}`
          : kpi.benchmarkMin != null
            ? `> ${formatKPIValue(kpi.benchmarkMin, kpi.format)}`
            : "N/A";

    // Generate sparkline (6 points trending toward current value)
    const sparkline: number[] = [];
    const trendDir = areaScore?.trend === "up" ? 1 : areaScore?.trend === "down" ? -1 : 0;
    for (let i = 0; i < 6; i++) {
      const noise = (rng() - 0.5) * range * 0.15;
      const trendOffset = trendDir * (i - 5) * range * 0.03;
      sparkline.push(Math.max(0, baseValue + trendOffset + noise));
    }

    return {
      name: kpi.name,
      value: formatKPIValue(baseValue, kpi.format),
      unit: getKPIUnit(kpi.format),
      benchmark: benchmarkLabel,
      status,
      area: kpi.area,
      sparkline,
    };
  });
}

// ---------------------------------------------------------------------------
// Compute alerts from diagnostic findings
// ---------------------------------------------------------------------------

interface AlertItem {
  id: string;
  area: AreaKey;
  severity: "critico" | "precaucion" | "oportunidad";
  title: string;
  time: string;
}

function computeAlerts(result: DiagnosticResult): AlertItem[] {
  const times = ["Hace 2 horas", "Hace 5 horas", "Hace 1 dia", "Hace 2 dias", "Hace 3 dias"];
  return result.findings.slice(0, 3).map((f, i) => ({
    id: f.id,
    area: f.area,
    severity: f.severity,
    title: f.title,
    time: times[i] ?? "Hace 1 dia",
  }));
}

// ---------------------------------------------------------------------------
// Generate AI summary from diagnostic result
// ---------------------------------------------------------------------------

function buildAISummary(result: DiagnosticResult, sectorName: string): string {
  const criticalFindings = result.findings.filter((f) => f.severity === "critico");
  const warningFindings = result.findings.filter((f) => f.severity === "precaucion");
  const criticalCount = criticalFindings.length;
  const warningCount = warningFindings.length;

  const parts: string[] = [];

  parts.push(
    `Tu ${sectorName.toLowerCase()} tiene ${criticalCount} hallazgo${criticalCount !== 1 ? "s" : ""} critico${criticalCount !== 1 ? "s" : ""} esta semana.`
  );

  // Mention top 2 critical findings
  criticalFindings.slice(0, 2).forEach((f) => {
    parts.push(f.title + ".");
  });

  // Mention a warning if space allows
  if (warningFindings.length > 0) {
    parts.push(warningFindings[0].title + ".");
  }

  if (warningCount > 1) {
    parts.push(`Hay ${warningCount - 1} precaucion${warningCount - 1 !== 1 ? "es" : ""} adicional${warningCount - 1 !== 1 ? "es" : ""} por revisar.`);
  }

  return parts.join(" ");
}

// ---------------------------------------------------------------------------
// Mini Sparkline (bigger: 80x32)
// ---------------------------------------------------------------------------
function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const h = 32;
  const w = 80;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`)
    .join(" ");

  return (
    <svg width={w} height={h} className="opacity-70">
      <polyline fill="none" stroke={color} strokeWidth="2" points={points} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Toggle Switch
// ---------------------------------------------------------------------------
function ToggleSwitch({
  enabled,
  onToggle,
  color,
}: {
  enabled: boolean;
  onToggle: () => void;
  color: string;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none"
      style={{ backgroundColor: enabled ? color : "rgba(255,255,255,0.15)" }}
    >
      <motion.span
        className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm"
        animate={{ x: enabled ? 18 : 3 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Section Divider
// ---------------------------------------------------------------------------
function SectionDivider() {
  return (
    <div className="my-12 flex items-center gap-4">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Load or generate diagnostic result
// ---------------------------------------------------------------------------
function loadOrGenerateDiagnostic(
  sectorId: string,
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  if (typeof window !== "undefined") {
    const stored = sessionStorage.getItem(`diagnostic_result_${sectorId}`);
    if (stored) {
      try {
        return JSON.parse(stored) as DiagnosticResult;
      } catch {
        // fall through
      }
    }
  }
  const result = generateMockDiagnostic(sectorId, sectorName, answers);
  if (typeof window !== "undefined") {
    sessionStorage.setItem(`diagnostic_result_${sectorId}`, JSON.stringify(result));
  }
  return result;
}

// ---------------------------------------------------------------------------
// Dashboard Page
// ---------------------------------------------------------------------------
export default function DashboardHome() {
  const { sectorId, config, answers } = useSector();

  const diagnosticResult = useMemo(
    () => loadOrGenerateDiagnostic(sectorId, config.name, answers),
    [sectorId, config.name, answers]
  );

  const scores = diagnosticResult.scores;

  const kpis = useMemo(
    () => computeKPIs(config.kpis, diagnosticResult, answers),
    [config.kpis, diagnosticResult, answers]
  );

  const alerts = useMemo(
    () => computeAlerts(diagnosticResult),
    [diagnosticResult]
  );

  const aiSummary = useMemo(
    () => buildAISummary(diagnosticResult, config.name),
    [diagnosticResult, config.name]
  );

  const greeting =
    new Date().getHours() < 12
      ? "Buenos dias"
      : new Date().getHours() < 18
        ? "Buenas tardes"
        : "Buenas noches";

  const [enabledAreas, setEnabledAreas] = useState<Set<string>>(
    () => new Set(AREAS.map((a) => a.key))
  );

  const toggleArea = (key: string) => {
    setEnabledAreas((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const visibleKPIs = kpis.filter((kpi) => enabledAreas.has(kpi.area));

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto space-y-0 min-h-screen">
      {/* ----------------------------------------------------------------- */}
      {/* Header                                                            */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-text-primary">
          {greeting} — aqui esta el pulso de tu {config.name.toLowerCase()}
        </h1>
      </motion.div>

      {/* ----------------------------------------------------------------- */}
      {/* AI Summary — glass card with brand border (orange tint)            */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mb-12 glass-card rounded-2xl border border-brand/20 p-6 lg:p-8 relative overflow-hidden"
      >
        {/* Subtle glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-brand/10 blur-3xl" />

        <div className="flex items-start gap-4 relative z-10">
          <div className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-lg">
            🧠
          </div>
          <div>
            <h2 className="text-sm font-semibold text-brand uppercase tracking-wider mb-2">
              Resumen IA de la Semana
            </h2>
            <p className="text-text-secondary text-base leading-relaxed">
              {aiSummary}
            </p>
          </div>
        </div>
      </motion.div>

      <SectionDivider />

      {/* ----------------------------------------------------------------- */}
      {/* Scorecard                                                         */}
      {/* ----------------------------------------------------------------- */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-12"
      >
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-xl lg:text-2xl font-semibold tracking-tight text-text-primary">
            Scorecard General
          </h2>
          <p className="text-sm text-text-muted">
            Toca el switch para activar / desactivar un area
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {AREAS.map((area, index) => {
            const data = scores[area.key];
            const isEnabled = enabledAreas.has(area.key);
            const trendValue =
              data.trend === "up"
                ? Math.round(Math.random() * 5 + 1)
                : data.trend === "down"
                  ? -Math.round(Math.random() * 5 + 1)
                  : 0;

            return (
              <motion.div
                key={area.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + index * 0.06 }}
                className={`glass-card glass-card-hover rounded-2xl p-6 transition-all duration-300 ${
                  isEnabled ? "opacity-100" : "opacity-40 grayscale"
                }`}
                style={{
                  borderTop: `4px solid ${isEnabled ? area.color : "#6b7280"}`,
                }}
              >
                {/* Top row: icon + name + toggle */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{area.icon}</span>
                    <span className="font-semibold text-base text-text-primary">
                      {area.name}
                    </span>
                  </div>
                  <ToggleSwitch
                    enabled={isEnabled}
                    onToggle={() => toggleArea(area.key)}
                    color={area.color}
                  />
                </div>

                {/* Gauge + trend */}
                <div className="flex items-end justify-between">
                  <div className="flex flex-col items-center">
                    <ScoreGauge
                      score={data.score}
                      size={100}
                      color={area.color}
                    />
                  </div>

                  <div className="text-right space-y-1 pb-1">
                    <div className="flex items-center justify-end gap-1.5">
                      <span
                        className={`text-sm font-semibold ${
                          data.trend === "up"
                            ? "text-green-400"
                            : data.trend === "down"
                              ? "text-red-400"
                              : "text-text-muted"
                        }`}
                      >
                        {data.trend === "up"
                          ? "↑"
                          : data.trend === "down"
                            ? "↓"
                            : "→"}{" "}
                        {Math.abs(trendValue)}%
                      </span>
                    </div>
                    <p className="text-xs text-text-muted max-w-[140px] text-right leading-snug">
                      {data.mainKPI}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      <SectionDivider />

      {/* ----------------------------------------------------------------- */}
      {/* KPIs (only for enabled areas)                                      */}
      {/* ----------------------------------------------------------------- */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-12"
      >
        <h2 className="text-xl lg:text-2xl font-semibold tracking-tight text-text-primary mb-6">
          KPIs Principales
        </h2>

        {visibleKPIs.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center">
            <p className="text-text-muted text-base">
              Activa al menos un area para ver sus KPIs.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {visibleKPIs.map((kpi, index) => {
                const areaConfig = AREAS.find((a) => a.key === kpi.area);
                return (
                  <motion.div
                    key={kpi.name}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.04 }}
                    className="glass-card glass-card-hover rounded-2xl p-6"
                  >
                    {/* Header: name + area badge + sparkline */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="space-y-1.5">
                        <p className="text-sm font-medium text-text-secondary">
                          {kpi.name}
                        </p>
                        <span
                          className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: `${areaConfig?.color}15`,
                            color: areaConfig?.color,
                          }}
                        >
                          {areaConfig?.name}
                        </span>
                      </div>
                      <MiniSparkline
                        data={kpi.sparkline}
                        color={
                          kpi.status === "danger"
                            ? "#f87171"
                            : kpi.status === "warning"
                              ? "#facc15"
                              : "#4ade80"
                        }
                      />
                    </div>

                    {/* Big number */}
                    <div className="flex items-baseline gap-2 mb-3">
                      <span
                        className={`text-4xl font-bold font-mono ${
                          kpi.status === "danger"
                            ? "text-red-400"
                            : kpi.status === "warning"
                              ? "text-yellow-400"
                              : "text-green-400"
                        }`}
                      >
                        {kpi.value}
                      </span>
                      {kpi.unit && (
                        <span className="text-text-muted text-sm">
                          {kpi.unit}
                        </span>
                      )}
                    </div>

                    {/* Benchmark bar */}
                    <div className="flex items-center gap-3">
                      {kpi.status === "ok" ? (
                        <span className="text-xs px-2.5 py-1 rounded-lg bg-green-400/10 text-green-400 font-medium">
                          Dentro del benchmark
                        </span>
                      ) : (
                        <span
                          className={`text-xs px-2.5 py-1 rounded-lg font-medium ${
                            kpi.status === "danger"
                              ? "bg-red-400/10 text-red-400"
                              : "bg-yellow-400/10 text-yellow-400"
                          }`}
                        >
                          {kpi.status === "danger"
                            ? "Fuera de benchmark"
                            : "Cerca del limite"}
                        </span>
                      )}
                      <span className="text-xs text-text-muted">
                        Benchmark: {kpi.benchmark}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </motion.section>

      <SectionDivider />

      {/* ----------------------------------------------------------------- */}
      {/* Alerts                                                            */}
      {/* ----------------------------------------------------------------- */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mb-12"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl lg:text-2xl font-semibold tracking-tight text-text-primary">
            Alertas Recientes
          </h2>
          <Link
            href="/dashboard/alertas"
            className="text-sm text-brand hover:underline"
          >
            Ver todas →
          </Link>
        </div>

        <div className="space-y-4">
          {alerts.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center">
              <p className="text-text-muted text-base">
                No hay alertas activas. Todo se ve bien.
              </p>
            </div>
          ) : (
            alerts.map((alert) => {
              const area = AREAS.find((a) => a.key === alert.area);
              return (
                <Link
                  key={alert.id}
                  href="/dashboard/alertas"
                  className="glass-card glass-card-hover rounded-2xl p-5 flex items-center gap-5 transition-colors block"
                  style={{ borderLeft: `4px solid ${area?.color}` }}
                >
                  <div
                    className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl text-lg"
                    style={{ backgroundColor: `${area?.color}15` }}
                  >
                    {area?.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary leading-snug">
                      {alert.title}
                    </p>
                    <p className="text-xs text-text-muted mt-1">{alert.time}</p>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-medium px-3 py-1 rounded-lg ${
                      alert.severity === "critico"
                        ? "bg-red-400/10 text-red-400"
                        : alert.severity === "precaucion"
                          ? "bg-yellow-400/10 text-yellow-400"
                          : "bg-blue-400/10 text-blue-400"
                    }`}
                  >
                    {alert.severity === "critico"
                      ? "Critico"
                      : alert.severity === "precaucion"
                        ? "Precaucion"
                        : "Oportunidad"}
                  </span>
                </Link>
              );
            })
          )}
        </div>
      </motion.section>

      <SectionDivider />

      {/* ----------------------------------------------------------------- */}
      {/* Quick Actions                                                     */}
      {/* ----------------------------------------------------------------- */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="pb-8"
      >
        <h2 className="text-xl lg:text-2xl font-semibold tracking-tight text-text-primary mb-6">
          Acciones Rapidas
        </h2>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/dashboard/datos"
            className="px-6 py-3 bg-brand text-white font-medium rounded-3xl hover:bg-brand-light transition-colors text-sm shadow-sm"
          >
            + Registrar venta
          </Link>
          <Link
            href="/dashboard/datos"
            className="px-6 py-3 bg-red-500 text-white font-medium rounded-3xl hover:bg-red-600 transition-colors text-sm shadow-sm"
          >
            + Registrar gasto
          </Link>
          <Link
            href="/dashboard/chat"
            className="px-6 py-3 glass-card text-text-primary font-medium rounded-3xl hover:bg-white/5 transition-colors text-sm"
          >
            Preguntar a IA
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
