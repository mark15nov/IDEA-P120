"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AREAS, AreaKey } from "@/config/sectors/types";
import { useSector } from "@/lib/sector-context";
import {
  generateMockDiagnostic,
  DiagnosticResult,
} from "@/lib/diagnostic-engine";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ReportId = "semanal-13" | "diagnostico-1";

interface ReportListItem {
  id: ReportId;
  title: string;
  subtitle: string;
  type: "Semanal" | "Mensual" | "Diagnostico";
  date: string;
  status: "new" | "read";
}

// ---------------------------------------------------------------------------
// Area helpers
// ---------------------------------------------------------------------------

const areaByKey = Object.fromEntries(AREAS.map((a) => [a.key, a]));

const AREA_COLORS: Record<string, string> = {
  finanzas: "#ef4444",
  ventas: "#eab308",
  operaciones: "#f97316",
  clientes: "#22c55e",
  rrhh: "#3b82f6",
  marketing: "#a855f7",
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function TrendArrow({ trend }: { trend: "up" | "down" | "same" | "stable" }) {
  if (trend === "up") return <span className="text-green-400 text-xs font-bold">&#9650;</span>;
  if (trend === "down") return <span className="text-red-400 text-xs font-bold">&#9660;</span>;
  return <span className="text-text-muted text-xs">&rarr;</span>;
}

function ScoreRing({ score, color }: { score: number; color: string }) {
  const pct = (score / 10) * 100;
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0">
      <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
      <circle
        cx="24"
        cy="24"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform="rotate(-90 24 24)"
      />
      <text x="24" y="25" textAnchor="middle" dominantBaseline="central" fill={color} fontSize="14" fontWeight="700" fontFamily="monospace">
        {score}
      </text>
    </svg>
  );
}

function SeverityBadge({ severity }: { severity: "critico" | "precaucion" | "oportunidad" }) {
  const map = {
    critico: { label: "Critico", cls: "bg-red-500/15 text-red-400 border-red-500/30" },
    precaucion: { label: "Precaucion", cls: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30" },
    oportunidad: { label: "Oportunidad", cls: "bg-green-500/15 text-green-400 border-green-500/30" },
  };
  const { label, cls } = map[severity];
  return <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${cls}`}>{label}</span>;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">{children}</h3>;
}

// ---------------------------------------------------------------------------
// Helpers to derive report data from DiagnosticResult
// ---------------------------------------------------------------------------

function normalizeTrend(t: "up" | "down" | "stable"): "up" | "down" | "same" {
  if (t === "stable") return "same";
  return t;
}

function deriveLoBueno(diag: DiagnosticResult): string[] {
  return diag.findings
    .filter((f) => f.severity === "oportunidad")
    .map((f) => f.title)
    .slice(0, 4);
}

function deriveNecesitaAtencion(diag: DiagnosticResult): string[] {
  return diag.findings
    .filter((f) => f.severity === "critico" || f.severity === "precaucion")
    .map((f) => f.title)
    .slice(0, 4);
}

function deriveFoco(diag: DiagnosticResult): string[] {
  // Top 3 critical/precaucion findings -> first action of each
  return diag.findings
    .filter((f) => f.severity === "critico" || f.severity === "precaucion")
    .slice(0, 3)
    .map((f) => f.actions[0] || f.title);
}

// ---------------------------------------------------------------------------
// Report: Semanal Sem.13
// ---------------------------------------------------------------------------

function ReporteSemanal({
  diag,
  sectorName,
  sectorEmoji,
  kpiNames,
}: {
  diag: DiagnosticResult;
  sectorName: string;
  sectorEmoji: string;
  kpiNames: string[];
}) {
  const scorecard = AREAS.map((area) => ({
    area: area.key,
    score: diag.scores[area.key]?.score ?? 5,
    trend: normalizeTrend(diag.scores[area.key]?.trend ?? "stable"),
  }));

  const loBueno = deriveLoBueno(diag);
  const necesitaAtencion = deriveNecesitaAtencion(diag);
  const foco = deriveFoco(diag);

  // Build a generic KPI table from the sector's kpi list
  const kpiTable = kpiNames.slice(0, 6).map((name) => ({
    name,
    thisWeek: "--",
    lastWeek: "--",
    delta: "--",
    positive: true,
  }));

  // Compute average score
  const scores = Object.values(diag.scores).map((s) => s.score);
  const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : "0";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Reporte Semanal</h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Semana 13 — <span className="font-mono">24-30 Marzo 2026</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-brand/10 text-brand border border-brand/20 font-medium">
            {sectorEmoji} {sectorName}
          </span>
          <button className="text-xs px-3 py-1.5 rounded-lg bg-white/5 border border-border-subtle text-brand font-medium hover:border-brand/40 hover:bg-brand/5 transition-all">
            Descargar PDF ↓
          </button>
        </div>
      </div>

      {/* Resumen Ejecutivo */}
      <div className="glass-card rounded-xl p-5 border-l-2 border-brand">
        <SectionTitle>Resumen Ejecutivo</SectionTitle>
        <p className="text-sm text-text-secondary leading-relaxed">
          {diag.summary}
        </p>
      </div>

      {/* Scorecard */}
      <div>
        <SectionTitle>Scorecard de la Semana</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {scorecard.map((item) => {
            const area = areaByKey[item.area];
            const color = AREA_COLORS[item.area];
            return (
              <motion.div
                key={item.area}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card rounded-xl p-3 flex flex-col items-center gap-1.5 text-center"
              >
                <ScoreRing score={item.score} color={color} />
                <span className="text-[11px] font-medium text-text-secondary">{area.name}</span>
                <TrendArrow trend={item.trend} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Lo Bueno / Necesita Atencion */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Lo Bueno */}
        <div className="glass-card rounded-xl p-5 border-t-2 border-green-500/40">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-green-500/15 flex items-center justify-center text-[10px] text-green-400">&#10003;</span>
            <SectionTitle>Lo Bueno</SectionTitle>
          </div>
          <ul className="space-y-2.5">
            {loBueno.length > 0 ? (
              loBueno.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-text-secondary leading-relaxed">
                  <span className="text-green-400 shrink-0 mt-0.5">+</span>
                  {item}
                </li>
              ))
            ) : (
              <li className="text-sm text-text-muted italic">Sin hallazgos positivos identificados aun.</li>
            )}
          </ul>
        </div>

        {/* Necesita Atencion */}
        <div className="glass-card rounded-xl p-5 border-t-2 border-red-500/40">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-red-500/15 flex items-center justify-center text-[10px] text-red-400">!</span>
            <SectionTitle>Necesita Atencion</SectionTitle>
          </div>
          <ul className="space-y-2.5">
            {necesitaAtencion.length > 0 ? (
              necesitaAtencion.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-text-secondary leading-relaxed">
                  <span className="text-red-400 shrink-0 mt-0.5">&minus;</span>
                  {item}
                </li>
              ))
            ) : (
              <li className="text-sm text-text-muted italic">Sin alertas criticas esta semana.</li>
            )}
          </ul>
        </div>
      </div>

      {/* Foco de la Semana */}
      <div className="glass-card rounded-xl p-5">
        <SectionTitle>Foco de la Semana</SectionTitle>
        <ol className="space-y-3">
          {foco.length > 0 ? (
            foco.map((item, i) => (
              <li key={i} className="flex gap-3 text-sm text-text-secondary leading-relaxed">
                <span className="font-mono text-brand font-bold shrink-0 w-5 text-right">{i + 1}.</span>
                {item}
              </li>
            ))
          ) : (
            <li className="text-sm text-text-muted italic">Mantener el rumbo actual.</li>
          )}
        </ol>
      </div>

      {/* KPIs vs Semana Anterior */}
      <div className="glass-card rounded-xl p-5 overflow-x-auto">
        <SectionTitle>KPIs del Sector</SectionTitle>
        <table className="w-full text-sm min-w-[480px]">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left py-2 text-text-muted font-medium text-xs">KPI</th>
              <th className="text-right py-2 text-text-muted font-medium text-xs">Esta semana</th>
              <th className="text-right py-2 text-text-muted font-medium text-xs">Sem. anterior</th>
              <th className="text-right py-2 text-text-muted font-medium text-xs">Delta</th>
            </tr>
          </thead>
          <tbody>
            {kpiTable.map((row, i) => (
              <tr key={i} className="border-b border-border-subtle/50 last:border-0">
                <td className="py-2.5 text-text-secondary">{row.name}</td>
                <td className="py-2.5 text-right font-mono text-text-primary font-medium">{row.thisWeek}</td>
                <td className="py-2.5 text-right font-mono text-text-muted">{row.lastWeek}</td>
                <td className={`py-2.5 text-right font-mono font-semibold ${row.positive ? "text-green-400" : "text-red-400"}`}>
                  {row.delta}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Report: Diagnostico Inicial
// ---------------------------------------------------------------------------

function ReporteDiagnostico({
  diag,
  sectorName,
  sectorEmoji,
}: {
  diag: DiagnosticResult;
  sectorName: string;
  sectorEmoji: string;
}) {
  const diagScores = AREAS.map((area) => ({
    area: area.key,
    score: diag.scores[area.key]?.score ?? 5,
  }));

  const scores = diagScores.map((s) => s.score);
  const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : "0";

  // Identify strong and weak areas for the summary text
  const sortedAreas = [...diagScores].sort((a, b) => b.score - a.score);
  const strongAreas = sortedAreas.filter((a) => a.score >= 6).slice(0, 2);
  const weakAreas = sortedAreas.filter((a) => a.score <= 4).slice(0, 2);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Diagnostico Inicial</h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Diagnostico de ingreso — <span className="font-mono">{diag.date}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-medium">
            {sectorEmoji} {sectorName}
          </span>
          <button className="text-xs px-3 py-1.5 rounded-lg bg-white/5 border border-border-subtle text-brand font-medium hover:border-brand/40 hover:bg-brand/5 transition-all">
            Descargar PDF ↓
          </button>
        </div>
      </div>

      {/* Score cards */}
      <div>
        <SectionTitle>Scorecard General</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {diagScores.map((item) => {
            const area = areaByKey[item.area];
            const color = AREA_COLORS[item.area];
            return (
              <motion.div
                key={item.area}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card rounded-xl p-3 flex flex-col items-center gap-1.5 text-center"
              >
                <ScoreRing score={item.score} color={color} />
                <span className="text-[11px] font-medium text-text-secondary">{area.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Overall score */}
      <div className="glass-card rounded-xl p-5 flex items-center gap-5">
        <div className="text-center">
          <div className="font-mono text-4xl font-bold text-brand">{avgScore}</div>
          <div className="text-[10px] text-text-muted uppercase tracking-wider mt-1">Promedio General</div>
        </div>
        <div className="h-12 w-px bg-border-subtle" />
        <p className="text-sm text-text-secondary leading-relaxed">
          {diag.summary}
        </p>
      </div>

      {/* Findings */}
      <div>
        <SectionTitle>Hallazgos Principales</SectionTitle>
        <div className="space-y-3">
          {diag.findings.slice(0, 6).map((finding, i) => {
            const area = areaByKey[finding.area];
            const color = AREA_COLORS[finding.area];
            return (
              <motion.div
                key={finding.id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-xl p-5"
                style={{ borderLeft: `3px solid ${color}` }}
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-sm font-semibold text-text-primary">{finding.title}</span>
                  <SeverityBadge severity={finding.severity} />
                  <span className="text-[10px] text-text-muted ml-auto">{area?.icon} {area?.name}</span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{finding.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Report content renderer
// ---------------------------------------------------------------------------

function ReportContent({
  reportId,
  diag,
  sectorName,
  sectorEmoji,
  kpiNames,
}: {
  reportId: ReportId;
  diag: DiagnosticResult;
  sectorName: string;
  sectorEmoji: string;
  kpiNames: string[];
}) {
  switch (reportId) {
    case "semanal-13":
      return (
        <ReporteSemanal
          diag={diag}
          sectorName={sectorName}
          sectorEmoji={sectorEmoji}
          kpiNames={kpiNames}
        />
      );
    case "diagnostico-1":
      return (
        <ReporteDiagnostico
          diag={diag}
          sectorName={sectorName}
          sectorEmoji={sectorEmoji}
        />
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Type badge color helper
// ---------------------------------------------------------------------------

function typeBadge(type: string) {
  switch (type) {
    case "Semanal":
      return "bg-blue-500/10 text-blue-400";
    case "Mensual":
      return "bg-brand/10 text-brand";
    case "Diagnostico":
      return "bg-purple-500/10 text-purple-400";
    default:
      return "bg-white/5 text-text-muted";
  }
}

function typeIcon(type: string) {
  switch (type) {
    case "Semanal":
      return "📋";
    case "Mensual":
      return "📊";
    case "Diagnostico":
      return "🔍";
    default:
      return "📄";
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ReportesPage() {
  const { sectorId, config, answers } = useSector();
  const [selectedId, setSelectedId] = useState<ReportId | null>(null);

  // Build / cache diagnostic result
  const diagnostic = useMemo<DiagnosticResult>(() => {
    const key = `diagnostic_result_${sectorId}`;
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem(key);
      if (stored) {
        try {
          return JSON.parse(stored) as DiagnosticResult;
        } catch {}
      }
    }
    const result = generateMockDiagnostic(sectorId, config.name, answers);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(key, JSON.stringify(result));
    }
    return result;
  }, [sectorId, config.name, answers]);

  const kpiNames = config.kpis.map((k) => k.name);

  const MOCK_REPORTES: ReportListItem[] = [
    {
      id: "semanal-13",
      title: "Reporte Semanal — Sem. 13",
      subtitle: "24-30 Marzo 2026",
      type: "Semanal",
      date: "30 Mar 2026",
      status: "new",
    },
    {
      id: "diagnostico-1",
      title: "Diagnostico Inicial",
      subtitle: `Diagnostico de ingreso — ${config.name}`,
      type: "Diagnostico",
      date: diagnostic.date ? new Date(diagnostic.date).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }) : "5 Mar 2026",
      status: "read",
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      {/* Page header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Reportes</h1>
        <p className="text-text-secondary text-sm mt-1">
          Reportes generados automaticamente con IA basados en tus datos.
        </p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Report list -- sidebar on desktop, top on mobile */}
        <div className={`${selectedId ? "lg:w-72" : "w-full max-w-2xl"} shrink-0 space-y-2 transition-all duration-300`}>
          {MOCK_REPORTES.map((reporte, index) => {
            const isSelected = selectedId === reporte.id;
            return (
              <motion.button
                key={reporte.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedId(isSelected ? null : reporte.id)}
                className={`w-full text-left glass-card rounded-xl p-4 flex items-center gap-3 transition-all duration-200 ${
                  isSelected
                    ? "ring-1 ring-brand/40 bg-brand/5"
                    : "hover:bg-white/[0.06] cursor-pointer"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0 ${
                    reporte.type === "Mensual"
                      ? "bg-brand/10"
                      : reporte.type === "Diagnostico"
                      ? "bg-purple-500/10"
                      : "bg-blue-500/10"
                  }`}
                >
                  {typeIcon(reporte.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate text-text-primary">{reporte.title}</p>
                    {reporte.status === "new" && <span className="shrink-0 w-2 h-2 rounded-full bg-brand" />}
                  </div>
                  <p className="text-xs text-text-muted truncate">{reporte.subtitle}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeBadge(reporte.type)}`}>
                    {reporte.type}
                  </span>
                  <span className="text-[10px] text-text-muted">{reporte.date}</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Report content panel */}
        <AnimatePresence mode="wait">
          {selectedId && (
            <motion.div
              key={selectedId}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="flex-1 min-w-0"
            >
              <ReportContent
                reportId={selectedId}
                diag={diagnostic}
                sectorName={config.name}
                sectorEmoji={config.emoji}
                kpiNames={kpiNames}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!selectedId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hidden lg:flex flex-1 items-center justify-center"
          >
            <div className="text-center text-text-muted">
              <div className="text-4xl mb-3 opacity-30">📄</div>
              <p className="text-sm">Selecciona un reporte para verlo</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
