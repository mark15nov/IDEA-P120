"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AREAS, AreaKey } from "@/config/sectors/types";
import { useSector } from "@/lib/sector-context";
import { renderFunctionalTool, SECTOR_FUNCTIONAL_TOOLS } from "@/components/dashboard/SectorTools";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TYPE_LABELS: Record<string, string> = {
  calculadora: "🔢 Calculadora",
  template: "📄 Template",
  checklist: "✅ Checklist",
  script: "📝 Script",
  tracker: "📊 Tracker",
};

const FUNCTIONAL_TOOLS = new Set([
  "calc-rotacion-inventario",
  "calc-margen-unidad",
  "tracker-cotizaciones",
  "checklist-entrega",
  ...SECTOR_FUNCTIONAL_TOOLS,
]);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fmt(n: number): string {
  return n.toLocaleString("es-MX", { maximumFractionDigits: 2 });
}

function fmtMoney(n: number): string {
  return "$" + n.toLocaleString("es-MX", { maximumFractionDigits: 0 });
}

// ---------------------------------------------------------------------------
// Tool 1 - Calculadora de rotacion de inventario
// ---------------------------------------------------------------------------

function ToolRotacionInventario() {
  const [inventario, setInventario] = useState(85);
  const [ventaMensual, setVentaMensual] = useState(30);
  const [valorPromedio, setValorPromedio] = useState(450000);

  const diasRotacion = ventaMensual > 0 ? (inventario / ventaMensual) * 30 : 0;
  const capitalParado = inventario * valorPromedio;
  const costoMensual = capitalParado * 0.02;
  const idealUnidades = ventaMensual * 2;
  const exceso = Math.max(0, inventario - idealUnidades);

  const barPct = Math.min(diasRotacion, 120);
  const barColor =
    diasRotacion <= 60
      ? "#22c55e"
      : diasRotacion <= 90
        ? "#eab308"
        : "#ef4444";

  let recomendacion = "";
  if (diasRotacion <= 60) {
    recomendacion =
      "Tu rotacion esta en rango saludable. Manten el ritmo de ventas y monitorea semanalmente.";
  } else if (diasRotacion <= 90) {
    recomendacion =
      "Precaucion: tu inventario esta empezando a estancarse. Considera promociones o ajustar compras.";
  } else {
    recomendacion =
      "Alerta critica: tienes demasiado capital parado. Activa estrategias agresivas de desplazamiento y frena compras.";
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Inputs */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
          Datos de inventario
        </h3>
        <InputField
          label="Unidades en inventario"
          value={inventario}
          onChange={setInventario}
        />
        <InputField
          label="Venta mensual promedio (unidades)"
          value={ventaMensual}
          onChange={setVentaMensual}
        />
        <InputField
          label="Valor promedio por unidad ($)"
          value={valorPromedio}
          onChange={setValorPromedio}
          prefix="$"
        />
      </div>

      {/* Results */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
          Resultados
        </h3>

        <ResultRow label="Dias de rotacion" value={fmt(diasRotacion)} suffix="dias" color={barColor} />
        <ResultRow label="Capital parado" value={fmtMoney(capitalParado)} />
        <ResultRow label="Costo mensual (plan de piso 2%)" value={fmtMoney(costoMensual)} color="#ef4444" />
        <ResultRow label="Unidades ideales (60 dias)" value={fmt(idealUnidades)} />
        <ResultRow
          label="Exceso de inventario"
          value={`${exceso} unidades`}
          color={exceso > 0 ? "#ef4444" : "#22c55e"}
        />

        {/* Benchmark bar */}
        <div className="mt-6">
          <p className="text-xs text-text-muted mb-2">Benchmark de dias de rotacion</p>
          <div className="relative h-6 rounded-full overflow-hidden bg-white/[0.08] border border-border-subtle">
            {/* zones */}
            <div className="absolute inset-y-0 left-0 bg-green-500/20" style={{ width: "50%" }} />
            <div
              className="absolute inset-y-0 bg-yellow-500/20"
              style={{ left: "50%", width: "25%" }}
            />
            <div
              className="absolute inset-y-0 bg-red-500/20"
              style={{ left: "75%", width: "25%" }}
            />
            {/* marker */}
            <motion.div
              className="absolute top-0 bottom-0 w-1 rounded-full"
              style={{ backgroundColor: barColor, left: `${(barPct / 120) * 100}%` }}
              initial={{ left: 0 }}
              animate={{ left: `${(barPct / 120) * 100}%` }}
              transition={{ type: "spring", stiffness: 80 }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-text-muted mt-1">
            <span>0</span>
            <span className="text-green-400">30-60 ideal</span>
            <span className="text-yellow-400">60-90</span>
            <span className="text-red-400">90+</span>
          </div>
        </div>

        {/* Recomendacion */}
        <div
          className="p-3 rounded-lg border text-xs leading-relaxed mt-2"
          style={{
            backgroundColor: barColor + "10",
            borderColor: barColor + "30",
            color: barColor,
          }}
        >
          <span className="font-semibold">Recomendacion: </span>
          {recomendacion}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tool 2 - Calculadora de margen real por unidad
// ---------------------------------------------------------------------------

function ToolMargenUnidad() {
  const [precioVenta, setPrecioVenta] = useState(520000);
  const [costoUnidad, setCostoUnidad] = useState(430000);
  const [costoReconditioning, setCostoReconditioning] = useState(18000);
  const [diasInventario, setDiasInventario] = useState(45);
  const [comisionPct, setComisionPct] = useState(2);
  const [otrosGastos, setOtrosGastos] = useState(5000);

  const costoPlanPiso = (costoUnidad * 0.02 / 30) * diasInventario;
  const comision = precioVenta * (comisionPct / 100);
  const costoTotalReal =
    costoUnidad + costoReconditioning + costoPlanPiso + comision + otrosGastos;
  const margenBruto = precioVenta - costoUnidad;
  const margenReal = precioVenta - costoTotalReal;
  const margenRealPct = precioVenta > 0 ? (margenReal / precioVenta) * 100 : 0;

  const marginColor =
    margenRealPct >= 10
      ? "#22c55e"
      : margenRealPct >= 5
        ? "#eab308"
        : "#ef4444";

  // Waterfall data
  const waterfallItems = [
    { label: "Costo unidad", value: costoUnidad, color: "#6b7280" },
    { label: "Reconditioning", value: costoReconditioning, color: "#f97316" },
    { label: "Plan de piso", value: costoPlanPiso, color: "#eab308" },
    { label: "Comision", value: comision, color: "#3b82f6" },
    { label: "Otros gastos", value: otrosGastos, color: "#a855f7" },
    { label: "Margen real", value: Math.max(0, margenReal), color: marginColor },
  ];
  const maxBar = precioVenta > 0 ? precioVenta : 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Inputs */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
          Datos de la unidad
        </h3>
        <InputField label="Precio de venta ($)" value={precioVenta} onChange={setPrecioVenta} prefix="$" />
        <InputField label="Costo de la unidad ($)" value={costoUnidad} onChange={setCostoUnidad} prefix="$" />
        <InputField label="Costo de reconditioning ($)" value={costoReconditioning} onChange={setCostoReconditioning} prefix="$" />
        <InputField label="Dias en inventario" value={diasInventario} onChange={setDiasInventario} />
        <InputField label="Comision del asesor (%)" value={comisionPct} onChange={setComisionPct} suffix="%" />
        <InputField label="Otros gastos ($)" value={otrosGastos} onChange={setOtrosGastos} prefix="$" />
      </div>

      {/* Results */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
          Desglose de margen
        </h3>

        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-text-muted">Precio de venta</span>
          <span className="font-mono text-sm font-semibold text-text-primary">{fmtMoney(precioVenta)}</span>
        </div>

        {/* Waterfall bars */}
        <div className="space-y-2">
          {waterfallItems.map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-xs text-text-secondary">{item.label}</span>
                <span className="font-mono text-xs" style={{ color: item.color }}>
                  {fmtMoney(item.value)}
                </span>
              </div>
              <div className="h-3 rounded-full bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: item.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.value / maxBar) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border-subtle my-3" />

        <div className="grid grid-cols-3 gap-3">
          <MiniCard label="Margen bruto" value={fmtMoney(margenBruto)} sub={fmt((margenBruto / (precioVenta || 1)) * 100) + "%"} />
          <MiniCard label="Margen real" value={fmtMoney(margenReal)} sub={fmt(margenRealPct) + "%"} color={marginColor} />
          <MiniCard label="Costo total" value={fmtMoney(costoTotalReal)} />
        </div>

        <div
          className="p-3 rounded-lg border text-xs leading-relaxed"
          style={{
            backgroundColor: marginColor + "10",
            borderColor: marginColor + "30",
            color: marginColor,
          }}
        >
          {margenRealPct >= 10
            ? "Margen saludable. Esta unidad genera buena rentabilidad."
            : margenRealPct >= 5
              ? "Margen aceptable pero ajustado. Cuida los costos ocultos."
              : "Margen peligroso. Revisa reconditioning, dias en piso y comisiones."}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tool 3 - Tracker de cotizaciones y pipeline
// ---------------------------------------------------------------------------

type Etapa = "Contacto inicial" | "Cotizacion enviada" | "Negociacion" | "Cierre";

interface CotizacionRow {
  id: number;
  cliente: string;
  modelo: string;
  monto: number;
  etapa: Etapa;
  asesor: string;
  probabilidad: number;
  fecha: string;
}

const ETAPAS: Etapa[] = ["Contacto inicial", "Cotizacion enviada", "Negociacion", "Cierre"];

const ETAPA_COLORS: Record<Etapa, string> = {
  "Contacto inicial": "#3b82f6",
  "Cotizacion enviada": "#eab308",
  "Negociacion": "#f97316",
  "Cierre": "#22c55e",
};

const MOCK_ROWS: CotizacionRow[] = [
  { id: 1, cliente: "Carlos Martinez", modelo: "Camry 2025", monto: 620000, etapa: "Negociacion", asesor: "Ana Lopez", probabilidad: 70, fecha: "2026-03-28" },
  { id: 2, cliente: "Maria Gonzalez", modelo: "RAV4 Hybrid", monto: 750000, etapa: "Cotizacion enviada", asesor: "Pedro Ruiz", probabilidad: 40, fecha: "2026-03-26" },
  { id: 3, cliente: "Grupo Torres SA", modelo: "Hilux x3", monto: 1890000, etapa: "Cierre", asesor: "Ana Lopez", probabilidad: 90, fecha: "2026-03-20" },
  { id: 4, cliente: "Roberto Diaz", modelo: "Corolla Cross", monto: 540000, etapa: "Contacto inicial", asesor: "Luis Vega", probabilidad: 20, fecha: "2026-03-29" },
  { id: 5, cliente: "Sofia Hernandez", modelo: "Yaris Sedan", monto: 380000, etapa: "Negociacion", asesor: "Pedro Ruiz", probabilidad: 60, fecha: "2026-03-25" },
];

function ToolTrackerCotizaciones() {
  const [rows, setRows] = useState<CotizacionRow[]>(MOCK_ROWS);
  const [nextId, setNextId] = useState(6);

  const totalPipeline = rows.reduce((s, r) => s + r.monto, 0);
  const pipelinePonderado = rows.reduce((s, r) => s + r.monto * (r.probabilidad / 100), 0);
  const porEtapa = ETAPAS.map((e) => ({
    etapa: e,
    count: rows.filter((r) => r.etapa === e).length,
  }));

  const addRow = () => {
    setRows([
      ...rows,
      {
        id: nextId,
        cliente: "",
        modelo: "",
        monto: 0,
        etapa: "Contacto inicial",
        asesor: "",
        probabilidad: 20,
        fecha: new Date().toISOString().split("T")[0],
      },
    ]);
    setNextId(nextId + 1);
  };

  const updateRow = (id: number, field: keyof CotizacionRow, value: string | number) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeRow = (id: number) => {
    setRows(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MiniCard label="Total pipeline" value={fmtMoney(totalPipeline)} />
        <MiniCard label="Pipeline ponderado" value={fmtMoney(pipelinePonderado)} color="#71b248" />
        {porEtapa.slice(0, 2).map((e) => (
          <MiniCard
            key={e.etapa}
            label={e.etapa}
            value={String(e.count)}
            color={ETAPA_COLORS[e.etapa as Etapa]}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {porEtapa.slice(2).map((e) => (
          <MiniCard
            key={e.etapa}
            label={e.etapa}
            value={String(e.count)}
            color={ETAPA_COLORS[e.etapa as Etapa]}
          />
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-border-subtle">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-white/5 text-text-muted">
              <th className="text-left p-2 font-medium">Cliente</th>
              <th className="text-left p-2 font-medium">Modelo</th>
              <th className="text-left p-2 font-medium">Monto</th>
              <th className="text-left p-2 font-medium">Etapa</th>
              <th className="text-left p-2 font-medium">Asesor</th>
              <th className="text-left p-2 font-medium">Prob.</th>
              <th className="text-left p-2 font-medium">Fecha</th>
              <th className="p-2 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const etapaColor = ETAPA_COLORS[row.etapa];
              return (
                <tr
                  key={row.id}
                  className="border-t border-border-subtle hover:bg-white/[0.04] transition-colors"
                  style={{ borderLeftWidth: 3, borderLeftColor: etapaColor }}
                >
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.cliente}
                      onChange={(e) => updateRow(row.id, "cliente", e.target.value)}
                      className="bg-transparent w-full outline-none text-text-primary placeholder:text-text-muted"
                      placeholder="Nombre..."
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.modelo}
                      onChange={(e) => updateRow(row.id, "modelo", e.target.value)}
                      className="bg-transparent w-full outline-none text-text-primary placeholder:text-text-muted"
                      placeholder="Modelo..."
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={row.monto || ""}
                      onChange={(e) => updateRow(row.id, "monto", Number(e.target.value))}
                      className="bg-transparent w-20 outline-none font-mono text-text-primary placeholder:text-text-muted"
                      placeholder="0"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      value={row.etapa}
                      onChange={(e) => updateRow(row.id, "etapa", e.target.value)}
                      className="bg-white/5 border border-border-subtle rounded px-1 py-0.5 text-text-primary outline-none"
                    >
                      {ETAPAS.map((e) => (
                        <option key={e} value={e}>
                          {e}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.asesor}
                      onChange={(e) => updateRow(row.id, "asesor", e.target.value)}
                      className="bg-transparent w-full outline-none text-text-primary placeholder:text-text-muted"
                      placeholder="Asesor..."
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={row.probabilidad || ""}
                      onChange={(e) => updateRow(row.id, "probabilidad", Number(e.target.value))}
                      className="bg-transparent w-12 outline-none font-mono text-text-primary"
                      min={0}
                      max={100}
                    />
                    <span className="text-text-muted">%</span>
                  </td>
                  <td className="p-2">
                    <input
                      type="date"
                      value={row.fecha}
                      onChange={(e) => updateRow(row.id, "fecha", e.target.value)}
                      className="bg-transparent outline-none text-text-primary"
                    />
                  </td>
                  <td className="p-2">
                    <button
                      onClick={() => removeRow(row.id)}
                      className="text-text-muted hover:text-red-400 transition-colors"
                      title="Eliminar"
                    >
                      &times;
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button
        onClick={addRow}
        className="w-full py-2 rounded-lg border border-dashed border-border-medium text-text-secondary text-xs hover:border-brand hover:text-brand transition-colors"
      >
        + Agregar cotizacion
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tool 4 - Checklist de entrega de unidad nueva
// ---------------------------------------------------------------------------

interface CheckItem {
  id: string;
  label: string;
  checked: boolean;
}

interface CheckSection {
  title: string;
  items: CheckItem[];
}

const INITIAL_CHECKLIST: CheckSection[] = [
  {
    title: "Documentacion",
    items: [
      { id: "d1", label: "Factura verificada", checked: false },
      { id: "d2", label: "Carta de garantia", checked: false },
      { id: "d3", label: "Poliza de seguro", checked: false },
      { id: "d4", label: "Manual del propietario", checked: false },
      { id: "d5", label: "Acta de entrega firmada", checked: false },
    ],
  },
  {
    title: "Unidad",
    items: [
      { id: "u1", label: "Revision mecanica completa", checked: false },
      { id: "u2", label: "Niveles de fluidos verificados", checked: false },
      { id: "u3", label: "Presion de llantas correcta", checked: false },
      { id: "u4", label: "Tanque lleno de gasolina", checked: false },
      { id: "u5", label: "Limpieza interior y exterior", checked: false },
    ],
  },
  {
    title: "Accesorios",
    items: [
      { id: "a1", label: "Kit de herramientas", checked: false },
      { id: "a2", label: "Llanta de refaccion", checked: false },
      { id: "a3", label: "Gato y llave de ruedas", checked: false },
    ],
  },
  {
    title: "Entrega",
    items: [
      { id: "e1", label: "Demostracion de funciones al cliente", checked: false },
      { id: "e2", label: "Foto de entrega tomada", checked: false },
    ],
  },
];

function ToolChecklistEntrega() {
  const [sections, setSections] = useState<CheckSection[]>(INITIAL_CHECKLIST);

  const totalItems = sections.reduce((s, sec) => s + sec.items.length, 0);
  const checkedItems = sections.reduce(
    (s, sec) => s + sec.items.filter((i) => i.checked).length,
    0
  );
  const progress = totalItems > 0 ? (checkedItems / totalItems) * 100 : 0;
  const allDone = checkedItems === totalItems;

  const toggle = (sectionIdx: number, itemId: string) => {
    setSections(
      sections.map((sec, si) =>
        si === sectionIdx
          ? {
              ...sec,
              items: sec.items.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : sec
      )
    );
  };

  return (
    <div className="space-y-5">
      {/* Progress bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-text-primary">
            {checkedItems}/{totalItems} completados
          </span>
          <span className="font-mono text-sm text-brand">{fmt(progress)}%</span>
        </div>
        <div className="h-3 rounded-full bg-white/[0.08] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-brand"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Sections */}
      {sections.map((sec, si) => (
        <div key={sec.title}>
          <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
            {sec.title}
          </h4>
          <div className="space-y-1">
            {sec.items.map((item) => (
              <button
                key={item.id}
                onClick={() => toggle(si, item.id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-lg border transition-all text-left text-sm ${
                  item.checked
                    ? "bg-brand/5 border-brand/20 text-text-primary"
                    : "bg-white/5 border-border-subtle text-text-secondary hover:border-border-medium"
                }`}
              >
                <div
                  className={`w-5 h-5 shrink-0 rounded border-2 flex items-center justify-center transition-colors ${
                    item.checked
                      ? "bg-brand border-brand"
                      : "border-border-medium"
                  }`}
                >
                  {item.checked && (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="text-white"
                    >
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
                <span className={item.checked ? "line-through opacity-60" : ""}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Celebration */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="p-4 rounded-xl border border-brand/30 bg-brand/10 text-center"
          >
            <p className="text-2xl mb-1">🎉</p>
            <p className="text-sm font-semibold text-brand">
              Entrega completa
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Todos los puntos del checklist han sido verificados. La unidad esta lista para entrega.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shared UI Components
// ---------------------------------------------------------------------------

function InputField({
  label,
  value,
  onChange,
  prefix,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-text-secondary mb-1">{label}</label>
      <div className="flex items-center gap-1 input-glass rounded-lg px-3 py-2">
        {prefix && <span className="text-text-muted text-sm">{prefix}</span>}
        <input
          type="number"
          value={value || ""}
          onChange={(e) => onChange(Number(e.target.value))}
          className="bg-transparent flex-1 outline-none font-mono text-sm text-text-primary placeholder:text-text-muted"
        />
        {suffix && <span className="text-text-muted text-sm">{suffix}</span>}
      </div>
    </div>
  );
}

function ResultRow({
  label,
  value,
  suffix,
  color,
}: {
  label: string;
  value: string;
  suffix?: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border-subtle">
      <span className="text-xs text-text-secondary">{label}</span>
      <span className="font-mono text-sm font-semibold" style={{ color: color || "var(--color-text-primary)" }}>
        {value}
        {suffix && <span className="text-text-muted font-normal ml-1">{suffix}</span>}
      </span>
    </div>
  );
}

function MiniCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <div className="glass-card rounded-lg p-3">
      <p className="text-[10px] text-text-muted mb-1 truncate">{label}</p>
      <p className="font-mono text-sm font-semibold" style={{ color: color || "var(--color-text-primary)" }}>
        {value}
      </p>
      {sub && <p className="font-mono text-[10px] text-text-muted">{sub}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Modal
// ---------------------------------------------------------------------------

function ToolModal({
  toolId,
  toolName,
  onClose,
}: {
  toolId: string;
  toolName: string;
  onClose: () => void;
}) {
  const isFunctional = FUNCTIONAL_TOOLS.has(toolId);
  const isChecklist = toolId === "checklist-entrega";
  const maxW = isChecklist ? "max-w-2xl" : "max-w-4xl";

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <motion.div
        className={`relative w-full ${maxW} max-h-[85vh] overflow-y-auto bg-[rgba(55,65,81,0.95)] backdrop-blur-xl border border-border-subtle rounded-2xl shadow-2xl`}
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[rgba(55,65,81,0.9)] backdrop-blur-md border-b border-border-subtle px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-text-primary">{toolName}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 border border-border-subtle flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {isFunctional ? (
            <>
              {toolId === "calc-rotacion-inventario" && <ToolRotacionInventario />}
              {toolId === "calc-margen-unidad" && <ToolMargenUnidad />}
              {toolId === "tracker-cotizaciones" && <ToolTrackerCotizaciones />}
              {toolId === "checklist-entrega" && <ToolChecklistEntrega />}
              {SECTOR_FUNCTIONAL_TOOLS.has(toolId) && renderFunctionalTool(toolId, onClose)}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="text-4xl mb-4 opacity-40">🚧</div>
              <p className="text-lg font-semibold text-text-primary mb-2">Proximamente</p>
              <p className="text-sm text-text-secondary max-w-sm">
                Esta herramienta esta en desarrollo y estara disponible pronto para tu sector.
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function HerramientasPage() {
  const { config } = useSector();
  const [selectedArea, setSelectedArea] = useState<AreaKey | "todas">("todas");
  const [selectedType, setSelectedType] = useState<string>("todos");
  const [openToolId, setOpenToolId] = useState<string | null>(null);

  const tools = config.tools;

  const filteredTools = tools.filter((tool) => {
    if (selectedArea !== "todas" && tool.area !== selectedArea) return false;
    if (selectedType !== "todos" && tool.type !== selectedType) return false;
    return true;
  });

  const openTool = tools.find((t) => t.id === openToolId);

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Herramientas para {config.name}</h1>
      </motion.div>

      {/* Filters */}
      <div className="space-y-3 mb-8">
        {/* Area filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedArea("todas")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedArea === "todas" ? "bg-brand/15 text-brand border border-brand/20" : "bg-white/5 text-text-secondary border border-border-subtle hover:text-text-primary"
            }`}
          >
            Todas
          </button>
          {AREAS.map((area) => (
            <button
              key={area.key}
              onClick={() => setSelectedArea(area.key)}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border"
              style={{
                backgroundColor: selectedArea === area.key ? area.color + "15" : "rgba(255,255,255,0.05)",
                color: selectedArea === area.key ? area.color : "var(--color-text-secondary)",
                borderColor: selectedArea === area.key ? area.color + "40" : "var(--color-border-subtle)",
              }}
            >
              {area.icon} {area.name}
            </button>
          ))}
        </div>

        {/* Type filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedType("todos")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedType === "todos" ? "bg-brand/15 text-brand border border-brand/20" : "bg-white/5 text-text-secondary border border-border-subtle hover:text-text-primary"
            }`}
          >
            Todos
          </button>
          {Object.entries(TYPE_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedType(key)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedType === key ? "bg-brand/15 text-brand border border-brand/20" : "bg-white/5 text-text-secondary border border-border-subtle hover:text-text-primary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tools grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTools.map((tool, index) => {
          const area = AREAS.find((a) => a.key === tool.area)!;
          const locked = tool.plan === "pro" || tool.plan === "starter";
          const isFunctional = FUNCTIONAL_TOOLS.has(tool.id);

          return (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => {
                if (!locked) setOpenToolId(tool.id);
              }}
              className={`glass-card glass-card-hover rounded-xl p-5 transition-all relative ${
                locked ? "opacity-70 cursor-default" : "cursor-pointer"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{TYPE_LABELS[tool.type]?.split(" ")[0]}</span>
                <div className="flex gap-1.5">
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: area.color + "15", color: area.color }}
                  >
                    {area.name}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-text-muted">
                    {tool.type.charAt(0).toUpperCase() + tool.type.slice(1)}
                  </span>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1 text-text-primary">{tool.name}</h3>
              <p className="text-xs text-text-secondary">{tool.description}</p>

              {!locked && (
                <div className="mt-3 flex items-center gap-1 text-brand text-[11px] font-medium">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                  Abrir herramienta
                </div>
              )}

              {locked && (
                <div className="absolute inset-0 flex items-center justify-center bg-bg-primary/60 backdrop-blur-[2px] rounded-xl">
                  <span className="px-3 py-1.5 glass-card rounded-lg text-xs text-text-secondary">
                    🔒 Disponible en {tool.plan === "pro" ? "Pro" : "Starter"}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {openTool && (
          <ToolModal
            toolId={openTool.id}
            toolName={openTool.name}
            onClose={() => setOpenToolId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
