"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import React from "react";

// ---------------------------------------------------------------------------
// Theme constants (dark grafito)
// ---------------------------------------------------------------------------

const BG_SECTION = "rgba(255,255,255,0.05)";
const BG_INPUT = "rgba(255,255,255,0.08)";
const BORDER = "rgba(255,255,255,0.12)";
const BRAND = "#f97316"; // orange-500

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
// Shared UI primitives (dark theme)
// ---------------------------------------------------------------------------

function DarkInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  type = "number",
  placeholder,
}: {
  label: string;
  value: number | string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <div
        className="flex items-center gap-1 rounded-lg px-3 py-2 transition-colors"
        style={{ backgroundColor: BG_INPUT, border: `1px solid ${BORDER}` }}
      >
        {prefix && <span className="text-gray-500 text-sm">{prefix}</span>}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="bg-transparent flex-1 outline-none font-mono text-sm text-white placeholder:text-gray-600 w-full"
        />
        {suffix && <span className="text-gray-500 text-sm">{suffix}</span>}
      </div>
    </div>
  );
}

function DarkMiniCard({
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
    <div
      className="rounded-lg p-3"
      style={{ backgroundColor: BG_SECTION, border: `1px solid ${BORDER}` }}
    >
      <p className="text-[10px] text-gray-500 mb-1 truncate">{label}</p>
      <p
        className="font-mono text-sm font-semibold"
        style={{ color: color || "white" }}
      >
        {value}
      </p>
      {sub && <p className="font-mono text-[10px] text-gray-500">{sub}</p>}
    </div>
  );
}

function DarkResultRow({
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
    <div
      className="flex items-center justify-between py-2"
      style={{ borderBottom: `1px solid ${BORDER}` }}
    >
      <span className="text-xs text-gray-400">{label}</span>
      <span
        className="font-mono text-sm font-semibold"
        style={{ color: color || "white" }}
      >
        {value}
        {suffix && (
          <span className="text-gray-500 font-normal ml-1">{suffix}</span>
        )}
      </span>
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
      {children}
    </h3>
  );
}

// ---------------------------------------------------------------------------
// RESTAURANTES - Tool 1: Calculadora de food cost por platillo
// ---------------------------------------------------------------------------

interface Ingrediente {
  id: number;
  nombre: string;
  cantidad: number;
  unidad: string;
  costoUnitario: number;
}

function ToolFoodCost() {
  const [nombrePlatillo, setNombrePlatillo] = useState("Pasta Alfredo");
  const [precioVenta, setPrecioVenta] = useState(185);
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([
    { id: 1, nombre: "Pasta fettuccine", cantidad: 200, unidad: "g", costoUnitario: 0.08 },
    { id: 2, nombre: "Crema para batir", cantidad: 150, unidad: "ml", costoUnitario: 0.05 },
    { id: 3, nombre: "Queso parmesano", cantidad: 40, unidad: "g", costoUnitario: 0.35 },
    { id: 4, nombre: "Mantequilla", cantidad: 30, unidad: "g", costoUnitario: 0.12 },
    { id: 5, nombre: "Ajo", cantidad: 10, unidad: "g", costoUnitario: 0.06 },
  ]);
  const [nextId, setNextId] = useState(6);

  const costoTotal = ingredientes.reduce(
    (s, i) => s + i.cantidad * i.costoUnitario,
    0
  );
  const precioSugerido = costoTotal / 0.3;
  const foodCostPct = precioVenta > 0 ? (costoTotal / precioVenta) * 100 : 0;

  const barColor =
    foodCostPct < 30 ? "#4ade80" : foodCostPct <= 35 ? "#facc15" : "#f87171";

  const updateIngrediente = (
    id: number,
    field: keyof Ingrediente,
    value: string | number
  ) => {
    setIngredientes(
      ingredientes.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  const addIngrediente = () => {
    setIngredientes([
      ...ingredientes,
      { id: nextId, nombre: "", cantidad: 0, unidad: "g", costoUnitario: 0 },
    ]);
    setNextId(nextId + 1);
  };

  const removeIngrediente = (id: number) => {
    setIngredientes(ingredientes.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-5">
      {/* Platillo name and price */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DarkInput
          label="Nombre del platillo"
          value={nombrePlatillo}
          onChange={setNombrePlatillo}
          type="text"
          placeholder="Ej: Pasta Alfredo"
        />
        <DarkInput
          label="Precio de venta ($)"
          value={precioVenta || ""}
          onChange={(v) => setPrecioVenta(Number(v))}
          prefix="$"
        />
      </div>

      {/* Ingredientes table */}
      <div>
        <SectionHeader>Ingredientes</SectionHeader>
        <div
          className="overflow-x-auto rounded-lg"
          style={{ border: `1px solid ${BORDER}` }}
        >
          <table className="w-full text-xs">
            <thead>
              <tr style={{ backgroundColor: BG_SECTION }}>
                <th className="text-left p-2 font-medium text-gray-400">
                  Ingrediente
                </th>
                <th className="text-left p-2 font-medium text-gray-400">
                  Cantidad
                </th>
                <th className="text-left p-2 font-medium text-gray-400">
                  Unidad
                </th>
                <th className="text-left p-2 font-medium text-gray-400">
                  Costo unit.
                </th>
                <th className="text-right p-2 font-medium text-gray-400">
                  Subtotal
                </th>
                <th className="p-2 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {ingredientes.map((ing) => (
                <tr
                  key={ing.id}
                  style={{ borderTop: `1px solid ${BORDER}` }}
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className="p-2">
                    <input
                      type="text"
                      value={ing.nombre}
                      onChange={(e) =>
                        updateIngrediente(ing.id, "nombre", e.target.value)
                      }
                      className="bg-transparent w-full outline-none text-white placeholder:text-gray-600"
                      placeholder="Ingrediente..."
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={ing.cantidad || ""}
                      onChange={(e) =>
                        updateIngrediente(
                          ing.id,
                          "cantidad",
                          Number(e.target.value)
                        )
                      }
                      className="bg-transparent w-16 outline-none font-mono text-white"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      value={ing.unidad}
                      onChange={(e) =>
                        updateIngrediente(ing.id, "unidad", e.target.value)
                      }
                      className="bg-gray-800 border rounded px-1 py-0.5 text-white outline-none"
                      style={{ borderColor: BORDER }}
                    >
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                      <option value="ml">ml</option>
                      <option value="lt">lt</option>
                      <option value="pza">pza</option>
                    </select>
                  </td>
                  <td className="p-2">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500">$</span>
                      <input
                        type="number"
                        step="0.01"
                        value={ing.costoUnitario || ""}
                        onChange={(e) =>
                          updateIngrediente(
                            ing.id,
                            "costoUnitario",
                            Number(e.target.value)
                          )
                        }
                        className="bg-transparent w-16 outline-none font-mono text-white"
                      />
                    </div>
                  </td>
                  <td className="p-2 text-right">
                    <span className="font-mono text-white">
                      {fmtMoney(ing.cantidad * ing.costoUnitario)}
                    </span>
                  </td>
                  <td className="p-2">
                    <button
                      onClick={() => removeIngrediente(ing.id)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
                    >
                      &times;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          onClick={addIngrediente}
          className="w-full py-2 mt-2 rounded-lg border border-dashed text-gray-400 text-xs hover:text-orange-400 transition-colors"
          style={{ borderColor: BORDER }}
        >
          + Agregar ingrediente
        </button>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <DarkMiniCard
          label="Costo total ingredientes"
          value={fmtMoney(costoTotal)}
        />
        <DarkMiniCard
          label="Precio sugerido (30% FC)"
          value={fmtMoney(precioSugerido)}
          color={BRAND}
        />
        <DarkMiniCard
          label="Food cost %"
          value={fmt(foodCostPct) + "%"}
          color={barColor}
        />
      </div>

      {/* Visual bar */}
      <div>
        <p className="text-xs text-gray-400 mb-2">Food cost %</p>
        <div
          className="relative h-6 rounded-full overflow-hidden"
          style={{ backgroundColor: BG_SECTION }}
        >
          <div
            className="absolute inset-y-0 left-0"
            style={{ width: "50%", backgroundColor: "rgba(74,222,128,0.15)" }}
          />
          <div
            className="absolute inset-y-0"
            style={{
              left: "50%",
              width: "17%",
              backgroundColor: "rgba(250,204,21,0.15)",
            }}
          />
          <div
            className="absolute inset-y-0"
            style={{
              left: "67%",
              width: "33%",
              backgroundColor: "rgba(248,113,113,0.15)",
            }}
          />
          <motion.div
            className="absolute top-0 bottom-0 w-1 rounded-full"
            style={{
              backgroundColor: barColor,
              left: `${Math.min(foodCostPct, 60) / 0.6}%`,
            }}
            initial={{ left: 0 }}
            animate={{
              left: `${Math.min(foodCostPct, 60) / 0.6}%`,
            }}
            transition={{ type: "spring", stiffness: 80 }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-500 mt-1">
          <span>0%</span>
          <span className="text-green-400">&lt;30% ideal</span>
          <span className="text-yellow-400">30-35%</span>
          <span className="text-red-400">&gt;35%</span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// RESTAURANTES - Tool 2: Punto de equilibrio diario
// ---------------------------------------------------------------------------

function ToolPuntoEquilibrioDiario() {
  const [costosFijos, setCostosFijos] = useState(180000);
  const [ticketPromedio, setTicketPromedio] = useState(250);
  const [foodCostPct, setFoodCostPct] = useState(30);
  const [diasOperacion, setDiasOperacion] = useState(26);

  const costosFijosDiarios =
    diasOperacion > 0 ? costosFijos / diasOperacion : 0;
  const margenPorComensal =
    ticketPromedio * (1 - foodCostPct / 100);
  const comensalesNecesarios =
    margenPorComensal > 0
      ? Math.ceil(costosFijosDiarios / margenPorComensal)
      : 0;
  const ventaMinimaDiaria = comensalesNecesarios * ticketPromedio;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <SectionHeader>Datos del negocio</SectionHeader>
        <DarkInput
          label="Costos fijos mensuales ($)"
          value={costosFijos || ""}
          onChange={(v) => setCostosFijos(Number(v))}
          prefix="$"
        />
        <DarkInput
          label="Ticket promedio ($)"
          value={ticketPromedio || ""}
          onChange={(v) => setTicketPromedio(Number(v))}
          prefix="$"
        />
        <DarkInput
          label="Food cost (%)"
          value={foodCostPct || ""}
          onChange={(v) => setFoodCostPct(Number(v))}
          suffix="%"
        />
        <DarkInput
          label="Dias de operacion al mes"
          value={diasOperacion || ""}
          onChange={(v) => setDiasOperacion(Number(v))}
        />
      </div>

      <div className="space-y-4">
        <SectionHeader>Resultados</SectionHeader>
        <div className="grid grid-cols-2 gap-3">
          <DarkMiniCard
            label="Costos fijos diarios"
            value={fmtMoney(costosFijosDiarios)}
          />
          <DarkMiniCard
            label="Margen por comensal"
            value={fmtMoney(margenPorComensal)}
            color="#4ade80"
          />
          <DarkMiniCard
            label="Comensales necesarios/dia"
            value={String(comensalesNecesarios)}
            color={BRAND}
          />
          <DarkMiniCard
            label="Venta minima diaria"
            value={fmtMoney(ventaMinimaDiaria)}
            color={BRAND}
          />
        </div>

        <div
          className="p-4 rounded-lg text-xs leading-relaxed mt-2"
          style={{
            backgroundColor: "rgba(249,115,22,0.08)",
            border: `1px solid rgba(249,115,22,0.25)`,
            color: BRAND,
          }}
        >
          <span className="font-semibold">Resumen: </span>
          Necesitas atender al menos{" "}
          <span className="font-bold">{comensalesNecesarios} comensales</span>{" "}
          al dia y vender minimo{" "}
          <span className="font-bold">{fmtMoney(ventaMinimaDiaria)}</span> para
          cubrir tus costos fijos. Todo lo que vendas arriba de eso es
          utilidad.
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// RESTAURANTES - Tool 3: Tracker de merma semanal
// ---------------------------------------------------------------------------

type RazonMerma = "Caducidad" | "Exceso" | "Dano" | "Otro";

interface MermaRow {
  id: number;
  producto: string;
  cantidad: number;
  unidad: string;
  costo: number;
  razon: RazonMerma;
  fecha: string;
}

const RAZONES_MERMA: RazonMerma[] = ["Caducidad", "Exceso", "Dano", "Otro"];

const MOCK_MERMA: MermaRow[] = [
  { id: 1, producto: "Jitomate bola", cantidad: 3, unidad: "kg", costo: 120, razon: "Caducidad", fecha: "2026-03-24" },
  { id: 2, producto: "Pollo pechuga", cantidad: 2.5, unidad: "kg", costo: 325, razon: "Exceso", fecha: "2026-03-25" },
  { id: 3, producto: "Crema para batir", cantidad: 1, unidad: "lt", costo: 85, razon: "Dano", fecha: "2026-03-26" },
  { id: 4, producto: "Lechuga romana", cantidad: 4, unidad: "pzas", costo: 60, razon: "Caducidad", fecha: "2026-03-27" },
];

function ToolTrackerMerma() {
  const [rows, setRows] = useState<MermaRow[]>(MOCK_MERMA);
  const [nextId, setNextId] = useState(5);
  const [ventaSemanal, setVentaSemanal] = useState(105000);

  const totalMerma = rows.reduce((s, r) => s + r.costo, 0);
  const mermaPct =
    ventaSemanal > 0 ? (totalMerma / ventaSemanal) * 100 : 0;

  // Top razon
  const razonCount: Record<string, number> = {};
  rows.forEach((r) => {
    razonCount[r.razon] = (razonCount[r.razon] || 0) + r.costo;
  });
  const topRazon =
    Object.entries(razonCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

  const addRow = () => {
    setRows([
      ...rows,
      {
        id: nextId,
        producto: "",
        cantidad: 0,
        unidad: "kg",
        costo: 0,
        razon: "Otro",
        fecha: new Date().toISOString().split("T")[0],
      },
    ]);
    setNextId(nextId + 1);
  };

  const updateRow = (
    id: number,
    field: keyof MermaRow,
    value: string | number
  ) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeRow = (id: number) => {
    setRows(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Venta semanal input */}
      <div className="max-w-xs">
        <DarkInput
          label="Venta semanal estimada ($)"
          value={ventaSemanal || ""}
          onChange={(v) => setVentaSemanal(Number(v))}
          prefix="$"
        />
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <DarkMiniCard
          label="Total merma"
          value={fmtMoney(totalMerma)}
          color="#f87171"
        />
        <DarkMiniCard label="Top razon" value={topRazon} color="#facc15" />
        <DarkMiniCard
          label="% vs venta semanal"
          value={fmt(mermaPct) + "%"}
          color={mermaPct > 2 ? "#f87171" : "#4ade80"}
        />
      </div>

      {/* Table */}
      <div
        className="overflow-x-auto rounded-lg"
        style={{ border: `1px solid ${BORDER}` }}
      >
        <table className="w-full text-xs">
          <thead>
            <tr style={{ backgroundColor: BG_SECTION }}>
              <th className="text-left p-2 font-medium text-gray-400">
                Producto
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Cantidad
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Unidad
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Costo ($)
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Razon
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Fecha
              </th>
              <th className="p-2 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const razonColor =
                row.razon === "Caducidad"
                  ? "#f87171"
                  : row.razon === "Exceso"
                    ? "#facc15"
                    : row.razon === "Dano"
                      ? "#fb923c"
                      : "#94a3b8";
              return (
                <tr
                  key={row.id}
                  style={{
                    borderTop: `1px solid ${BORDER}`,
                    borderLeftWidth: 3,
                    borderLeftColor: razonColor,
                  }}
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.producto}
                      onChange={(e) =>
                        updateRow(row.id, "producto", e.target.value)
                      }
                      className="bg-transparent w-full outline-none text-white placeholder:text-gray-600"
                      placeholder="Producto..."
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      step="0.1"
                      value={row.cantidad || ""}
                      onChange={(e) =>
                        updateRow(row.id, "cantidad", Number(e.target.value))
                      }
                      className="bg-transparent w-16 outline-none font-mono text-white"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      value={row.unidad}
                      onChange={(e) =>
                        updateRow(row.id, "unidad", e.target.value)
                      }
                      className="bg-gray-800 border rounded px-1 py-0.5 text-white outline-none"
                      style={{ borderColor: BORDER }}
                    >
                      <option value="kg">kg</option>
                      <option value="lt">lt</option>
                      <option value="pzas">pzas</option>
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={row.costo || ""}
                      onChange={(e) =>
                        updateRow(row.id, "costo", Number(e.target.value))
                      }
                      className="bg-transparent w-20 outline-none font-mono text-white"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      value={row.razon}
                      onChange={(e) =>
                        updateRow(row.id, "razon", e.target.value)
                      }
                      className="bg-gray-800 border rounded px-1 py-0.5 text-white outline-none"
                      style={{ borderColor: BORDER }}
                    >
                      {RAZONES_MERMA.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="date"
                      value={row.fecha}
                      onChange={(e) =>
                        updateRow(row.id, "fecha", e.target.value)
                      }
                      className="bg-transparent outline-none text-white"
                    />
                  </td>
                  <td className="p-2">
                    <button
                      onClick={() => removeRow(row.id)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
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
        className="w-full py-2 rounded-lg border border-dashed text-gray-400 text-xs hover:text-orange-400 transition-colors"
        style={{ borderColor: BORDER }}
      >
        + Agregar registro de merma
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// RESTAURANTES - Tool 4: Checklist de apertura y cierre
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

function ToolChecklistAperturaCierre() {
  const [sections, setSections] = useState<CheckSection[]>([
    {
      title: "APERTURA",
      items: [
        { id: "a1", label: "Verificar gas", checked: false },
        { id: "a2", label: "Encender equipos", checked: false },
        { id: "a3", label: "Revisar mise en place", checked: false },
        { id: "a4", label: "Verificar insumos del dia", checked: false },
        { id: "a5", label: "Limpieza de mesas", checked: false },
        { id: "a6", label: "Verificar POS/caja", checked: false },
        { id: "a7", label: "Revisar reservaciones", checked: false },
        { id: "a8", label: "Briefing con equipo", checked: false },
      ],
    },
    {
      title: "CIERRE",
      items: [
        { id: "c1", label: "Cerrar caja y corte", checked: false },
        { id: "c2", label: "Limpiar cocina", checked: false },
        { id: "c3", label: "Guardar sobrantes", checked: false },
        { id: "c4", label: "Apagar equipos", checked: false },
        { id: "c5", label: "Basura y limpieza", checked: false },
        { id: "c6", label: "Cerrar gas", checked: false },
        { id: "c7", label: "Revisar puertas", checked: false },
        { id: "c8", label: "Reporte del dia", checked: false },
      ],
    },
  ]);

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
                item.id === itemId
                  ? { ...item, checked: !item.checked }
                  : item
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
          <span className="text-sm font-medium text-white">
            {checkedItems}/{totalItems} completados
          </span>
          <span className="font-mono text-sm" style={{ color: BRAND }}>
            {fmt(progress)}%
          </span>
        </div>
        <div
          className="h-3 rounded-full overflow-hidden"
          style={{ backgroundColor: BG_SECTION }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: BRAND }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Sections */}
      {sections.map((sec, si) => (
        <div key={sec.title}>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {sec.title}
          </h4>
          <div className="space-y-1">
            {sec.items.map((item) => (
              <button
                key={item.id}
                onClick={() => toggle(si, item.id)}
                className="w-full flex items-center gap-3 p-2.5 rounded-lg transition-all text-left text-sm"
                style={{
                  backgroundColor: item.checked
                    ? "rgba(249,115,22,0.08)"
                    : BG_SECTION,
                  border: `1px solid ${item.checked ? "rgba(249,115,22,0.25)" : BORDER}`,
                  color: item.checked ? "rgba(255,255,255,0.6)" : "white",
                }}
              >
                <div
                  className="w-5 h-5 shrink-0 rounded border-2 flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: item.checked ? BRAND : "transparent",
                    borderColor: item.checked ? BRAND : "rgba(255,255,255,0.25)",
                  }}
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
            className="p-4 rounded-xl text-center"
            style={{
              backgroundColor: "rgba(249,115,22,0.1)",
              border: `1px solid rgba(249,115,22,0.3)`,
            }}
          >
            <p className="text-2xl mb-1">🎉</p>
            <p className="text-sm font-semibold" style={{ color: BRAND }}>
              Turno listo
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Todos los puntos del checklist han sido verificados. Operacion lista.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CONSTRUCCION - Tool 1: Desviacion presupuestal
// ---------------------------------------------------------------------------

interface PartidaRow {
  id: number;
  partida: string;
  presupuesto: number;
  real: number;
}

function ToolDesviacionPresupuestal() {
  const [partidas, setPartidas] = useState<PartidaRow[]>([
    { id: 1, partida: "Cimentacion", presupuesto: 2500000, real: 2650000 },
    { id: 2, partida: "Estructura", presupuesto: 4800000, real: 4750000 },
    { id: 3, partida: "Instalaciones", presupuesto: 1800000, real: 2100000 },
    { id: 4, partida: "Acabados", presupuesto: 3200000, real: 3500000 },
    { id: 5, partida: "Indirectos", presupuesto: 1200000, real: 1350000 },
  ]);
  const [nextId, setNextId] = useState(6);

  const totalPresupuesto = partidas.reduce((s, p) => s + p.presupuesto, 0);
  const totalReal = partidas.reduce((s, p) => s + p.real, 0);
  const desviacionTotal = totalReal - totalPresupuesto;
  const desviacionPct =
    totalPresupuesto > 0 ? (desviacionTotal / totalPresupuesto) * 100 : 0;
  const maxBar = Math.max(
    ...partidas.map((p) => Math.max(p.presupuesto, p.real)),
    1
  );

  const updatePartida = (
    id: number,
    field: keyof PartidaRow,
    value: string | number
  ) => {
    setPartidas(
      partidas.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const addPartida = () => {
    setPartidas([
      ...partidas,
      { id: nextId, partida: "", presupuesto: 0, real: 0 },
    ]);
    setNextId(nextId + 1);
  };

  const removePartida = (id: number) => {
    setPartidas(partidas.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <DarkMiniCard
          label="Total presupuesto"
          value={fmtMoney(totalPresupuesto)}
        />
        <DarkMiniCard label="Total real" value={fmtMoney(totalReal)} />
        <DarkMiniCard
          label="Desviacion $"
          value={
            (desviacionTotal >= 0 ? "+" : "") + fmtMoney(desviacionTotal)
          }
          color={desviacionTotal > 0 ? "#f87171" : "#4ade80"}
        />
        <DarkMiniCard
          label="Desviacion %"
          value={(desviacionPct >= 0 ? "+" : "") + fmt(desviacionPct) + "%"}
          color={Math.abs(desviacionPct) > 10 ? "#f87171" : Math.abs(desviacionPct) > 5 ? "#facc15" : "#4ade80"}
        />
      </div>

      {/* Partidas table + bars */}
      <div className="space-y-3">
        <SectionHeader>Partidas</SectionHeader>
        {partidas.map((p) => {
          const desv = p.real - p.presupuesto;
          const desvPct =
            p.presupuesto > 0 ? (desv / p.presupuesto) * 100 : 0;
          const desvColor =
            desvPct > 10
              ? "#f87171"
              : desvPct > 5
                ? "#facc15"
                : desvPct > 0
                  ? "#fb923c"
                  : "#4ade80";

          return (
            <div
              key={p.id}
              className="rounded-lg p-3"
              style={{
                backgroundColor: BG_SECTION,
                border: `1px solid ${BORDER}`,
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <input
                  type="text"
                  value={p.partida}
                  onChange={(e) =>
                    updatePartida(p.id, "partida", e.target.value)
                  }
                  className="bg-transparent outline-none text-white text-sm font-medium flex-1 placeholder:text-gray-600"
                  placeholder="Nombre de partida..."
                />
                <button
                  onClick={() => removePartida(p.id)}
                  className="text-gray-500 hover:text-red-400 transition-colors text-sm"
                >
                  &times;
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-2">
                <div>
                  <label className="text-[10px] text-gray-500">
                    Presupuesto
                  </label>
                  <input
                    type="number"
                    value={p.presupuesto || ""}
                    onChange={(e) =>
                      updatePartida(
                        p.id,
                        "presupuesto",
                        Number(e.target.value)
                      )
                    }
                    className="bg-transparent w-full outline-none font-mono text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500">Real</label>
                  <input
                    type="number"
                    value={p.real || ""}
                    onChange={(e) =>
                      updatePartida(p.id, "real", Number(e.target.value))
                    }
                    className="bg-transparent w-full outline-none font-mono text-sm text-white"
                  />
                </div>
              </div>
              {/* Horizontal bars */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500 w-20">
                    Presupuesto
                  </span>
                  <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>
                    <motion.div
                      className="h-full rounded-full bg-blue-500/70"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(p.presupuesto / maxBar) * 100}%`,
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500 w-20">Real</span>
                  <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: desvColor }}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(p.real / maxBar) * 100}%`,
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-1">
                <span
                  className="font-mono text-[11px] font-semibold"
                  style={{ color: desvColor }}
                >
                  {desv >= 0 ? "+" : ""}
                  {fmtMoney(desv)} ({desv >= 0 ? "+" : ""}
                  {fmt(desvPct)}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={addPartida}
        className="w-full py-2 rounded-lg border border-dashed text-gray-400 text-xs hover:text-orange-400 transition-colors"
        style={{ borderColor: BORDER }}
      >
        + Agregar partida
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CONSTRUCCION - Tool 2: Proyeccion de flujo de caja
// ---------------------------------------------------------------------------

interface MesFlujo {
  mes: string;
  ingresos: number;
  egresos: number;
}

function ToolProyeccionFlujo() {
  const [saldoInicial, setSaldoInicial] = useState(1500000);
  const [meses, setMeses] = useState<MesFlujo[]>([
    { mes: "Mes 1", ingresos: 3200000, egresos: 2800000 },
    { mes: "Mes 2", ingresos: 2500000, egresos: 3100000 },
    { mes: "Mes 3", ingresos: 4100000, egresos: 3500000 },
    { mes: "Mes 4", ingresos: 3800000, egresos: 3200000 },
    { mes: "Mes 5", ingresos: 2000000, egresos: 3600000 },
    { mes: "Mes 6", ingresos: 4500000, egresos: 3000000 },
  ]);

  // Calculate cumulative balances
  const saldos: { mes: string; saldo: number; acumulado: number }[] = [];
  let acumulado = saldoInicial;
  meses.forEach((m) => {
    const saldo = m.ingresos - m.egresos;
    acumulado += saldo;
    saldos.push({ mes: m.mes, saldo, acumulado });
  });

  const maxAcumulado = Math.max(
    ...saldos.map((s) => Math.abs(s.acumulado)),
    1
  );

  const updateMes = (
    idx: number,
    field: keyof MesFlujo,
    value: string | number
  ) => {
    setMeses(
      meses.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );
  };

  return (
    <div className="space-y-5">
      <div className="max-w-xs">
        <DarkInput
          label="Saldo inicial ($)"
          value={saldoInicial || ""}
          onChange={(v) => setSaldoInicial(Number(v))}
          prefix="$"
        />
      </div>

      {/* Input table */}
      <div
        className="overflow-x-auto rounded-lg"
        style={{ border: `1px solid ${BORDER}` }}
      >
        <table className="w-full text-xs">
          <thead>
            <tr style={{ backgroundColor: BG_SECTION }}>
              <th className="text-left p-2 font-medium text-gray-400">Mes</th>
              <th className="text-left p-2 font-medium text-gray-400">
                Ingresos ($)
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Egresos ($)
              </th>
              <th className="text-right p-2 font-medium text-gray-400">
                Saldo mensual
              </th>
              <th className="text-right p-2 font-medium text-gray-400">
                Saldo acumulado
              </th>
            </tr>
          </thead>
          <tbody>
            {/* Saldo inicial row */}
            <tr style={{ borderTop: `1px solid ${BORDER}` }}>
              <td className="p-2 text-gray-400" colSpan={4}>
                Saldo inicial
              </td>
              <td className="p-2 text-right font-mono text-white font-semibold">
                {fmtMoney(saldoInicial)}
              </td>
            </tr>
            {meses.map((m, i) => {
              const s = saldos[i];
              return (
                <tr
                  key={i}
                  style={{ borderTop: `1px solid ${BORDER}` }}
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className="p-2 text-gray-300">{m.mes}</td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={m.ingresos || ""}
                      onChange={(e) =>
                        updateMes(i, "ingresos", Number(e.target.value))
                      }
                      className="bg-transparent w-28 outline-none font-mono text-green-400"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={m.egresos || ""}
                      onChange={(e) =>
                        updateMes(i, "egresos", Number(e.target.value))
                      }
                      className="bg-transparent w-28 outline-none font-mono text-red-400"
                    />
                  </td>
                  <td className="p-2 text-right">
                    <span
                      className="font-mono font-semibold"
                      style={{
                        color: s.saldo >= 0 ? "#4ade80" : "#f87171",
                      }}
                    >
                      {s.saldo >= 0 ? "+" : ""}
                      {fmtMoney(s.saldo)}
                    </span>
                  </td>
                  <td className="p-2 text-right">
                    <span
                      className="font-mono font-semibold"
                      style={{
                        color: s.acumulado >= 0 ? "#4ade80" : "#f87171",
                      }}
                    >
                      {fmtMoney(s.acumulado)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bar chart - saldo acumulado */}
      <div>
        <SectionHeader>Saldo acumulado por mes</SectionHeader>
        <div className="space-y-2">
          {saldos.map((s) => {
            const isPositive = s.acumulado >= 0;
            const barWidth =
              (Math.abs(s.acumulado) / maxAcumulado) * 100;
            return (
              <div key={s.mes} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-12 shrink-0">
                  {s.mes}
                </span>
                <div className="flex-1 h-5 rounded overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>
                  <motion.div
                    className="h-full rounded"
                    style={{
                      backgroundColor: isPositive
                        ? "rgba(74,222,128,0.6)"
                        : "rgba(248,113,113,0.6)",
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${barWidth}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span
                  className="font-mono text-xs w-28 text-right shrink-0 font-semibold"
                  style={{ color: isPositive ? "#4ade80" : "#f87171" }}
                >
                  {fmtMoney(s.acumulado)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CONSTRUCCION - Tool 3: Tracker de estimaciones y cobro
// ---------------------------------------------------------------------------

type StatusEstimacion = "Pendiente" | "Cobrada" | "Parcial";

interface EstimacionRow {
  id: number;
  numero: number;
  proyecto: string;
  monto: number;
  fechaPresentacion: string;
  fechaCobro: string;
  status: StatusEstimacion;
}

const STATUS_COLORS: Record<StatusEstimacion, string> = {
  Cobrada: "#4ade80",
  Parcial: "#facc15",
  Pendiente: "#f87171",
};

const STATUSES: StatusEstimacion[] = ["Pendiente", "Cobrada", "Parcial"];

const MOCK_ESTIMACIONES: EstimacionRow[] = [
  { id: 1, numero: 1, proyecto: "Torre Reforma", monto: 3200000, fechaPresentacion: "2026-01-15", fechaCobro: "2026-02-10", status: "Cobrada" },
  { id: 2, numero: 2, proyecto: "Torre Reforma", monto: 2800000, fechaPresentacion: "2026-02-15", fechaCobro: "2026-03-20", status: "Cobrada" },
  { id: 3, numero: 3, proyecto: "Plaza Sur", monto: 1500000, fechaPresentacion: "2026-03-01", fechaCobro: "2026-03-25", status: "Parcial" },
  { id: 4, numero: 4, proyecto: "Torre Reforma", monto: 3500000, fechaPresentacion: "2026-03-15", fechaCobro: "", status: "Pendiente" },
  { id: 5, numero: 5, proyecto: "Residencial Norte", monto: 2100000, fechaPresentacion: "2026-03-20", fechaCobro: "", status: "Pendiente" },
];

function ToolTrackerEstimaciones() {
  const [rows, setRows] = useState<EstimacionRow[]>(MOCK_ESTIMACIONES);
  const [nextId, setNextId] = useState(6);
  const [nextNum, setNextNum] = useState(6);

  const totalPresentado = rows.reduce((s, r) => s + r.monto, 0);
  const totalCobrado = rows
    .filter((r) => r.status === "Cobrada")
    .reduce((s, r) => s + r.monto, 0);
  const totalParcial = rows
    .filter((r) => r.status === "Parcial")
    .reduce((s, r) => s + r.monto * 0.5, 0); // assume 50% for partial
  const pendiente = totalPresentado - totalCobrado - totalParcial;

  // Avg days to collect (only Cobrada with both dates)
  const cobradas = rows.filter(
    (r) => r.status === "Cobrada" && r.fechaPresentacion && r.fechaCobro
  );
  const diasPromedio =
    cobradas.length > 0
      ? cobradas.reduce((s, r) => {
          const d1 = new Date(r.fechaPresentacion);
          const d2 = new Date(r.fechaCobro);
          return s + (d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24);
        }, 0) / cobradas.length
      : 0;

  const updateRow = (
    id: number,
    field: keyof EstimacionRow,
    value: string | number
  ) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const addRow = () => {
    setRows([
      ...rows,
      {
        id: nextId,
        numero: nextNum,
        proyecto: "",
        monto: 0,
        fechaPresentacion: new Date().toISOString().split("T")[0],
        fechaCobro: "",
        status: "Pendiente",
      },
    ]);
    setNextId(nextId + 1);
    setNextNum(nextNum + 1);
  };

  const removeRow = (id: number) => {
    setRows(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <DarkMiniCard
          label="Total presentado"
          value={fmtMoney(totalPresentado)}
        />
        <DarkMiniCard
          label="Total cobrado"
          value={fmtMoney(totalCobrado)}
          color="#4ade80"
        />
        <DarkMiniCard
          label="Pendiente de cobro"
          value={fmtMoney(pendiente)}
          color="#f87171"
        />
        <DarkMiniCard
          label="Dias promedio cobro"
          value={fmt(diasPromedio) + " dias"}
          color={diasPromedio > 30 ? "#facc15" : "#4ade80"}
        />
      </div>

      {/* Table */}
      <div
        className="overflow-x-auto rounded-lg"
        style={{ border: `1px solid ${BORDER}` }}
      >
        <table className="w-full text-xs">
          <thead>
            <tr style={{ backgroundColor: BG_SECTION }}>
              <th className="text-left p-2 font-medium text-gray-400">#</th>
              <th className="text-left p-2 font-medium text-gray-400">
                Proyecto
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Monto ($)
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Fecha presentacion
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Fecha cobro
              </th>
              <th className="text-left p-2 font-medium text-gray-400">
                Status
              </th>
              <th className="p-2 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const statusColor = STATUS_COLORS[row.status];
              return (
                <tr
                  key={row.id}
                  style={{
                    borderTop: `1px solid ${BORDER}`,
                    borderLeftWidth: 3,
                    borderLeftColor: statusColor,
                  }}
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className="p-2 text-gray-400 font-mono">
                    {row.numero}
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.proyecto}
                      onChange={(e) =>
                        updateRow(row.id, "proyecto", e.target.value)
                      }
                      className="bg-transparent w-full outline-none text-white placeholder:text-gray-600"
                      placeholder="Proyecto..."
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={row.monto || ""}
                      onChange={(e) =>
                        updateRow(row.id, "monto", Number(e.target.value))
                      }
                      className="bg-transparent w-28 outline-none font-mono text-white"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="date"
                      value={row.fechaPresentacion}
                      onChange={(e) =>
                        updateRow(
                          row.id,
                          "fechaPresentacion",
                          e.target.value
                        )
                      }
                      className="bg-transparent outline-none text-white"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="date"
                      value={row.fechaCobro}
                      onChange={(e) =>
                        updateRow(row.id, "fechaCobro", e.target.value)
                      }
                      className="bg-transparent outline-none text-white"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      value={row.status}
                      onChange={(e) =>
                        updateRow(row.id, "status", e.target.value)
                      }
                      className="bg-gray-800 border rounded px-1 py-0.5 outline-none"
                      style={{
                        borderColor: BORDER,
                        color: statusColor,
                      }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <button
                      onClick={() => removeRow(row.id)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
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
        className="w-full py-2 rounded-lg border border-dashed text-gray-400 text-xs hover:text-orange-400 transition-colors"
        style={{ borderColor: BORDER }}
      >
        + Agregar estimacion
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CONSTRUCCION - Tool 4: Checklist de cierre de obra
// ---------------------------------------------------------------------------

function ToolChecklistCierreObra() {
  const [sections, setSections] = useState<CheckSection[]>([
    {
      title: "DOCUMENTACION",
      items: [
        { id: "d1", label: "Acta de entrega", checked: false },
        { id: "d2", label: "Planos as-built", checked: false },
        { id: "d3", label: "Garantias", checked: false },
        { id: "d4", label: "Finiquito", checked: false },
      ],
    },
    {
      title: "REVISION",
      items: [
        { id: "r1", label: "Recorrido final", checked: false },
        { id: "r2", label: "Lista de pendientes", checked: false },
        { id: "r3", label: "Limpieza", checked: false },
        { id: "r4", label: "Retiro de equipo", checked: false },
      ],
    },
    {
      title: "FINANCIERO",
      items: [
        { id: "f1", label: "Conciliacion", checked: false },
        { id: "f2", label: "Retenciones", checked: false },
        { id: "f3", label: "Facturas", checked: false },
        { id: "f4", label: "Fianzas", checked: false },
      ],
    },
  ]);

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
                item.id === itemId
                  ? { ...item, checked: !item.checked }
                  : item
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
          <span className="text-sm font-medium text-white">
            {checkedItems}/{totalItems} completados
          </span>
          <span className="font-mono text-sm" style={{ color: BRAND }}>
            {fmt(progress)}%
          </span>
        </div>
        <div
          className="h-3 rounded-full overflow-hidden"
          style={{ backgroundColor: BG_SECTION }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: BRAND }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Sections */}
      {sections.map((sec, si) => (
        <div key={sec.title}>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {sec.title}
          </h4>
          <div className="space-y-1">
            {sec.items.map((item) => (
              <button
                key={item.id}
                onClick={() => toggle(si, item.id)}
                className="w-full flex items-center gap-3 p-2.5 rounded-lg transition-all text-left text-sm"
                style={{
                  backgroundColor: item.checked
                    ? "rgba(249,115,22,0.08)"
                    : BG_SECTION,
                  border: `1px solid ${item.checked ? "rgba(249,115,22,0.25)" : BORDER}`,
                  color: item.checked ? "rgba(255,255,255,0.6)" : "white",
                }}
              >
                <div
                  className="w-5 h-5 shrink-0 rounded border-2 flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: item.checked ? BRAND : "transparent",
                    borderColor: item.checked ? BRAND : "rgba(255,255,255,0.25)",
                  }}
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
            className="p-4 rounded-xl text-center"
            style={{
              backgroundColor: "rgba(249,115,22,0.1)",
              border: `1px solid rgba(249,115,22,0.3)`,
            }}
          >
            <p className="text-2xl mb-1">🎉</p>
            <p className="text-sm font-semibold" style={{ color: BRAND }}>
              Cierre de obra completo
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Todos los puntos del checklist han sido verificados. La obra esta
              lista para cierre formal.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Maps a functional tool ID to its interactive component.
 * Returns null for unknown tool IDs.
 *
 * Tool IDs match the IDs defined in the sector config files:
 *   - restaurantes.ts: calc-food-cost-platillo, calc-punto-equilibrio-diario,
 *     tracker-merma, checklist-apertura-cierre
 *   - construccion.ts: calc-desviacion, proyeccion-flujo,
 *     tracker-estimaciones, checklist-cierre-obra
 */
export function renderFunctionalTool(
  toolId: string,
  _onClose: () => void
): React.ReactNode | null {
  switch (toolId) {
    // --- Restaurantes ---
    case "calc-food-cost-platillo":
      return <ToolFoodCost />;
    case "calc-punto-equilibrio-diario":
      return <ToolPuntoEquilibrioDiario />;
    case "tracker-merma":
      return <ToolTrackerMerma />;
    case "checklist-apertura-cierre":
      return <ToolChecklistAperturaCierre />;

    // --- Construccion ---
    case "calc-desviacion":
      return <ToolDesviacionPresupuestal />;
    case "proyeccion-flujo":
      return <ToolProyeccionFlujo />;
    case "tracker-estimaciones":
      return <ToolTrackerEstimaciones />;
    case "checklist-cierre-obra":
      return <ToolChecklistCierreObra />;

    default:
      return null;
  }
}

/**
 * Set of all tool IDs that have functional implementations in this file.
 * Import this to extend the FUNCTIONAL_TOOLS set in the herramientas page.
 */
export const SECTOR_FUNCTIONAL_TOOLS = new Set([
  // Restaurantes
  "calc-food-cost-platillo",
  "calc-punto-equilibrio-diario",
  "tracker-merma",
  "checklist-apertura-cierre",
  // Construccion
  "calc-desviacion",
  "proyeccion-flujo",
  "tracker-estimaciones",
  "checklist-cierre-obra",
]);
