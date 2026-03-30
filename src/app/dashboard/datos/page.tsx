"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSector } from "@/lib/sector-context";

const TABS = ["Registro rápido", "Subir Excel", "Conectar Sheets"] as const;

// ---------------------------------------------------------------------------
// Shared field & type definitions
// ---------------------------------------------------------------------------

type FieldDef = {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea";
  placeholder?: string;
  prefix?: string;
  options?: string[];
  optional?: boolean;
  /** field name that must equal a value for this field to show */
  showWhen?: { field: string; value: string };
  colSpan?: 2;
};

type DataTypeDef = {
  icon: string;
  label: string;
  color: string;
  fields: FieldDef[];
};

// ---------------------------------------------------------------------------
// Sector-specific form configs
// ---------------------------------------------------------------------------

const AUTOMOTRIZ_TYPES: DataTypeDef[] = [
  {
    icon: "🚗",
    label: "+ Venta de Unidad",
    color: "#22c55e",
    fields: [
      { name: "modelo", label: "Modelo", type: "text", placeholder: "Ej: Toyota Corolla 2025" },
      { name: "tipoUnidad", label: "Tipo", type: "select", options: ["Nuevo", "Seminuevo"] },
      { name: "precioVenta", label: "Precio de venta", type: "number", prefix: "$" },
      { name: "costoUnidad", label: "Costo de la unidad", type: "number", prefix: "$" },
      { name: "asesor", label: "Asesor", type: "text", placeholder: "Nombre del asesor" },
      { name: "cliente", label: "Cliente", type: "text", placeholder: "Nombre del cliente" },
      { name: "tipoCliente", label: "Tipo de cliente", type: "select", options: ["Persona física", "Persona moral", "Flotilla"] },
      { name: "metodoPago", label: "Método de pago", type: "select", options: ["Contado", "Crédito", "Arrendamiento"] },
      { name: "fechaVenta", label: "Fecha de venta", type: "date" },
      { name: "notas", label: "Notas", type: "textarea", optional: true, colSpan: 2 },
    ],
  },
  {
    icon: "💸",
    label: "+ Gasto",
    color: "#ef4444",
    fields: [
      { name: "concepto", label: "Concepto", type: "text", placeholder: "Descripción del gasto" },
      { name: "categoria", label: "Categoría", type: "select", options: ["Renta", "Servicios", "Seguros", "Mantenimiento", "Plan de piso", "Publicidad", "Nómina extra", "Refacciones", "Otro"] },
      { name: "monto", label: "Monto", type: "number", prefix: "$" },
      { name: "proveedor", label: "Proveedor", type: "text", placeholder: "Nombre del proveedor" },
      { name: "metodoPago", label: "Método de pago", type: "select", options: ["Transferencia", "Cheque", "Efectivo", "Tarjeta"] },
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "esRecurrente", label: "Es recurrente", type: "select", options: ["Sí", "No"] },
      { name: "factura", label: "Factura", type: "select", options: ["Con factura", "Sin factura"] },
    ],
  },
  {
    icon: "📋",
    label: "+ Cotización",
    color: "#eab308",
    fields: [
      { name: "cliente", label: "Cliente", type: "text", placeholder: "Nombre del cliente" },
      { name: "telefono", label: "Teléfono", type: "text", placeholder: "10 dígitos" },
      { name: "email", label: "Email", type: "text", placeholder: "correo@ejemplo.com" },
      { name: "modeloInteres", label: "Modelo de interés", type: "text", placeholder: "Ej: Mazda CX-5 2025" },
      { name: "presupuesto", label: "Presupuesto del cliente", type: "number", prefix: "$", optional: true },
      { name: "fuente", label: "Fuente", type: "select", options: ["Página web", "Facebook", "Instagram", "Referido", "Walk-in", "Llamada", "Otro"] },
      { name: "asesorAsignado", label: "Asesor asignado", type: "text", placeholder: "Nombre del asesor" },
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "probabilidad", label: "Probabilidad de cierre", type: "select", options: ["Alta", "Media", "Baja"] },
      { name: "notas", label: "Notas", type: "textarea", colSpan: 2 },
    ],
  },
  {
    icon: "👤",
    label: "+ Cliente nuevo",
    color: "#3b82f6",
    fields: [
      { name: "nombreCompleto", label: "Nombre completo", type: "text", placeholder: "Nombre y apellidos" },
      { name: "tipo", label: "Tipo", type: "select", options: ["Persona física", "Persona moral", "Flotilla"] },
      { name: "rfc", label: "RFC", type: "text", optional: true, placeholder: "RFC del cliente" },
      { name: "telefono", label: "Teléfono", type: "text", placeholder: "10 dígitos" },
      { name: "email", label: "Email", type: "text", placeholder: "correo@ejemplo.com" },
      { name: "unidadComprada", label: "Unidad comprada", type: "text", placeholder: "Ej: Nissan Sentra 2025" },
      { name: "fechaCompra", label: "Fecha de compra", type: "date" },
      { name: "condicionesPago", label: "Condiciones de pago", type: "select", options: ["Contado", "Crédito 12m", "Crédito 24m", "Crédito 36m", "Arrendamiento"] },
    ],
  },
  {
    icon: "💼",
    label: "+ Nómina",
    color: "#a855f7",
    fields: [
      { name: "periodo", label: "Periodo", type: "select", options: ["Semanal", "Quincenal", "Mensual"] },
      { name: "montoTotal", label: "Monto total", type: "number", prefix: "$" },
      { name: "numEmpleados", label: "Número de empleados", type: "number", placeholder: "Ej: 15" },
      { name: "fechaPago", label: "Fecha de pago", type: "date" },
      { name: "incluyeComisiones", label: "Incluye comisiones", type: "select", options: ["Sí", "No"] },
      { name: "montoComisiones", label: "Monto comisiones", type: "number", prefix: "$", showWhen: { field: "incluyeComisiones", value: "Sí" } },
    ],
  },
];

const CONSTRUCCION_TYPES: DataTypeDef[] = [
  {
    icon: "📄",
    label: "+ Estimación",
    color: "#22c55e",
    fields: [
      { name: "proyecto", label: "Proyecto", type: "text", placeholder: "Nombre del proyecto" },
      { name: "montoEstimacion", label: "Monto estimación", type: "number", prefix: "$" },
      { name: "periodo", label: "Periodo", type: "text", placeholder: "Ej: Marzo 2026" },
      { name: "tipo", label: "Tipo", type: "select", options: ["Ordinaria", "Extraordinaria", "Finiquito"] },
      { name: "fechaPresentacion", label: "Fecha presentación", type: "date" },
      { name: "estatusCobro", label: "Estatus cobro", type: "select", options: ["Pendiente", "Cobrada", "Parcial"] },
    ],
  },
  {
    icon: "🧱",
    label: "+ Gasto de Obra",
    color: "#ef4444",
    fields: [
      { name: "proyecto", label: "Proyecto", type: "text", placeholder: "Nombre del proyecto" },
      { name: "concepto", label: "Concepto", type: "text", placeholder: "Descripción del gasto" },
      { name: "partida", label: "Partida", type: "select", options: ["Materiales", "Mano de obra", "Equipo", "Subcontrato", "Indirectos"] },
      { name: "proveedor", label: "Proveedor", type: "text", placeholder: "Nombre del proveedor" },
      { name: "monto", label: "Monto", type: "number", prefix: "$" },
      { name: "factura", label: "Factura", type: "select", options: ["Sí", "No"] },
      { name: "fecha", label: "Fecha", type: "date" },
    ],
  },
  {
    icon: "🤝",
    label: "+ Subcontrato",
    color: "#f97316",
    fields: [
      { name: "subcontratista", label: "Subcontratista", type: "text", placeholder: "Nombre o razón social" },
      { name: "conceptoObra", label: "Concepto de obra", type: "text", placeholder: "Ej: Instalación eléctrica" },
      { name: "montoContratado", label: "Monto contratado", type: "number", prefix: "$" },
      { name: "montoPagado", label: "Monto pagado", type: "number", prefix: "$" },
      { name: "retencion", label: "Retención %", type: "number", placeholder: "Ej: 5" },
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "estatus", label: "Estatus", type: "select", options: ["Activo", "Pausado", "Terminado"] },
    ],
  },
  {
    icon: "🏗️",
    label: "+ Cliente/Proyecto",
    color: "#3b82f6",
    fields: [
      { name: "nombreProyecto", label: "Nombre proyecto", type: "text", placeholder: "Ej: Torre Reforma 450" },
      { name: "cliente", label: "Cliente", type: "text", placeholder: "Nombre del cliente" },
      { name: "tipoObra", label: "Tipo obra", type: "select", options: ["Residencial", "Comercial", "Infraestructura"] },
      { name: "montoContratado", label: "Monto contratado", type: "number", prefix: "$" },
      { name: "fechaInicio", label: "Fecha inicio", type: "date" },
      { name: "duracionEstimada", label: "Duración estimada (meses)", type: "number", placeholder: "Ej: 12" },
      { name: "anticipo", label: "Anticipo", type: "number", prefix: "$" },
    ],
  },
];

const RESTAURANTES_TYPES: DataTypeDef[] = [
  {
    icon: "💰",
    label: "+ Venta del Día",
    color: "#22c55e",
    fields: [
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "montoTotal", label: "Monto total", type: "number", prefix: "$" },
      { name: "comensales", label: "Comensales", type: "number", placeholder: "Ej: 120" },
      { name: "turno", label: "Turno", type: "select", options: ["Desayuno", "Comida", "Cena", "Todo el día"] },
      { name: "propinas", label: "Propinas", type: "number", prefix: "$" },
      { name: "plataformasDelivery", label: "Plataformas delivery", type: "number", prefix: "$" },
    ],
  },
  {
    icon: "🛒",
    label: "+ Compra/Insumo",
    color: "#ef4444",
    fields: [
      { name: "proveedor", label: "Proveedor", type: "text", placeholder: "Nombre del proveedor" },
      { name: "categoria", label: "Categoría", type: "select", options: ["Proteínas", "Lácteos", "Verduras", "Abarrotes", "Bebidas", "Limpieza", "Otro"] },
      { name: "monto", label: "Monto", type: "number", prefix: "$" },
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "factura", label: "Factura", type: "select", options: ["Sí", "No"] },
    ],
  },
  {
    icon: "🗑️",
    label: "+ Merma",
    color: "#f97316",
    fields: [
      { name: "producto", label: "Producto", type: "text", placeholder: "Ej: Aguacate" },
      { name: "cantidad", label: "Cantidad", type: "number", placeholder: "Ej: 5" },
      { name: "unidad", label: "Unidad", type: "select", options: ["kg", "lt", "pzas"] },
      { name: "costoEstimado", label: "Costo estimado", type: "number", prefix: "$" },
      { name: "razon", label: "Razón", type: "select", options: ["Caducidad", "Exceso", "Daño", "Otro"] },
      { name: "fecha", label: "Fecha", type: "date" },
    ],
  },
  {
    icon: "👥",
    label: "+ Nómina",
    color: "#a855f7",
    fields: [
      { name: "periodo", label: "Periodo", type: "text", placeholder: "Ej: 1-15 Marzo 2026" },
      { name: "montoTotal", label: "Monto total", type: "number", prefix: "$" },
      { name: "empleados", label: "Empleados", type: "number", placeholder: "Ej: 12" },
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "incluyePropinas", label: "Incluye propinas", type: "select", options: ["Sí", "No"] },
    ],
  },
];

const GENERIC_TYPES: DataTypeDef[] = [
  {
    icon: "💰",
    label: "+ Ingreso",
    color: "#22c55e",
    fields: [
      { name: "concepto", label: "Concepto", type: "text", placeholder: "Descripción del ingreso" },
      { name: "monto", label: "Monto", type: "number", prefix: "$" },
      { name: "cliente", label: "Cliente", type: "text", placeholder: "Nombre del cliente" },
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "metodoPago", label: "Método de pago", type: "select", options: ["Transferencia", "Efectivo", "Tarjeta", "Cheque"] },
      { name: "factura", label: "Factura", type: "select", options: ["Sí", "No"] },
    ],
  },
  {
    icon: "💸",
    label: "+ Gasto",
    color: "#ef4444",
    fields: [
      { name: "concepto", label: "Concepto", type: "text", placeholder: "Descripción del gasto" },
      { name: "categoria", label: "Categoría", type: "select", options: ["Renta", "Servicios", "Nómina", "Insumos", "Publicidad", "Mantenimiento", "Otro"] },
      { name: "monto", label: "Monto", type: "number", prefix: "$" },
      { name: "proveedor", label: "Proveedor", type: "text", placeholder: "Nombre del proveedor" },
      { name: "fecha", label: "Fecha", type: "date" },
      { name: "factura", label: "Factura", type: "select", options: ["Sí", "No"] },
    ],
  },
  {
    icon: "👤",
    label: "+ Cliente",
    color: "#3b82f6",
    fields: [
      { name: "nombre", label: "Nombre", type: "text", placeholder: "Nombre completo" },
      { name: "telefono", label: "Teléfono", type: "text", placeholder: "10 dígitos" },
      { name: "email", label: "Email", type: "text", placeholder: "correo@ejemplo.com" },
      { name: "notas", label: "Notas", type: "textarea", optional: true, colSpan: 2 },
    ],
  },
  {
    icon: "💼",
    label: "+ Nómina",
    color: "#a855f7",
    fields: [
      { name: "periodo", label: "Periodo", type: "select", options: ["Semanal", "Quincenal", "Mensual"] },
      { name: "montoTotal", label: "Monto total", type: "number", prefix: "$" },
      { name: "empleados", label: "Número de empleados", type: "number", placeholder: "Ej: 10" },
      { name: "fecha", label: "Fecha de pago", type: "date" },
    ],
  },
];

const SECTOR_TYPES: Record<string, DataTypeDef[]> = {
  automotriz: AUTOMOTRIZ_TYPES,
  construccion: CONSTRUCCION_TYPES,
  restaurantes: RESTAURANTES_TYPES,
};

function getTypesForSector(sectorId: string): DataTypeDef[] {
  return SECTOR_TYPES[sectorId] ?? GENERIC_TYPES;
}

// ---------------------------------------------------------------------------
// History row type
// ---------------------------------------------------------------------------

type HistoryRow = {
  fecha: string;
  tipo: string;
  descripcion: string;
  valor: string;
  fuente: string;
};

const INITIAL_HISTORY: HistoryRow[] = [
  { fecha: "28 Mar 2026", tipo: "Venta de Unidad", descripcion: "Toyota Corolla 2025 — Juan Pérez", valor: "$485,000", fuente: "Manual" },
  { fecha: "27 Mar 2026", tipo: "Gasto", descripcion: "Renta del local — Marzo", valor: "$32,000", fuente: "Manual" },
  { fecha: "26 Mar 2026", tipo: "Cotización", descripcion: "Mazda CX-5 — María López", valor: "$520,000", fuente: "Excel" },
  { fecha: "25 Mar 2026", tipo: "Venta de Unidad", descripcion: "Honda Civic 2024 — Carlos Ruiz", valor: "$620,000", fuente: "Manual" },
  { fecha: "24 Mar 2026", tipo: "Nómina", descripcion: "Quincenal — 18 empleados", valor: "$350,000", fuente: "Manual" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatCurrency(n: number): string {
  return "$" + n.toLocaleString("es-MX");
}

function todayStr(): string {
  const d = new Date();
  const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/** Build a one-line description and representative value from form data for the history table */
function summarize(typeDef: DataTypeDef, data: Record<string, string>): { descripcion: string; valor: string } {
  const label = typeDef.label.replace("+ ", "");

  // Try to find a money field for the value
  const moneyFields = ["precioVenta", "monto", "montoTotal", "montoEstimacion", "montoContratado", "costoEstimado"];
  let valor = "—";
  for (const f of moneyFields) {
    if (data[f]) {
      valor = formatCurrency(Number(data[f]));
      break;
    }
  }

  // Try to build a description from common fields
  const descParts: string[] = [];
  const descFields = ["modelo", "concepto", "cliente", "proyecto", "nombreProyecto", "subcontratista", "producto", "proveedor", "nombreCompleto", "nombre", "modeloInteres", "conceptoObra", "periodo"];
  for (const f of descFields) {
    if (data[f]) {
      descParts.push(data[f]);
      if (descParts.length >= 2) break;
    }
  }
  const descripcion = descParts.length > 0 ? descParts.join(" — ") : label;

  return { descripcion, valor };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function DatosPage() {
  const { sectorId, config } = useSector();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Registro rápido");
  const [activeType, setActiveType] = useState<DataTypeDef | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<HistoryRow[]>(INITIAL_HISTORY);

  const currentTypes = getTypesForSector(sectorId);

  const openModal = (typeDef: DataTypeDef) => {
    setActiveType(typeDef);
    setFormData({});
  };

  const closeModal = () => {
    setActiveType(null);
    setFormData({});
  };

  const updateField = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    if (!activeType) return;
    const { descripcion, valor } = summarize(activeType, formData);
    const newRow: HistoryRow = {
      fecha: todayStr(),
      tipo: activeType.label.replace("+ ", ""),
      descripcion,
      valor,
      fuente: "Manual",
    };
    setHistory((prev) => [newRow, ...prev]);
    closeModal();
  };

  // Determine if a conditional field should be visible
  const isFieldVisible = (field: FieldDef): boolean => {
    if (!field.showWhen) return true;
    return formData[field.showWhen.field] === field.showWhen.value;
  };

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  const inputClass =
    "input-glass rounded-lg px-4 py-2.5 text-sm w-full";

  const renderField = (field: FieldDef) => {
    if (!isFieldVisible(field)) return null;

    const id = `field-${field.name}`;

    return (
      <div key={field.name} className={field.colSpan === 2 ? "col-span-1 md:col-span-2" : ""}>
        <label htmlFor={id} className="text-sm text-text-secondary block mb-1.5">
          {field.label}
          {field.optional && <span className="text-text-muted ml-1">(opcional)</span>}
        </label>

        {field.type === "select" && (
          <select
            id={id}
            value={formData[field.name] || ""}
            onChange={(e) => updateField(field.name, e.target.value)}
            className={inputClass}
          >
            <option value="">Seleccionar...</option>
            {field.options?.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        )}

        {field.type === "textarea" && (
          <textarea
            id={id}
            rows={3}
            placeholder={field.placeholder}
            value={formData[field.name] || ""}
            onChange={(e) => updateField(field.name, e.target.value)}
            className={inputClass + " resize-none"}
          />
        )}

        {(field.type === "text" || field.type === "number" || field.type === "date") && (
          <div className="relative">
            {field.prefix && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm font-mono pointer-events-none">
                {field.prefix}
              </span>
            )}
            <input
              id={id}
              type={field.type}
              placeholder={field.placeholder}
              value={formData[field.name] || ""}
              onChange={(e) => updateField(field.name, e.target.value)}
              className={`${inputClass} ${field.prefix ? "pl-8 font-mono" : ""}`}
            />
          </div>
        )}
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // JSX
  // ---------------------------------------------------------------------------

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Mis Datos</h1>
        <p className="text-text-secondary text-sm mt-1">
          {config.emoji} {config.name} — registra la información de tu negocio
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-8">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab ? "bg-white/10 text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ---- Tab: Registro rapido ---- */}
      {activeTab === "Registro rápido" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={sectorId}>
          <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-${Math.min(currentTypes.length, 5)} gap-3 mb-8`}>
            {currentTypes.map((type) => (
              <button
                key={type.label}
                onClick={() => openModal(type)}
                className="glass-card glass-card-hover rounded-xl p-4 text-center transition-all"
                style={{ borderTop: `3px solid ${type.color}` }}
              >
                <span className="text-2xl block mb-2">{type.icon}</span>
                <span className="text-xs sm:text-sm font-medium leading-tight block text-text-primary">{type.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* ---- Tab: Subir Excel ---- */}
      {activeTab === "Subir Excel" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="glass-card rounded-xl p-12 text-center border-2 border-dashed border-border-medium">
            <span className="text-5xl block mb-4">📄</span>
            <p className="text-lg font-medium mb-2 text-text-primary">Arrastra tu archivo aquí</p>
            <p className="text-text-secondary text-sm mb-4">Acepta .xlsx, .xls, .csv</p>
            <button className="px-6 py-2 bg-brand text-white rounded-xl text-sm font-medium hover:bg-brand-light transition-colors">
              Seleccionar archivo
            </button>
          </div>
        </motion.div>
      )}

      {/* ---- Tab: Conectar Sheets ---- */}
      {activeTab === "Conectar Sheets" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="glass-card rounded-xl p-6">
            <p className="text-sm text-text-secondary mb-4">
              Pega la URL de tu Google Sheet para sincronizar datos automáticamente.
            </p>
            <div className="flex gap-3">
              <input
                type="url"
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="input-glass rounded-xl px-4 py-3 text-sm flex-1"
              />
              <button className="px-6 py-3 bg-brand text-white rounded-xl text-sm font-medium hover:bg-brand-light transition-colors">
                Conectar
              </button>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="px-2 py-1 bg-purple-500/10 text-purple-400 text-xs rounded-md border border-purple-500/20">
                Plan Pro
              </span>
              <span className="text-xs text-text-muted">Sincronización automática disponible en Plan Pro</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* ---- History table ---- */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8">
        <h2 className="text-lg font-semibold mb-4 text-text-primary">Historial de datos</h2>
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="text-left text-text-muted font-medium p-3">Fecha</th>
                  <th className="text-left text-text-muted font-medium p-3">Tipo</th>
                  <th className="text-left text-text-muted font-medium p-3 hidden md:table-cell">Descripción</th>
                  <th className="text-right text-text-muted font-medium p-3">Valor</th>
                  <th className="text-right text-text-muted font-medium p-3 hidden md:table-cell">Fuente</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row, i) => (
                  <tr key={i} className="border-b border-border-subtle/50 last:border-0">
                    <td className="p-3 text-text-secondary whitespace-nowrap">{row.fecha}</td>
                    <td className="p-3 whitespace-nowrap text-text-primary">{row.tipo}</td>
                    <td className="p-3 text-text-secondary hidden md:table-cell truncate max-w-[260px]">{row.descripcion}</td>
                    <td className="p-3 text-right font-mono whitespace-nowrap text-text-primary">{row.valor}</td>
                    <td className="p-3 text-right text-text-muted hidden md:table-cell">{row.fuente}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* ---- Modal ---- */}
      <AnimatePresence>
        {activeType && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-[5vh] overflow-y-auto"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-[rgba(55,65,81,0.95)] backdrop-blur-xl border border-border-subtle rounded-2xl p-6 max-w-2xl w-full my-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                    style={{ backgroundColor: activeType.color + "18", border: `1px solid ${activeType.color}40` }}
                  >
                    {activeType.icon}
                  </span>
                  <h3 className="text-lg font-semibold text-text-primary">{activeType.label.replace("+ ", "")}</h3>
                </div>
                <button
                  onClick={closeModal}
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Fields grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
                {activeType.fields.map((field) => renderField(field))}
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6 pt-4 border-t border-border-subtle">
                <button
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 bg-white/10 text-text-secondary rounded-xl text-sm hover:text-text-primary transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 px-4 py-2.5 bg-brand text-white rounded-xl text-sm font-medium hover:bg-brand-light transition-colors"
                >
                  Guardar registro
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
