"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AREAS, AreaKey } from "@/config/sectors/types";
import { useSector } from "@/lib/sector-context";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

/* ─────────────────────────────────────────────
   Sector-specific suggestions (4 per area x 12 sectors)
   ───────────────────────────────────────────── */

const SECTOR_SUGGESTIONS: Record<string, Record<AreaKey, string[]>> = {
  automotriz: {
    finanzas: [
      "¿Cómo va mi flujo de caja?",
      "¿Me alcanza para cubrir la nómina del 15?",
      "¿Cuál es mi margen real este mes?",
      "¿Qué gastos puedo recortar?",
    ],
    ventas: [
      "¿Cómo va mi tasa de cierre?",
      "¿Qué unidades debería rematar?",
      "¿Quién es mi mejor asesor?",
      "¿Cuánto necesito vender para llegar a meta?",
    ],
    operaciones: [
      "¿Cuántas unidades tengo estancadas?",
      "¿Cuánto capital tengo parado en inventario?",
      "¿Cuál es mi rotación actual?",
      "¿Qué modelos no se mueven?",
    ],
    clientes: [
      "¿Cuántos clientes recurrentes tengo?",
      "¿Cómo mejorar la retención?",
      "¿Qué clientes me generan más ingreso?",
      "¿Hay oportunidad en flotillas?",
    ],
    rrhh: [
      "¿Mi nómina está sana?",
      "¿Me conviene contratar otro asesor?",
      "¿Cuánto me cuesta la rotación?",
      "¿Cómo estructurar comisiones?",
    ],
    marketing: [
      "¿Cuánto me cuesta cada lead?",
      "¿Qué canal me da mejor ROI?",
      "¿Debería invertir más en digital?",
      "¿Cómo bajo mi costo de adquisición?",
    ],
  },
  construccion: {
    finanzas: [
      "¿Cómo va la desviación presupuestal?",
      "¿Cuánto tardo en cobrar las estimaciones?",
      "¿Cuál es mi margen real por obra?",
      "¿Me alcanza el flujo para los subcontratistas?",
    ],
    ventas: [
      "¿Cuántas licitaciones tengo activas?",
      "¿Cuál es mi tasa de adjudicación?",
      "¿Qué propuestas están por vencer?",
      "¿Cuánto backlog tengo confirmado?",
    ],
    operaciones: [
      "¿Cómo van los tiempos de obra?",
      "¿Cuánto desperdicio de material tengo?",
      "¿Qué obras están atrasadas?",
      "¿Cuántas retenciones tengo pendientes?",
    ],
    clientes: [
      "¿Qué clientes me deben estimaciones?",
      "¿Cómo va la satisfacción postventa?",
      "¿Cuántos proyectos repiten conmigo?",
      "¿Hay oportunidades de obra adicional?",
    ],
    rrhh: [
      "¿Cuánto me cuesta la cuadrilla promedio?",
      "¿Tengo suficientes maestros de obra?",
      "¿Cómo anda la rotación de personal?",
      "¿Me conviene contratar o subcontratar?",
    ],
    marketing: [
      "¿Cómo llegan mis prospectos de obra?",
      "¿Tengo presencia en directorios del sector?",
      "¿Cuánto invierto en relaciones públicas?",
      "¿Mi portafolio de proyectos está actualizado?",
    ],
  },
  restaurantes: {
    finanzas: [
      "¿Cómo va mi food cost?",
      "¿Me alcanza para cubrir la renta?",
      "¿Cuál es mi punto de equilibrio diario?",
      "¿Cuánto me queda después de nómina?",
    ],
    ventas: [
      "¿Cuál es mi ticket promedio?",
      "¿Cómo van las ventas por turno?",
      "¿Qué platillos generan más margen?",
      "¿Cuánto vendo por metro cuadrado?",
    ],
    operaciones: [
      "¿Cuánto desperdicio tengo en cocina?",
      "¿Cuál es mi tiempo promedio de servicio?",
      "¿Cómo va la rotación de mesas?",
      "¿Qué insumos me están costando más?",
    ],
    clientes: [
      "¿Cuál es mi calificación en Google?",
      "¿Cuántos clientes repiten en el mes?",
      "¿Cómo van las reseñas negativas?",
      "¿Cuánto genero por delivery vs. piso?",
    ],
    rrhh: [
      "¿Cuánto me cuesta la rotación de meseros?",
      "¿Mi nómina está proporcionada a las ventas?",
      "¿Me conviene otro turno de cocina?",
      "¿Cómo estructuro propinas y bonos?",
    ],
    marketing: [
      "¿Cuánto me cuesta un comensal nuevo?",
      "¿Cómo van mis promos en redes?",
      "¿Debería entrar a otra app de delivery?",
      "¿Cuál es mi mejor canal de atracción?",
    ],
  },
  distribuidores: {
    finanzas: [
      "¿Cómo va mi capital de trabajo?",
      "¿Cuántos días tardo en cobrar?",
      "¿Cuál es mi margen por línea de producto?",
      "¿Me alcanza el flujo para recompra?",
    ],
    ventas: [
      "¿Cómo va mi cuota de ventas?",
      "¿Qué productos se venden más rápido?",
      "¿Cuántos clientes nuevos capté este mes?",
      "¿Cuál es mi mix de ventas ideal?",
    ],
    operaciones: [
      "¿Cómo va la rotación de inventario?",
      "¿Cuánto merma tengo?",
      "¿Cuáles productos están obsoletos?",
      "¿Cuánto me cuesta almacenar?",
    ],
    clientes: [
      "¿Quiénes son mis 20 clientes top?",
      "¿Cuántos clientes me deben más de 60 días?",
      "¿Cómo va la satisfacción de entrega?",
      "¿Hay clientes en riesgo de irse?",
    ],
    rrhh: [
      "¿Cuánto me cuesta un vendedor de ruta?",
      "¿Mi equipo de bodega es suficiente?",
      "¿Cómo andan las comisiones vs. ventas?",
      "¿Cuánto me cuesta la rotación de choferes?",
    ],
    marketing: [
      "¿Cuánto invierto en catálogo y promoción?",
      "¿Cómo llegan mis clientes nuevos?",
      "¿Debería tener tienda en línea?",
      "¿Qué promociones dan mejor resultado?",
    ],
  },
  clinicas: {
    finanzas: [
      "¿Cuál es mi ingreso promedio por paciente?",
      "¿Me alcanza para cubrir renta y nómina?",
      "¿Cómo va la cobranza de aseguradoras?",
      "¿Cuál es mi punto de equilibrio mensual?",
    ],
    ventas: [
      "¿Cómo va la ocupación de consultorios?",
      "¿Cuántos pacientes nuevos tengo al mes?",
      "¿Cuáles servicios generan más margen?",
      "¿Cómo van los paquetes y promociones?",
    ],
    operaciones: [
      "¿Cuál es mi tasa de cancelación de citas?",
      "¿Cuánto tiempo de espera tienen los pacientes?",
      "¿Cómo va la utilización de equipos?",
      "¿Tengo cuellos de botella en algún área?",
    ],
    clientes: [
      "¿Cuántos pacientes son recurrentes?",
      "¿Cómo van las reseñas y recomendaciones?",
      "¿Cuál es mi NPS de pacientes?",
      "¿Cuántos pacientes vienen por referido?",
    ],
    rrhh: [
      "¿Mi nómina médica está proporcionada?",
      "¿Me conviene otro especialista?",
      "¿Cómo estructuro honorarios médicos?",
      "¿Cuánto me cuesta la rotación de enfermería?",
    ],
    marketing: [
      "¿Cuánto me cuesta un paciente nuevo?",
      "¿Cómo va mi presencia en Google Maps?",
      "¿Debería invertir en convenios corporativos?",
      "¿Qué canal me trae más pacientes?",
    ],
  },
  retail: {
    finanzas: [
      "¿Cuál es mi margen bruto real?",
      "¿Me alcanza para cubrir la renta y nómina?",
      "¿Cuánto efectivo tengo parado en inventario?",
      "¿Cuál es mi punto de equilibrio diario?",
    ],
    ventas: [
      "¿Cómo van las ventas por metro cuadrado?",
      "¿Cuál es mi ticket promedio?",
      "¿Cuántas transacciones hago al día?",
      "¿Qué categorías están creciendo?",
    ],
    operaciones: [
      "¿Cómo va la rotación de inventario?",
      "¿Cuántas devoluciones tengo?",
      "¿Qué productos son slow-movers?",
      "¿Cuánta merma tengo al mes?",
    ],
    clientes: [
      "¿Cuántos clientes repiten?",
      "¿Cómo va mi programa de lealtad?",
      "¿Cuál es mi tasa de conversión en tienda?",
      "¿Qué opinan mis clientes en reseñas?",
    ],
    rrhh: [
      "¿Cuánto me cuesta un vendedor de piso?",
      "¿Mi nómina está proporcionada a ventas?",
      "¿Cómo andan las comisiones?",
      "¿Cuánto me cuesta la rotación de personal?",
    ],
    marketing: [
      "¿Cuánto me cuesta atraer un cliente nuevo?",
      "¿Qué promociones dan mejor resultado?",
      "¿Debería invertir más en redes sociales?",
      "¿Cómo va el tráfico en tienda vs. en línea?",
    ],
  },
  servicios: {
    finanzas: [
      "¿Cuál es mi margen por proyecto?",
      "¿Cuánto tardo en cobrar facturas?",
      "¿Me alcanza el flujo para la nómina?",
      "¿Cuál es mi ingreso por consultor?",
    ],
    ventas: [
      "¿Cómo van las propuestas enviadas?",
      "¿Cuál es mi tasa de conversión?",
      "¿Cuánto backlog tengo confirmado?",
      "¿Qué servicios generan más margen?",
    ],
    operaciones: [
      "¿Cómo va la utilización del equipo?",
      "¿Cuántas horas facturables tenemos?",
      "¿Hay proyectos atrasados?",
      "¿Cuál es mi tasa de entrega a tiempo?",
    ],
    clientes: [
      "¿Cuántos clientes son recurrentes?",
      "¿Cómo va la satisfacción del cliente?",
      "¿Cuántos clientes vienen por referido?",
      "¿Hay clientes en riesgo de irse?",
    ],
    rrhh: [
      "¿Cuánto me cuesta un consultor junior vs. senior?",
      "¿Me conviene contratar o subcontratar?",
      "¿Cómo anda la rotación de talento?",
      "¿Mi estructura salarial es competitiva?",
    ],
    marketing: [
      "¿Cuánto me cuesta un lead calificado?",
      "¿Cómo va el posicionamiento de marca?",
      "¿Debería invertir en content marketing?",
      "¿Qué eventos y alianzas dan resultado?",
    ],
  },
  inmobiliarias: {
    finanzas: [
      "¿Cómo va el flujo del desarrollo?",
      "¿Cuánto me queda de margen por unidad?",
      "¿Cuánto tardo en cobrar comisiones?",
      "¿Me alcanza para cubrir el servicio de deuda?",
    ],
    ventas: [
      "¿Cuántas unidades llevo vendidas?",
      "¿Cuál es mi absorción mensual?",
      "¿Cómo van las preventas vs. ventas escrituradas?",
      "¿Qué desarrollo se vende más rápido?",
    ],
    operaciones: [
      "¿Cómo va el avance de obra vs. ventas?",
      "¿Cuántas escrituras están pendientes?",
      "¿Hay retrasos en entregas?",
      "¿Cuántas unidades están en inventario?",
    ],
    clientes: [
      "¿Cuántos compradores vienen por referido?",
      "¿Cómo va la satisfacción postventa?",
      "¿Cuántas cancelaciones tengo?",
      "¿Qué porcentaje son inversionistas vs. usuarios?",
    ],
    rrhh: [
      "¿Mi equipo de asesores es suficiente?",
      "¿Cómo estructuro comisiones inmobiliarias?",
      "¿Cuánto me cuesta la rotación de asesores?",
      "¿Me conviene más asesores propios o brokers?",
    ],
    marketing: [
      "¿Cuánto me cuesta un prospecto calificado?",
      "¿Qué portal inmobiliario me da más leads?",
      "¿Cómo van los renders y recorridos virtuales?",
      "¿Debería invertir más en showroom?",
    ],
  },
  escuelas: {
    finanzas: [
      "¿Cuál es mi colegiatura promedio real?",
      "¿Cuánta morosidad tengo?",
      "¿Me alcanza para cubrir nómina docente?",
      "¿Cuál es mi punto de equilibrio de alumnos?",
    ],
    ventas: [
      "¿Cómo va la inscripción del próximo ciclo?",
      "¿Cuántos alumnos nuevos capté?",
      "¿Cuál es mi tasa de reinscripción?",
      "¿Qué programas atraen más alumnos?",
    ],
    operaciones: [
      "¿Cuál es mi ocupación de aulas?",
      "¿Cuántos grupos son rentables?",
      "¿Cómo va la utilización de instalaciones?",
      "¿Tengo capacidad para más alumnos?",
    ],
    clientes: [
      "¿Cuál es mi NPS de padres de familia?",
      "¿Cuántas bajas tengo al semestre?",
      "¿Cuántos alumnos llegan por recomendación?",
      "¿Cómo van las quejas y sugerencias?",
    ],
    rrhh: [
      "¿Mi nómina docente está proporcionada?",
      "¿Cuánto me cuesta la rotación de maestros?",
      "¿Me conviene contratar tiempo completo o por hora?",
      "¿Cómo anda la carga académica por docente?",
    ],
    marketing: [
      "¿Cuánto me cuesta captar un alumno nuevo?",
      "¿Qué canal me trae más inscritos?",
      "¿Debería invertir en open house?",
      "¿Cómo va mi reputación en redes?",
    ],
  },
  "agencias-marketing": {
    finanzas: [
      "¿Cuál es mi margen por cuenta?",
      "¿Cuánto tardo en cobrar a mis clientes?",
      "¿Me alcanza para la nómina creativa?",
      "¿Cuál es mi ingreso por empleado?",
    ],
    ventas: [
      "¿Cuántas propuestas tengo activas?",
      "¿Cuál es mi tasa de cierre de pitches?",
      "¿Cuánto revenue recurrente tengo?",
      "¿Qué cuentas están por renovar?",
    ],
    operaciones: [
      "¿Cómo va la utilización del equipo creativo?",
      "¿Cuántos proyectos están atrasados?",
      "¿Cuál es mi tasa de entrega a tiempo?",
      "¿Cuántas horas facturables vs. internas tengo?",
    ],
    clientes: [
      "¿Cuántas cuentas son retainer vs. proyecto?",
      "¿Hay cuentas en riesgo de cancelar?",
      "¿Cuál es mi tasa de retención de cuentas?",
      "¿Cuántas cuentas llegan por referencia?",
    ],
    rrhh: [
      "¿Cuánto me cuesta un creativo senior?",
      "¿Me conviene contratar o usar freelancers?",
      "¿Cómo anda la rotación de diseñadores?",
      "¿Mi equipo tiene capacidad para otra cuenta?",
    ],
    marketing: [
      "¿Cómo va mi propia marca personal?",
      "¿Cuánto invierto en mi propio marketing?",
      "¿Debería publicar más casos de éxito?",
      "¿Qué hago para generar leads propios?",
    ],
  },
  "despachos-contables": {
    finanzas: [
      "¿Cuál es mi ingreso promedio por cliente?",
      "¿Cuántos clientes necesito para punto de equilibrio?",
      "¿Cuánto tardo en cobrar mis honorarios?",
      "¿Me alcanza para cubrir la nómina y renta?",
    ],
    ventas: [
      "¿Cuántos clientes nuevos capté este mes?",
      "¿Cuál es mi tasa de conversión de referidos?",
      "¿Qué servicios adicionales puedo vender?",
      "¿Cuánto facturo por tipo de servicio?",
    ],
    operaciones: [
      "¿Cuántas declaraciones tengo pendientes?",
      "¿Cómo va la carga de trabajo por contador?",
      "¿Cuántos clientes atiende cada auxiliar?",
      "¿Tengo cuellos de botella en temporada fiscal?",
    ],
    clientes: [
      "¿Cuántos clientes son recurrentes?",
      "¿Hay clientes en riesgo de irse?",
      "¿Cuál es mi NPS de clientes?",
      "¿Cuántos llegan por recomendación?",
    ],
    rrhh: [
      "¿Cuánto me cuesta un contador certificado?",
      "¿Me conviene contratar otro auxiliar?",
      "¿Cómo anda la rotación de personal?",
      "¿Mi equipo puede absorber más clientes?",
    ],
    marketing: [
      "¿Cómo genero referidos activamente?",
      "¿Debería ofrecer contenido fiscal educativo?",
      "¿Cuánto me cuesta un cliente nuevo?",
      "¿Cómo va mi presencia en LinkedIn?",
    ],
  },
  logistica: {
    finanzas: [
      "¿Cuál es mi costo por envío?",
      "¿Cuánto tardo en cobrar a mis clientes?",
      "¿Cuál es mi margen por ruta?",
      "¿Me alcanza para el diesel y mantenimiento?",
    ],
    ventas: [
      "¿Cuántos clientes nuevos capté?",
      "¿Cómo va el volumen de envíos?",
      "¿Cuál es mi ingreso por unidad vehicular?",
      "¿Qué rutas son más rentables?",
    ],
    operaciones: [
      "¿Cuántas entregas a tiempo hago?",
      "¿Cuál es mi capacidad utilizada de flota?",
      "¿Cuántos siniestros o pérdidas tengo?",
      "¿Cómo va el mantenimiento preventivo?",
    ],
    clientes: [
      "¿Cuántos clientes me generan el 80% del ingreso?",
      "¿Cómo va la satisfacción de entregas?",
      "¿Cuántas reclamaciones tengo al mes?",
      "¿Hay clientes en riesgo de cambiar proveedor?",
    ],
    rrhh: [
      "¿Cuánto me cuesta un operador de ruta?",
      "¿Cómo anda la rotación de choferes?",
      "¿Tengo suficientes operadores para la demanda?",
      "¿Cómo estructuro bonos por productividad?",
    ],
    marketing: [
      "¿Cómo llegan mis clientes potenciales?",
      "¿Debería estar en plataformas de carga?",
      "¿Cuánto invierto en imagen de flota?",
      "¿Qué alianzas me darían más volumen?",
    ],
  },
};

/* ─────────────────────────────────────────────
   Get suggestions — falls back to generic if
   the sector is not in the record
   ───────────────────────────────────────────── */

function getSuggestions(sectorId: string, area: AreaKey): string[] {
  const sectorSugs = SECTOR_SUGGESTIONS[sectorId];
  if (sectorSugs && sectorSugs[area]) return sectorSugs[area];
  // fallback — automotriz (the original default)
  return SECTOR_SUGGESTIONS["automotriz"][area];
}

/* ─────────────────────────────────────────────
   Build a mock AI response that is sector-aware
   and references the user's actual answers
   ───────────────────────────────────────────── */

function buildMockResponse(
  text: string,
  sectorName: string,
  answers: Record<string, string | number>,
  kpis: { id: string; name: string; area: AreaKey; format: string }[]
): string {
  // Pull 3-4 actual answers to display
  const answerEntries = Object.entries(answers).filter(
    ([, v]) => v !== "" && v !== undefined
  );
  const sample = answerEntries.slice(0, 4);

  const relevantDataPoints =
    sample.length > 0
      ? sample
          .map(([key, val]) => {
            const label = key
              .replace(/_/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());
            return `- **${label}:** ${val}`;
          })
          .join("\n")
      : "- (Aun no hay datos capturados del diagnostico)";

  const kpiNames = kpis
    .slice(0, 3)
    .map((k) => k.name)
    .join(", ");

  return (
    `Analizando "${text}" para tu ${sectorName.toLowerCase()}...\n\n` +
    `Basado en tus datos:\n${relevantDataPoints}\n\n` +
    `KPIs relevantes del sector: **${kpiNames || "por configurar"}**.\n\n` +
    `Esta es una **simulacion**. En produccion, la IA tendria acceso completo a tus metricas de ${sectorName.toLowerCase()} y los benchmarks del sector.`
  );
}

/* ─────────────────────────────────────────────
   Page component
   ───────────────────────────────────────────── */

export default function ChatPage() {
  const { sectorId, config, answers } = useSector();

  const [selectedArea, setSelectedArea] = useState<AreaKey>("finanzas");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentArea = AREAS.find((a) => a.key === selectedArea)!;
  const suggestions = getSuggestions(sectorId, selectedArea);

  // Reset welcome message when sector changes
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: `Hola, soy tu **CFO virtual** para tu ${config.name.toLowerCase()}. Tengo acceso a todos los datos de tu negocio y conozco los benchmarks del sector. Preguntame lo que necesites — te respondo con tus numeros reales, no con teoria.`,
        timestamp: new Date(),
      },
    ]);
  }, [sectorId, config.name]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendMessage(text: string) {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response — sector-aware
    setTimeout(() => {
      const response = buildMockResponse(
        text,
        config.name,
        answers,
        config.kpis
      );

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  }

  function renderContent(content: string) {
    // Simple markdown: bold and line breaks
    return content.split("\n").map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          const text = part.slice(2, -2);
          // Detect if it's a number
          if (/^\$?\d/.test(text) || /\d%$/.test(text)) {
            const isNegative =
              text.includes("-") || text.toLowerCase().includes("baj");
            return (
              <span
                key={j}
                className={
                  isNegative ? "highlight-negative" : "highlight-positive"
                }
              >
                {text}
              </span>
            );
          }
          return (
            <strong key={j} className="text-text-primary font-semibold">
              {text}
            </strong>
          );
        }
        return part;
      });
      return (
        <span key={i}>
          {parts}
          {i < content.split("\n").length - 1 && <br />}
        </span>
      );
    });
  }

  const placeholders: Record<AreaKey, string> = {
    finanzas: "Preguntale a tu CFO...",
    ventas: "Preguntale a tu Director Comercial...",
    operaciones: "Preguntale a tu COO...",
    clientes: "Preguntale a tu Director de Clientes...",
    rrhh: "Preguntale a tu Director de RRHH...",
    marketing: "Preguntale a tu CMO...",
  };

  function handleAreaSwitch(areaKey: AreaKey) {
    if (areaKey === selectedArea) return;
    const area = AREAS.find((a) => a.key === areaKey)!;
    setSelectedArea(areaKey);
    setMessages([
      {
        id: "welcome-" + areaKey,
        role: "assistant",
        content: `Ahora estas hablando con tu **${area.role}**. Conozco tus datos de ${area.name.toLowerCase()} al detalle y los benchmarks del sector ${config.name.toLowerCase()}. ¿En que te puedo ayudar?`,
        timestamp: new Date(),
      },
    ]);
  }

  return (
    <div className="flex flex-col h-screen">
      {/* ── Area Selector Bar ── */}
      <div className="shrink-0 border-b border-border-subtle glass-card px-3 py-3 sm:px-6 sm:py-4">
        <div
          className="grid gap-2 sm:gap-3 overflow-x-auto pb-1 sm:pb-0"
          style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}
        >
          {AREAS.map((area) => {
            const isSelected = selectedArea === area.key;
            return (
              <motion.button
                key={area.key}
                onClick={() => handleAreaSwitch(area.key)}
                whileTap={{ scale: 0.97 }}
                className={`
                  relative flex flex-col items-center gap-1 sm:gap-1.5 rounded-xl px-2 py-2.5 sm:px-3 sm:py-3
                  border transition-all duration-200 cursor-pointer min-w-0
                  ${
                    isSelected
                      ? "bg-white/10 border-transparent shadow-lg scale-[1.03]"
                      : "bg-white/5 border-border-subtle opacity-60 hover:opacity-90 hover:bg-white/10"
                  }
                `}
                style={
                  isSelected
                    ? {
                        borderColor: area.color,
                        boxShadow: `0 4px 12px ${area.color}20, 0 1px 4px rgba(0,0,0,0.2)`,
                      }
                    : undefined
                }
              >
                {/* Icon */}
                <span className="text-xl sm:text-2xl leading-none">
                  {area.icon}
                </span>

                {/* Name */}
                <span
                  className={`text-[10px] sm:text-xs font-semibold truncate w-full text-center ${
                    isSelected ? "text-text-primary" : "text-text-secondary"
                  }`}
                >
                  {area.name}
                </span>

                {/* Role — visible on sm+ */}
                <span
                  className={`hidden sm:block text-[10px] leading-tight text-center w-full truncate ${
                    isSelected ? "text-text-secondary" : "text-text-muted"
                  }`}
                  style={isSelected ? { color: area.color } : undefined}
                >
                  {area.role}
                </span>

                {/* Active indicator dot */}
                {isSelected && (
                  <motion.div
                    layoutId="area-active-dot"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: area.color }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* ── "Hablando con" Banner ── */}
      <div className="shrink-0 px-3 sm:px-6 pt-3 pb-1">
        <motion.div
          key={selectedArea}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="glass-card rounded-xl px-4 py-3 flex items-center gap-3"
          style={{
            borderLeft: `3px solid ${currentArea.color}`,
          }}
        >
          <div
            className="text-2xl shrink-0 w-10 h-10 flex items-center justify-center rounded-lg"
            style={{ backgroundColor: `${currentArea.color}26` }}
          >
            {currentArea.icon}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-text-muted font-medium">
              Hablando con
            </p>
            <p
              className="text-sm sm:text-base font-semibold truncate"
              style={{ color: currentArea.color }}
            >
              {currentArea.role}
            </p>
          </div>
        </motion.div>
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" ? (
                <div className="max-w-[85%] md:max-w-[70%] flex items-start gap-3">
                  <div
                    className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                    style={{ backgroundColor: `${currentArea.color}26` }}
                  >
                    {currentArea.icon}
                  </div>
                  <div className="text-sm leading-relaxed text-text-secondary pt-1">
                    {renderContent(msg.content)}
                  </div>
                </div>
              ) : (
                <div className="max-w-[85%] md:max-w-[70%] glass-card rounded-2xl rounded-br-sm px-4 py-3 text-sm leading-relaxed text-text-primary">
                  {renderContent(msg.content)}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex items-start gap-3">
              <div
                className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                style={{ backgroundColor: `${currentArea.color}26` }}
              >
                {currentArea.icon}
              </div>
              <div className="flex gap-1.5 pt-2">
                <span
                  className="w-2 h-2 bg-white/30 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-2 h-2 bg-white/30 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-2 h-2 bg-white/30 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Suggestions ── */}
      <div className="shrink-0 px-3 sm:px-6 py-2 flex gap-2 overflow-x-auto">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => sendMessage(suggestion)}
            className="shrink-0 text-xs border border-border-subtle rounded-full px-3 py-1.5 text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* ── Input ── */}
      <div className="shrink-0 border-t border-border-subtle glass-card p-3 sm:p-4">
        <div className="flex gap-3 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder={placeholders[selectedArea]}
            className="flex-1 input-glass rounded-lg px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 transition-all"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim()}
            className="px-5 py-2.5 bg-brand text-white font-medium rounded-lg disabled:opacity-30 hover:bg-brand-light transition-colors shadow-sm"
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}
