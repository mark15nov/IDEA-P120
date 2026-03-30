"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { ScoreGauge } from "@/components/ui/ScoreGauge";
import { AREAS } from "@/config/sectors/types";
import type { DiagnosticResult, Finding } from "@/lib/diagnostic-engine";

function SeverityBadge({ severity }: { severity: Finding["severity"] }) {
  const styles = {
    critico: "bg-red-500/10 text-red-400 border-red-500/20",
    precaucion: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    oportunidad: "bg-green-500/10 text-green-400 border-green-500/20",
  };
  const labels = {
    critico: "🔴 Crítico",
    precaucion: "🟡 Precaución",
    oportunidad: "🟢 Oportunidad",
  };
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium border ${styles[severity]}`}
    >
      {labels[severity]}
    </span>
  );
}

function AreaBadge({ areaKey }: { areaKey: string }) {
  const area = AREAS.find((a) => a.key === areaKey);
  if (!area) return null;
  return (
    <span
      className="inline-block px-2 py-0.5 rounded-md text-xs font-medium"
      style={{ backgroundColor: area.color + "15", color: area.color }}
    >
      {area.icon} {area.name}
    </span>
  );
}

function FindingCard({
  finding,
  index,
  locked,
}: {
  finding: Finding;
  index: number;
  locked: boolean;
}) {
  const [expanded, setExpanded] = useState(index < 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index }}
      className="glass-card rounded-xl overflow-hidden"
    >
      <button
        onClick={() => !locked && setExpanded(!expanded)}
        className="w-full p-5 text-left"
      >
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <AreaBadge areaKey={finding.area} />
          <SeverityBadge severity={finding.severity} />
        </div>
        <h3 className="text-lg font-semibold">{finding.title}</h3>
      </button>

      <div className={`relative ${locked ? "content-locked" : ""}`}>
        {expanded && !locked && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-5 pb-5 space-y-4"
          >
            <p className="text-text-secondary">{finding.description}</p>

            <div className="rounded-lg p-4" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <p className="text-sm text-text-muted mb-1">Impacto estimado</p>
              <p className="text-lg font-semibold font-mono text-warning">
                {finding.impact}
              </p>
            </div>

            <div>
              <p className="text-sm text-text-muted mb-2">
                Acciones recomendadas
              </p>
              <ol className="space-y-2">
                {finding.actions.map((action, i) => (
                  <li
                    key={i}
                    className="flex gap-3 text-sm text-text-secondary"
                  >
                    <span className="shrink-0 w-5 h-5 bg-brand/20 text-brand rounded-full flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    {action}
                  </li>
                ))}
              </ol>
            </div>

            <div className="glass-card rounded-lg p-3">
              <p className="text-xs text-text-muted">
                📊 Benchmark del sector: {finding.benchmark}
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {locked && (
        <div className="absolute inset-0 flex items-center justify-center bg-bg-primary/60 backdrop-blur rounded-xl">
          <div className="text-center">
            <span className="text-3xl mb-2 block">🔒</span>
            <p className="text-text-secondary text-sm">
              Regístrate gratis para desbloquear
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function ResultadoPage() {
  const params = useParams();
  const router = useRouter();
  const sectorId = params.sector as string;
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(`diagnostic_result_${sectorId}`);
    if (!stored) {
      router.push(`/diagnostico/${sectorId}`);
      return;
    }
    setResult(JSON.parse(stored));
    // Save sector choice for dashboard
    sessionStorage.setItem("profit120_sector", sectorId);
  }, [sectorId, router]);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-text-secondary">Cargando...</div>
      </div>
    );
  }

  const statusLabels: Record<string, string> = {
    "necesita-atencion": "Necesita atención",
    estable: "Estable",
    fuerte: "Fuerte",
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <div className="border-b border-border-subtle">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-3">
            <span className="text-text-secondary text-sm">{result.date}</span>
            <span className="px-2 py-1 bg-brand/10 text-brand text-xs font-medium rounded-md">
              Gratuito
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold mb-2">
            Diagnóstico de {result.sectorName}
          </h1>
          <p className="text-text-secondary">{result.summary}</p>
        </motion.div>

        {/* SCORECARD */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-xl font-semibold mb-4">Scorecard Integral</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {AREAS.map((area, index) => {
              const score = result.scores[area.key];
              return (
                <motion.div
                  key={area.key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="glass-card rounded-xl p-4 text-center"
                  style={{ borderTop: `3px solid ${area.color}` }}
                >
                  <span className="text-lg">{area.icon}</span>
                  <p className="text-sm font-medium mt-1 mb-2">{area.name}</p>
                  <ScoreGauge score={score.score} size={70} color={area.color} />
                  <p
                    className="text-xs mt-1"
                    style={{
                      color:
                        score.score < 4
                          ? "#ef4444"
                          : score.score <= 6
                            ? "#fbbf24"
                            : "#34d399",
                    }}
                  >
                    {statusLabels[score.status]}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* FINDINGS */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-xl font-semibold mb-4">Hallazgos</h2>
          <div className="space-y-4">
            {result.findings.map((finding, index) => (
              <FindingCard
                key={finding.id}
                finding={finding}
                index={index}
                locked={!unlocked && index >= 3}
              />
            ))}
          </div>
        </motion.section>

        {/* CTA — single click: create account + go to dashboard */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-12"
        >
          <div className="glass-card rounded-2xl p-8 text-center border border-brand/30" style={{ background: "rgba(251,146,60,0.06)" }}>
            <h2 className="text-2xl font-bold mb-2">
              {unlocked ? "Tu diagnóstico está completo" : "Desbloquea tu diagnóstico completo"}
            </h2>
            <p className="text-text-secondary mb-6">
              {unlocked
                ? "Todos los hallazgos desbloqueados. Entra a tu dashboard personalizado."
                : "Crea tu cuenta gratis y accede a tu dashboard inteligente con alertas, chat con IA y herramientas de tu sector."}
            </p>
            <button
              onClick={() => {
                setUnlocked(true);
                router.push("/dashboard");
              }}
              className="px-8 py-3.5 bg-brand text-white font-semibold rounded-2xl hover:bg-brand-dark transition-colors text-lg shadow-lg shadow-brand/20"
            >
              {unlocked ? "Ir a mi dashboard →" : "Crear cuenta gratis y entrar →"}
            </button>
            {!unlocked && (
              <p className="text-text-muted text-sm mt-3">
                Sin tarjeta de crédito. Sin compromisos.
              </p>
            )}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
