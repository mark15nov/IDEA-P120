"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AREAS, AreaKey } from "@/config/sectors/types";
import { useSector } from "@/lib/sector-context";
import {
  generateMockDiagnostic,
  DiagnosticResult,
  Finding,
} from "@/lib/diagnostic-engine";
import Link from "next/link";

interface Alert {
  id: string;
  area: AreaKey;
  severity: "critico" | "precaucion" | "oportunidad";
  title: string;
  description: string;
  impact: string;
  impactValue: string;
  actions: string[];
  time: string;
  read: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract a short impact label + value from the finding's impact string. */
function parseImpact(impact: string): { label: string; value: string } {
  // Try to find a monetary / numeric value like $4.9M, ~$595K/mes, +12 unidades, 15%, etc.
  const match = impact.match(
    /[\~]?[\$]?[\d,.]+[KMBkm]?(?:\/mes|\/año)?|[\+\-]?\d+[%]?\s*\w*/
  );
  if (match) {
    const value = match[0].trim();
    // Everything before the value is the label, or a sensible fallback
    const idx = impact.indexOf(value);
    let label = impact.substring(0, idx).replace(/[:\-—]+\s*$/, "").trim();
    if (!label) {
      // Use everything after the value as label
      label = impact.substring(idx + value.length).replace(/^[\s,:\-—]+/, "").trim();
    }
    if (!label) label = "Impacto estimado";
    return { label, value };
  }
  return { label: "Impacto estimado", value: impact.substring(0, 30) };
}

const TIME_LABELS = [
  "Hace 1 hora",
  "Hace 2 horas",
  "Hace 5 horas",
  "Hace 1 dia",
  "Hace 2 dias",
  "Hace 3 dias",
  "Hace 4 dias",
  "Hace 5 dias",
];

function findingToAlert(finding: Finding, index: number): Alert {
  const { label, value } = parseImpact(finding.impact);
  return {
    id: finding.id || String(index),
    area: finding.area,
    severity: finding.severity,
    title: finding.title,
    description: finding.description,
    impact: label,
    impactValue: value,
    actions: finding.actions,
    time: TIME_LABELS[index % TIME_LABELS.length],
    read: index >= 3, // first 3 unread
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AlertasPage() {
  const { sectorId, config, answers } = useSector();

  // Build diagnostic once and cache in session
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

  const initialAlerts = useMemo(
    () => diagnostic.findings.map((f, i) => findingToAlert(f, i)),
    [diagnostic]
  );

  const [selectedArea, setSelectedArea] = useState<AreaKey | "todas">("todas");
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Re-sync alerts when sector changes
  useEffect(() => {
    setAlerts(initialAlerts);
    setExpandedId(null);
    setSelectedArea("todas");
  }, [initialAlerts]);

  const filteredAlerts =
    selectedArea === "todas"
      ? alerts
      : alerts.filter((a) => a.area === selectedArea);

  const alertCounts = AREAS.reduce(
    (acc, area) => {
      acc[area.key] = alerts.filter((a) => a.area === area.key).length;
      return acc;
    },
    {} as Record<string, number>
  );

  const severityStyles = {
    critico: "bg-red-500/15 text-red-400 border-red-500/30",
    precaucion: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    oportunidad: "bg-green-500/15 text-green-400 border-green-500/30",
  };
  const severityLabels = {
    critico: "Critico",
    precaucion: "Precaucion",
    oportunidad: "Oportunidad",
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold text-text-primary">Centro de Alertas</h1>
      </motion.div>

      {/* Area tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
        <button
          onClick={() => setSelectedArea("todas")}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            selectedArea === "todas"
              ? "bg-brand/15 text-brand border border-brand/30"
              : "bg-white/5 text-text-secondary hover:text-text-primary border border-border-subtle"
          }`}
        >
          Todas ({alerts.length})
        </button>
        {AREAS.map((area) => (
          <button
            key={area.key}
            onClick={() => setSelectedArea(area.key)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
              selectedArea === area.key
                ? ""
                : "bg-white/5 text-text-secondary hover:text-text-primary border border-border-subtle"
            }`}
            style={{
              backgroundColor:
                selectedArea === area.key ? area.color + "15" : undefined,
              color: selectedArea === area.key ? area.color : undefined,
              borderColor: selectedArea === area.key ? area.color + "40" : undefined,
              borderWidth: selectedArea === area.key ? "1px" : undefined,
              borderStyle: selectedArea === area.key ? "solid" : undefined,
            }}
          >
            {area.icon} {area.name}
            {alertCounts[area.key] > 0 && (
              <span className="text-xs opacity-70">
                ({alertCounts[area.key]})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Alerts list */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredAlerts.map((alert, index) => {
            const area = AREAS.find((a) => a.key === alert.area)!;
            const isExpanded = expandedId === alert.id;

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card rounded-xl overflow-hidden"
                style={{ borderLeft: `3px solid ${area.color}` }}
              >
                <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : alert.id)
                  }
                  className="w-full p-4 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-sm">{area.icon}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded border ${severityStyles[alert.severity]}`}
                        >
                          {severityLabels[alert.severity]}
                        </span>
                        {!alert.read && (
                          <span className="w-2 h-2 rounded-full bg-brand" />
                        )}
                      </div>
                      <p className="font-medium text-sm text-text-primary">{alert.title}</p>
                      {!isExpanded && (
                        <p className="text-xs text-text-muted mt-1 line-clamp-2">
                          {alert.description}
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-text-muted shrink-0">
                      {alert.time}
                    </span>
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-4 space-y-4"
                    >
                      <p className="text-sm text-text-secondary">
                        {alert.description}
                      </p>

                      <div className="bg-white/[0.04] rounded-lg p-4 text-center border border-border-subtle">
                        <p className="text-xs text-text-muted mb-1">
                          {alert.impact}
                        </p>
                        <p className="text-2xl font-bold font-mono text-warning">
                          {alert.impactValue}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-text-muted mb-2">
                          Acciones recomendadas
                        </p>
                        <div className="space-y-2">
                          {alert.actions.map((action, i) => (
                            <div
                              key={i}
                              className="bg-white/5 border border-border-subtle rounded-lg p-3 text-sm text-text-secondary flex gap-2"
                            >
                              <span className="shrink-0 w-5 h-5 bg-brand/15 text-brand rounded-full flex items-center justify-center text-xs font-bold">
                                {i + 1}
                              </span>
                              {action}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setAlerts((prev) =>
                              prev.filter((a) => a.id !== alert.id)
                            );
                            setExpandedId(null);
                          }}
                          className="text-xs text-text-muted hover:text-text-primary transition-colors"
                        >
                          Marcar como resuelta
                        </button>
                        <Link
                          href={`/dashboard/chat`}
                          className="text-xs text-brand hover:underline font-medium"
                        >
                          Preguntar a IA sobre esto
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
