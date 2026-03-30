import { AreaKey, AREAS } from "@/config/sectors/types";

export interface DiagnosticResult {
  sectorId: string;
  sectorName: string;
  date: string;
  scores: Record<AreaKey, AreaScore>;
  findings: Finding[];
  summary: string;
}

export interface AreaScore {
  score: number; // 1-10
  status: "necesita-atencion" | "estable" | "fuerte";
  trend: "up" | "down" | "stable";
  mainKPI: string;
}

export interface Finding {
  id: string;
  area: AreaKey;
  severity: "critico" | "precaucion" | "oportunidad";
  title: string;
  description: string;
  impact: string;
  actions: string[];
  benchmark: string;
}

function getStatus(score: number): AreaScore["status"] {
  if (score < 4) return "necesita-atencion";
  if (score <= 6) return "estable";
  return "fuerte";
}

function getStatusLabel(status: AreaScore["status"]): string {
  switch (status) {
    case "necesita-atencion":
      return "Necesita atención";
    case "estable":
      return "Estable";
    case "fuerte":
      return "Fuerte";
  }
}

export function generateMockDiagnostic(
  sectorId: string,
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  if (sectorId === "automotriz") {
    return generateAutomotrizDiagnostic(sectorName, answers);
  }
  if (sectorId === "construccion") {
    return generateConstruccionDiagnostic(sectorName, answers);
  }
  if (sectorId === "restaurantes") {
    return generateRestaurantesDiagnostic(sectorName, answers);
  }
  if (sectorId === "distribuidores") {
    return generateDistribuidoresDiagnostic(sectorName, answers);
  }
  if (sectorId === "clinicas") {
    return generateClinicasDiagnostic(sectorName, answers);
  }
  if (sectorId === "retail") {
    return generateRetailDiagnostic(sectorName, answers);
  }
  if (sectorId === "servicios") {
    return generateServiciosDiagnostic(sectorName, answers);
  }
  if (sectorId === "inmobiliarias") {
    return generateInmobiliariasDiagnostic(sectorName, answers);
  }
  if (sectorId === "escuelas") {
    return generateEscuelasDiagnostic(sectorName, answers);
  }
  if (sectorId === "agencias-marketing") {
    return generateAgenciasMarketingDiagnostic(sectorName, answers);
  }
  if (sectorId === "despachos-contables") {
    return generateDespachosContablesDiagnostic(sectorName, answers);
  }
  if (sectorId === "logistica") {
    return generateLogisticaDiagnostic(sectorName, answers);
  }
  return generateGenericDiagnostic(sectorId, sectorName, answers);
}

function generateAutomotrizDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ventaMensual = Number(answers.venta_mensual) || 5000000;
  const unidades = Number(answers.unidades_inventario) || 85;
  const asesores = Number(answers.asesores) || 6;
  const cotizaciones = Number(answers.cotizaciones_mes) || 120;
  const tasaCierre = Number(answers.tasa_cierre) || 15;
  const diasInventario = Number(answers.dias_inventario) || 45;
  const nomina = Number(answers.nomina_mensual) || 350000;
  const marketing = Number(answers.inversion_marketing) || 80000;
  const gastosFijos = Number(answers.gastos_fijos) || 200000;

  const nominaRatio = (nomina / ventaMensual) * 100;
  const ventaPorAsesor = ventaMensual / asesores;
  const costoLead = cotizaciones > 0 ? marketing / cotizaciones : 0;
  const capitalParado = unidades * 350000;
  const costoMensualInventario = capitalParado * 0.02;

  const finanzasScore =
    gastosFijos / ventaMensual < 0.1
      ? 7
      : gastosFijos / ventaMensual < 0.15
        ? 5
        : 3;
  const ventasScore =
    tasaCierre > 20 ? 8 : tasaCierre > 12 ? 6 : tasaCierre > 8 ? 4 : 3;
  const operacionesScore =
    diasInventario < 45 ? 8 : diasInventario < 60 ? 6 : diasInventario < 90 ? 4 : 2;
  const clientesScore = Number(answers.clientes_flotilla) > 5 ? 7 : 5;
  const rrhhScore = nominaRatio < 8 ? 8 : nominaRatio < 12 ? 6 : nominaRatio < 18 ? 4 : 2;
  const marketingScore =
    costoLead < 500 ? 8 : costoLead < 800 ? 6 : costoLead < 1200 ? 4 : 2;

  const findings: Finding[] = [];

  if (diasInventario > 60) {
    findings.push({
      id: "inv-estancado",
      area: "operaciones",
      severity: "critico",
      title: `Tienes $${(capitalParado / 1000000).toFixed(1)}M de capital parado en inventario`,
      description: `Con ${unidades} unidades y un promedio de ${diasInventario} días en piso, estás muy por encima del benchmark de 60 días. Cada día extra es dinero que no se mueve.`,
      impact: `Esto te cuesta ~$${(costoMensualInventario / 1000).toFixed(0)}K/mes en plan de piso y depreciación`,
      actions: [
        "Identifica las 10 unidades con más de 90 días y crea una campaña de remate con descuento escalonado",
        "Implementa un semáforo de inventario: verde (<45 días), amarillo (45-75 días), rojo (>75 días)",
        "Revisa tu mix de compra — tal vez estás comprando modelos que no se mueven en tu zona",
      ],
      benchmark:
        "El promedio de agencias similares es máximo 60 días de inventario",
    });
  }

  if (tasaCierre < 12) {
    findings.push({
      id: "cierre-bajo",
      area: "ventas",
      severity: "critico",
      title: `Tu tasa de cierre del ${tasaCierre}% está dejando dinero en la mesa`,
      description: `De ${cotizaciones} cotizaciones al mes, solo cierras ${Math.round(cotizaciones * tasaCierre / 100)}. Si subieras al benchmark del 15%, cerrarías ${Math.round(cotizaciones * 0.15)} — eso son ${Math.round(cotizaciones * 0.15) - Math.round(cotizaciones * tasaCierre / 100)} unidades más al mes.`,
      impact: `Cada punto porcentual de mejora = ~${Math.round(cotizaciones * 0.01)} unidades más = ~$${((cotizaciones * 0.01 * ventaMensual) / cotizaciones / 1000).toFixed(0)}K más en venta`,
      actions: [
        "Implementa un proceso de seguimiento obligatorio: contacto en 24hrs, seguimiento a los 3 días, cierre a los 7 días",
        "Capacita a tus asesores en manejo de objeciones — la mayoría de las cotizaciones se pierden por falta de seguimiento, no por precio",
        "Usa scripts de seguimiento diferenciados por etapa (los puedes encontrar en Herramientas)",
      ],
      benchmark: "El benchmark del sector es 12-25% de tasa de cierre",
    });
  }

  if (nominaRatio > 12) {
    findings.push({
      id: "nomina-alta",
      area: "rrhh",
      severity: "precaucion",
      title: `Tu nómina consume el ${nominaRatio.toFixed(1)}% de tus ingresos`,
      description: `Pagas $${(nomina / 1000).toFixed(0)}K de nómina sobre $${(ventaMensual / 1000000).toFixed(1)}M de venta. El rango saludable para una agencia de tu tamaño es 5-12%.`,
      impact: `Reducir al 10% liberaría ~$${((nomina - ventaMensual * 0.1) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Revisa si tu estructura administrativa no está sobredimensionada vs tu volumen de venta",
        "Evalúa un esquema de compensación variable (base + comisión) para asesores — alinea incentivos con resultados",
        "Compara productividad por empleado vs el benchmark del sector",
      ],
      benchmark: "El rango saludable de nómina/ingreso en automotriz es 5-12%",
    });
  }

  if (costoLead > 800) {
    findings.push({
      id: "marketing-caro",
      area: "marketing",
      severity: "precaucion",
      title: `Tu costo por lead de $${costoLead.toFixed(0)} está por encima del benchmark`,
      description: `Inviertes $${(marketing / 1000).toFixed(0)}K/mes en marketing y generas ${cotizaciones} cotizaciones. El benchmark es $200-$800 por lead.`,
      impact: `Si bajaras a $500 por lead, podrías generar ${Math.round(marketing / 500)} cotizaciones con el mismo presupuesto`,
      actions: [
        "Analiza el ROI por canal — probablemente 1-2 canales generan el 80% de tus leads, enfócate ahí",
        "Implementa seguimiento de fuente en cada cotización para saber qué canal genera leads que cierran",
        "Considera reducir gasto en canales de bajo rendimiento y redirigir a los que sí convierten",
      ],
      benchmark:
        "El costo por lead benchmark en agencias automotrices es $200-$800",
    });
  }

  findings.push({
    id: "venta-asesor-opp",
    area: "ventas",
    severity: "oportunidad",
    title: `Cada asesor vende $${(ventaPorAsesor / 1000).toFixed(0)}K al mes`,
    description: `Con ${asesores} asesores vendiendo $${(ventaMensual / 1000000).toFixed(1)}M, tu venta por asesor es de $${(ventaPorAsesor / 1000).toFixed(0)}K. Hay espacio para optimizar.`,
    impact: `Si cada asesor subiera un 20%, tus ventas crecerían $${((ventaMensual * 0.2) / 1000000).toFixed(1)}M al mes`,
    actions: [
      "Implementa un ranking semanal de asesores visible para todo el equipo",
      "Asigna los leads de mayor valor a tus mejores cerradores",
      "Crea un programa de mentoría donde los top asesores capaciten a los demás",
    ],
    benchmark: "El benchmark de venta por asesor en agencias top es $800K-$1.2M al mes",
  });

  if (Number(answers.clientes_flotilla) < 3) {
    findings.push({
      id: "flotilla-baja",
      area: "clientes",
      severity: "oportunidad",
      title: "Oportunidad en clientes de flotilla y recurrentes",
      description: `Solo tienes ${answers.clientes_flotilla || 0} clientes de flotilla. Este segmento tiene menor costo de adquisición y mayor ticket promedio.`,
      impact: "Un solo cliente de flotilla puede representar 5-20 unidades al año con margen garantizado",
      actions: [
        "Crea un programa de atención especial para flotillas con precio preferencial",
        "Busca empresas locales con +10 vehículos y ofrece programa de renovación",
        "Asigna un asesor dedicado a cuentas corporativas",
      ],
      benchmark:
        "Las agencias top tienen 10+ clientes de flotilla activos",
    });
  }

  return {
    sectorId: "automotriz",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    scores: {
      finanzas: {
        score: finanzasScore,
        status: getStatus(finanzasScore),
        trend: "stable",
        mainKPI: `Gastos fijos: ${((gastosFijos / ventaMensual) * 100).toFixed(1)}% del ingreso`,
      },
      ventas: {
        score: ventasScore,
        status: getStatus(ventasScore),
        trend: tasaCierre > 15 ? "up" : "down",
        mainKPI: `Tasa de cierre: ${tasaCierre}%`,
      },
      operaciones: {
        score: operacionesScore,
        status: getStatus(operacionesScore),
        trend: diasInventario < 60 ? "up" : "down",
        mainKPI: `${diasInventario} días promedio en piso`,
      },
      clientes: {
        score: clientesScore,
        status: getStatus(clientesScore),
        trend: "stable",
        mainKPI: `${answers.clientes_flotilla || 0} clientes recurrentes`,
      },
      rrhh: {
        score: rrhhScore,
        status: getStatus(rrhhScore),
        trend: nominaRatio < 12 ? "up" : "down",
        mainKPI: `Nómina: ${nominaRatio.toFixed(1)}% del ingreso`,
      },
      marketing: {
        score: marketingScore,
        status: getStatus(marketingScore),
        trend: costoLead < 800 ? "up" : "down",
        mainKPI: `$${costoLead.toFixed(0)} por lead`,
      },
    },
    findings,
    summary: `Tu agencia automotriz factura $${(ventaMensual / 1000000).toFixed(1)}M/mes con ${asesores} asesores y ${unidades} unidades en inventario. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu negocio está en buena forma, pero hay oportunidades de mejora."}`,
  };
}

function generateConstruccionDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const facturacion = Number(answers.facturacion_mensual) || 8000000;
  const proyectos = Number(answers.proyectos_activos) || 3;
  const empleados = Number(answers.empleados_directos) || 25;
  const subs = Number(answers.subcontratistas) || 8;
  const materiales = Number(answers.gasto_materiales) || 3000000;
  const desviacion = Number(answers.desviacion_presupuestal) || 12;
  const diasCobro = Number(answers.dias_cobro) || 30;
  const nomina = Number(answers.nomina_mensual) || 500000;

  const nominaSubsRatio = ((nomina + subs * 50000) / facturacion) * 100;
  const materialesRatio = (materiales / facturacion) * 100;

  const finanzasScore = desviacion < 5 ? 8 : desviacion < 10 ? 6 : desviacion < 20 ? 4 : 2;
  const ventasScore = facturacion / proyectos > 2000000 ? 7 : 5;
  const operacionesScore = desviacion < 10 && subs < 12 ? 7 : desviacion < 15 ? 5 : 3;
  const clientesScore = diasCobro < 30 ? 8 : diasCobro < 45 ? 6 : 4;
  const rrhhScore = nominaSubsRatio < 30 ? 7 : nominaSubsRatio < 40 ? 5 : 3;
  const marketingScore = 5;

  const findings: Finding[] = [];

  if (desviacion > 10) {
    findings.push({
      id: "desviacion-critica",
      area: "finanzas",
      severity: "critico",
      title: `Tu desviación presupuestal del ${desviacion}% te está comiendo el margen`,
      description: `Con una facturación de $${(facturacion / 1000000).toFixed(1)}M/mes y una desviación del ${desviacion}%, estás dejando de ganar ~$${((facturacion * desviacion) / 100 / 1000000).toFixed(1)}M.`,
      impact: `Cada punto de desviación = ~$${(facturacion / 100 / 1000).toFixed(0)}K menos de utilidad`,
      actions: [
        "Implementa cortes semanales de presupuesto vs real por partida",
        "Crea un proceso de autorización para extras y cambios de orden antes de ejecutarlos",
        "Negocia precios fijos con proveedores clave para las partidas de mayor variabilidad",
      ],
      benchmark: "El benchmark de desviación en constructoras bien administradas es <10%",
    });
  }

  if (diasCobro > 30) {
    findings.push({
      id: "cobro-lento",
      area: "finanzas",
      severity: diasCobro > 45 ? "critico" : "precaucion",
      title: `Tardas ${diasCobro} días en cobrar — estás financiando la obra`,
      description: `Con ${proyectos} proyectos activos y ${diasCobro} días de cobro, tienes ~$${((facturacion / 30) * diasCobro / 1000000).toFixed(1)}M en cuentas por cobrar.`,
      impact: `Si cobras en 20 días, liberas ~$${(((facturacion / 30) * (diasCobro - 20)) / 1000000).toFixed(1)}M de flujo`,
      actions: [
        "Presenta estimaciones los primeros 3 días del mes y da seguimiento semanal al cobro",
        "Negocia anticipos del 30-40% al inicio de cada fase",
        "Incluye cláusula de intereses moratorios en tus contratos",
      ],
      benchmark: "El benchmark de cobro en el sector es 15-30 días",
    });
  }

  findings.push({
    id: "materiales-control",
    area: "operaciones",
    severity: materialesRatio > 45 ? "precaucion" : "oportunidad",
    title: `Materiales representan el ${materialesRatio.toFixed(0)}% de tu facturación`,
    description: `Gastas $${(materiales / 1000000).toFixed(1)}M/mes en materiales. Con mejor negociación y control de merma, puedes reducir este costo.`,
    impact: `Un ahorro del 5% en materiales = $${(materiales * 0.05 / 1000).toFixed(0)}K/mes adicionales`,
    actions: [
      "Consolida compras de materiales de todos tus proyectos para negociar volumen",
      "Implementa control de merma con reportes semanales por proyecto",
      "Busca proveedores alternativos para las 3 partidas de mayor costo",
    ],
    benchmark: "El ratio materiales/facturación saludable es 35-45%",
  });

  if (subs > 8) {
    findings.push({
      id: "control-subs",
      area: "operaciones",
      severity: "precaucion",
      title: `Manejas ${subs} subcontratistas — el control es clave`,
      description: `Con ${subs} subcontratistas, necesitas un sistema robusto de control de avance, calidad y pagos.`,
      impact: "Sin control, los subcontratistas pueden desviar tu presupuesto hasta un 20%",
      actions: [
        "Implementa reportes semanales de avance por subcontratista",
        "Retén el 5-10% de cada estimación como fondo de garantía",
        "Crea un scorecard de subcontratistas y prioriza a los que cumplen",
      ],
      benchmark: "Las constructoras eficientes tienen máximo 8-10 subs por proyecto",
    });
  }

  findings.push({
    id: "flujo-proyecto",
    area: "finanzas",
    severity: "oportunidad",
    title: `Facturación por proyecto: $${((facturacion / proyectos) / 1000000).toFixed(1)}M/mes`,
    description: `Con ${proyectos} proyectos activos facturando $${(facturacion / 1000000).toFixed(1)}M en total, cada proyecto genera ~$${((facturacion / proyectos) / 1000000).toFixed(1)}M/mes.`,
    impact: "Conocer el flujo por proyecto te permite priorizar recursos donde más rentan",
    actions: [
      "Implementa contabilidad por proyecto para conocer la rentabilidad real de cada obra",
      "Prioriza recursos (equipo, supervisión) en los proyectos de mayor margen",
      "Evalúa si conviene tomar proyectos más grandes o más pequeños según tu estructura",
    ],
    benchmark: "Las constructoras rentables mantienen un flujo mínimo de $2M/mes por proyecto activo",
  });

  return {
    sectorId: "construccion",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: desviacion < 10 ? "up" : "down", mainKPI: `Desviación: ${desviacion}%` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: "stable", mainKPI: `$${(facturacion / 1000000).toFixed(1)}M/mes facturación` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: "stable", mainKPI: `${proyectos} proyectos activos` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: diasCobro < 30 ? "up" : "down", mainKPI: `${diasCobro} días de cobro` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: "stable", mainKPI: `Nómina+subs: ${nominaSubsRatio.toFixed(1)}%` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: "stable", mainKPI: "Sin datos suficientes" },
    },
    findings,
    summary: `Tu constructora factura $${(facturacion / 1000000).toFixed(1)}M/mes con ${proyectos} proyectos activos y ${empleados} empleados directos. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Hay ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu operación es estable, pero hay áreas de oportunidad claras."}`,
  };
}

// ─── RESTAURANTES ───────────────────────────────────────────────────────────────

function generateRestaurantesDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ventaMensual = Number(answers.venta_mensual) || 600000;
  const foodCostPct = Number(answers.food_cost) || 35;
  const ventaDiaria = Number(answers.venta_diaria) || ventaMensual / 30;
  const renta = Number(answers.renta_mensual) || 60000;
  const nomina = Number(answers.nomina_mensual) || 180000;
  const ticketPromedio = Number(answers.ticket_promedio) || 250;
  const comensalesDia = Number(answers.comensales_dia) || 80;
  const capacidad = Number(answers.capacidad_local) || 60;
  const empleados = Number(answers.empleados) || 12;
  const marketing = Number(answers.inversion_marketing) || 15000;
  const gastosFijos = Number(answers.gastos_fijos) || 100000;

  const nominaRatio = (nomina / ventaMensual) * 100;
  const rentaVentaRatio = (renta / ventaMensual) * 100;
  const costosTotales = nomina + renta + gastosFijos + (ventaMensual * foodCostPct / 100);
  const breakEvenDiario = costosTotales / 30;
  const comensalesBreakEven = Math.ceil(breakEvenDiario / ticketPromedio);
  const ocupacion = comensalesDia / capacidad;
  const ventaPorEmpleado = ventaMensual / empleados;

  // Scores
  const finanzasScore = foodCostPct <= 30 ? 8 : foodCostPct <= 35 ? 6 : foodCostPct <= 40 ? 4 : 2;
  const ventasScore = ventaDiaria / renta > 1 ? 8 : ventaDiaria / renta > 0.5 ? 6 : ventaDiaria / renta > 0.3 ? 4 : 2;
  const operacionesScore = foodCostPct <= 32 && ocupacion > 0.7 ? 8 : foodCostPct <= 36 ? 6 : 4;
  const clientesScore = ticketPromedio > 300 ? 8 : ticketPromedio > 200 ? 6 : ticketPromedio > 120 ? 4 : 3;
  const rrhhScore = nominaRatio >= 25 && nominaRatio <= 35 ? 8 : nominaRatio < 25 ? 6 : nominaRatio <= 40 ? 5 : 3;
  const marketingScore = marketing / ventaMensual < 0.03 ? 5 : marketing / ventaMensual < 0.06 ? 7 : 4;

  const findings: Finding[] = [];

  // Food cost analysis
  if (foodCostPct > 32) {
    findings.push({
      id: "food-cost-alto",
      area: "finanzas",
      severity: foodCostPct > 38 ? "critico" : "precaucion",
      title: `Tu food cost del ${foodCostPct}% está comiendo tu margen`,
      description: `El rango ideal es 28-32%. Con ventas de $${(ventaMensual / 1000).toFixed(0)}K, estás gastando $${(ventaMensual * foodCostPct / 100 / 1000).toFixed(0)}K en insumos. Si bajaras a 30%, gastarías $${(ventaMensual * 0.30 / 1000).toFixed(0)}K.`,
      impact: `Cada punto de food cost = $${(ventaMensual * 0.01 / 1000).toFixed(0)}K/mes. Bajar al 30% te ahorraría $${(ventaMensual * (foodCostPct - 30) / 100 / 1000).toFixed(0)}K/mes`,
      actions: [
        "Implementa un inventario semanal y compara consumo teórico vs real para detectar merma",
        "Revisa las porciones con recetas estandarizadas — la merma invisible es el mayor enemigo",
        "Negocia con al menos 3 proveedores para las 5 categorías de mayor gasto",
      ],
      benchmark: "El benchmark de food cost en restaurantes rentables es 28-32%",
    });
  }

  // Renta vs venta
  if (rentaVentaRatio > 10) {
    findings.push({
      id: "renta-alta",
      area: "finanzas",
      severity: rentaVentaRatio > 15 ? "critico" : "precaucion",
      title: `La renta representa el ${rentaVentaRatio.toFixed(1)}% de tus ventas`,
      description: `Pagas $${(renta / 1000).toFixed(0)}K de renta sobre $${(ventaMensual / 1000).toFixed(0)}K de venta mensual. La regla general es que la venta diaria debe cubrir al menos la renta mensual entre 30.`,
      impact: `Tu venta diaria de $${(ventaDiaria / 1000).toFixed(0)}K ${ventaDiaria > renta / 30 ? "sí cubre" : "no cubre"} el costo diario de renta ($${(renta / 30 / 1000).toFixed(1)}K)`,
      actions: [
        "Evalúa estrategias para incrementar venta: horarios extendidos, delivery, eventos privados",
        "Negocia tu contrato de renta — considera un esquema de renta variable basado en ventas",
        "Analiza si la ubicación está generando suficiente tráfico para justificar el costo",
      ],
      benchmark: "La renta no debe exceder el 8-10% de las ventas en restaurantes",
    });
  }

  // Nomina analysis
  if (nominaRatio > 35) {
    findings.push({
      id: "nomina-restaurante",
      area: "rrhh",
      severity: nominaRatio > 42 ? "critico" : "precaucion",
      title: `Tu nómina del ${nominaRatio.toFixed(1)}% está por encima del rango saludable`,
      description: `Con ${empleados} empleados y $${(nomina / 1000).toFixed(0)}K de nómina sobre $${(ventaMensual / 1000).toFixed(0)}K de venta, cada empleado genera $${(ventaPorEmpleado / 1000).toFixed(0)}K/mes.`,
      impact: `Reducir al 30% liberaría $${((nomina - ventaMensual * 0.30) / 1000).toFixed(0)}K/mes para reinvertir`,
      actions: [
        "Revisa si tienes personal inactivo en horas valle — ajusta turnos a la demanda real",
        "Implementa polivalencia: meseros que apoyen en cocina y viceversa según la hora",
        "Evalúa si parte del equipo puede ser de medio tiempo en lugar de tiempo completo",
      ],
      benchmark: "El rango saludable de nómina en restaurantes es 25-35% del ingreso",
    });
  }

  // Breakeven analysis
  findings.push({
    id: "breakeven-comensales",
    area: "ventas",
    severity: comensalesBreakEven > comensalesDia ? "critico" : "oportunidad",
    title: `Necesitas ${comensalesBreakEven} comensales/día para punto de equilibrio`,
    description: `Con un ticket promedio de $${ticketPromedio} y costos diarios de $${(breakEvenDiario / 1000).toFixed(0)}K, necesitas ${comensalesBreakEven} comensales/día. Actualmente recibes ${comensalesDia}.`,
    impact: comensalesDia >= comensalesBreakEven
      ? `Tienes un margen de ${comensalesDia - comensalesBreakEven} comensales sobre tu punto de equilibrio`
      : `Te faltan ${comensalesBreakEven - comensalesDia} comensales/día para alcanzar tu punto de equilibrio`,
    actions: [
      "Enfócate en subir ticket promedio con técnicas de upselling (bebidas, postres, extras)",
      "Crea combos o menús de temporada que incrementen el gasto por visita",
      "Implementa un programa de lealtad para incrementar frecuencia de visita",
    ],
    benchmark: "Los restaurantes rentables operan 20-30% por encima de su punto de equilibrio",
  });

  // Ocupacion
  if (ocupacion < 0.6) {
    findings.push({
      id: "ocupacion-baja",
      area: "operaciones",
      severity: "precaucion",
      title: `Tu ocupación promedio es del ${(ocupacion * 100).toFixed(0)}% — hay capacidad ociosa`,
      description: `Con ${comensalesDia} comensales/día y capacidad para ${capacidad}, tienes ${capacidad - comensalesDia} lugares vacíos en promedio.`,
      impact: `Llenar al 80% significaría ${Math.round(capacidad * 0.8) - comensalesDia} comensales más/día = $${((Math.round(capacidad * 0.8) - comensalesDia) * ticketPromedio * 30 / 1000).toFixed(0)}K más/mes`,
      actions: [
        "Identifica las horas y días de menor ocupación y crea promociones específicas para esos momentos",
        "Activa delivery y para-llevar para monetizar la capacidad de cocina en horas bajas",
        "Considera eventos privados o corporativos entre semana para llenar horas muertas",
      ],
      benchmark: "El benchmark de ocupación promedio en restaurantes exitosos es 70-85%",
    });
  }

  // Ticket promedio
  findings.push({
    id: "ticket-opp",
    area: "clientes",
    severity: "oportunidad",
    title: `Tu ticket promedio de $${ticketPromedio} tiene espacio de crecimiento`,
    description: `Si cada comensal gastara $${Math.round(ticketPromedio * 1.15)} (15% más), tus ventas subirían $${((comensalesDia * ticketPromedio * 0.15 * 30) / 1000).toFixed(0)}K/mes sin un solo comensal más.`,
    impact: `Un incremento de 15% en ticket promedio = $${((ventaMensual * 0.15) / 1000).toFixed(0)}K/mes adicionales`,
    actions: [
      "Capacita meseros en sugerencia activa: entrada, bebida, postre en cada mesa",
      "Diseña el menú con ingeniería de menú — destaca platillos de alto margen",
      "Implementa maridajes y paquetes que incentiven mayor gasto por visita",
    ],
    benchmark: "Los restaurantes con buena ingeniería de menú logran incrementos de 15-25% en ticket",
  });

  return {
    sectorId: "restaurantes",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: foodCostPct <= 32 ? "up" : "down", mainKPI: `Food cost: ${foodCostPct}%` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: comensalesDia > comensalesBreakEven ? "up" : "down", mainKPI: `$${(ventaDiaria / 1000).toFixed(0)}K venta diaria` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: ocupacion > 0.7 ? "up" : "down", mainKPI: `${(ocupacion * 100).toFixed(0)}% ocupación` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: ticketPromedio > 200 ? "up" : "stable", mainKPI: `$${ticketPromedio} ticket promedio` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaRatio <= 35 ? "up" : "down", mainKPI: `Nómina: ${nominaRatio.toFixed(1)}% del ingreso` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: "stable", mainKPI: `$${(marketing / 1000).toFixed(0)}K inversión mensual` },
    },
    findings,
    summary: `Tu restaurante factura $${(ventaMensual / 1000).toFixed(0)}K/mes con un food cost del ${foodCostPct}% y ${comensalesDia} comensales/día. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu restaurante está estable, pero hay oportunidades claras de mejora."}`,
  };
}

// ─── DISTRIBUIDORES ─────────────────────────────────────────────────────────────

function generateDistribuidoresDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ventaMensual = Number(answers.venta_mensual) || 5000000;
  const diasCartera = Number(answers.dias_cartera) || 45;
  const rotacionInventario = Number(answers.rotacion_inventario) || 6;
  const margenBruto = Number(answers.margen_bruto) || 18;
  const vendedores = Number(answers.vendedores) || 8;
  const carteraVencida = Number(answers.cartera_vencida) || 12;
  const costoLogistico = Number(answers.costo_logistico) || 500000;
  const nomina = Number(answers.nomina_mensual) || 400000;
  const clientes = Number(answers.clientes_activos) || 120;
  const marketing = Number(answers.inversion_marketing) || 50000;

  const nominaRatio = (nomina / ventaMensual) * 100;
  const costoLogisticoRatio = (costoLogistico / ventaMensual) * 100;
  const ventaPorVendedor = ventaMensual / vendedores;
  const utilidadBruta = ventaMensual * margenBruto / 100;
  const carteraTotal = (ventaMensual / 30) * diasCartera;
  const montoVencido = carteraTotal * carteraVencida / 100;

  const finanzasScore = diasCartera <= 30 ? 8 : diasCartera <= 45 ? 6 : diasCartera <= 60 ? 4 : 2;
  const ventasScore = margenBruto >= 20 ? 8 : margenBruto >= 15 ? 6 : margenBruto >= 10 ? 4 : 2;
  const operacionesScore = rotacionInventario >= 10 ? 8 : rotacionInventario >= 6 ? 6 : rotacionInventario >= 3 ? 4 : 2;
  const clientesScore = carteraVencida < 5 ? 8 : carteraVencida < 10 ? 6 : carteraVencida < 20 ? 4 : 2;
  const rrhhScore = nominaRatio < 10 ? 8 : nominaRatio < 15 ? 6 : nominaRatio < 20 ? 4 : 3;
  const marketingScore = costoLogisticoRatio <= 8 ? 8 : costoLogisticoRatio <= 12 ? 6 : costoLogisticoRatio <= 15 ? 4 : 2;

  const findings: Finding[] = [];

  // Dias cartera
  if (diasCartera > 45) {
    findings.push({
      id: "cartera-lenta",
      area: "finanzas",
      severity: diasCartera > 60 ? "critico" : "precaucion",
      title: `Tus ${diasCartera} días de cartera tienen $${(carteraTotal / 1000000).toFixed(1)}M parados`,
      description: `Con ventas de $${(ventaMensual / 1000000).toFixed(1)}M/mes y ${diasCartera} días de cobro, tienes $${(carteraTotal / 1000000).toFixed(1)}M en cuentas por cobrar. El rango saludable es 30-45 días.`,
      impact: `Reducir a 35 días liberaría $${(((diasCartera - 35) * ventaMensual / 30) / 1000000).toFixed(1)}M de flujo inmediato`,
      actions: [
        "Implementa descuento por pronto pago (2% si paga en 15 días) para acelerar cobros",
        "Clasifica clientes por días de pago y ajusta límites de crédito según su historial",
        "Contrata o asigna a alguien dedicado exclusivamente a cobranza — el ROI es inmediato",
      ],
      benchmark: "El benchmark de días de cartera en distribución es 30-45 días",
    });
  }

  // Cartera vencida
  if (carteraVencida > 10) {
    findings.push({
      id: "cartera-vencida",
      area: "clientes",
      severity: carteraVencida > 18 ? "critico" : "precaucion",
      title: `El ${carteraVencida}% de tu cartera está vencida: $${(montoVencido / 1000000).toFixed(1)}M en riesgo`,
      description: `De tu cartera de $${(carteraTotal / 1000000).toFixed(1)}M, tienes $${(montoVencido / 1000000).toFixed(1)}M vencidos. Cada mes que pasa, la probabilidad de cobro cae 10%.`,
      impact: `Si recuperas el 70% de la cartera vencida, liberas $${(montoVencido * 0.7 / 1000000).toFixed(1)}M`,
      actions: [
        "Prioriza cobro de las cuentas más grandes vencidas — el 80/20 aplica también aquí",
        "Ofrece planes de pago a clientes con deuda grande antes de enviar a cobranza",
        "Implementa alertas automáticas al vendedor cuando su cliente se acerca al vencimiento",
      ],
      benchmark: "El benchmark de cartera vencida en distribuidoras sanas es <10%",
    });
  }

  // Margen bruto
  if (margenBruto < 15) {
    findings.push({
      id: "margen-bajo",
      area: "ventas",
      severity: "critico",
      title: `Tu margen bruto del ${margenBruto}% no deja espacio para operar`,
      description: `Generas $${(utilidadBruta / 1000).toFixed(0)}K de utilidad bruta sobre $${(ventaMensual / 1000000).toFixed(1)}M en ventas. Después de nómina ($${(nomina / 1000).toFixed(0)}K), logística ($${(costoLogistico / 1000).toFixed(0)}K) y gastos, queda muy poco.`,
      impact: `Cada punto de margen adicional = $${(ventaMensual * 0.01 / 1000).toFixed(0)}K/mes más de utilidad`,
      actions: [
        "Analiza la rentabilidad por línea de producto — elimina o renegocia las de menor margen",
        "Implementa precios diferenciados por volumen y tipo de cliente",
        "Negocia mejores condiciones con proveedores usando tu volumen como palanca",
      ],
      benchmark: "El benchmark de margen bruto en distribución es 15-25%",
    });
  }

  // Costo logistico
  if (costoLogisticoRatio > 12) {
    findings.push({
      id: "logistica-cara",
      area: "operaciones",
      severity: costoLogisticoRatio > 18 ? "critico" : "precaucion",
      title: `Tu costo logístico del ${costoLogisticoRatio.toFixed(1)}% está por encima del benchmark`,
      description: `Gastas $${(costoLogistico / 1000).toFixed(0)}K/mes en logística sobre $${(ventaMensual / 1000000).toFixed(1)}M de venta. El rango saludable es 8-15%.`,
      impact: `Bajar al 10% ahorraría $${((costoLogistico - ventaMensual * 0.10) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Optimiza rutas de entrega — consolida pedidos por zona geográfica",
        "Establece pedidos mínimos por entrega para evitar viajes de bajo volumen",
        "Evalúa si conviene tercerizar parte de la logística vs mantener flota propia",
      ],
      benchmark: "El benchmark de costo logístico en distribución es 8-15% de ventas",
    });
  }

  // Venta por vendedor
  findings.push({
    id: "venta-vendedor",
    area: "ventas",
    severity: ventaPorVendedor < 500000 ? "precaucion" : "oportunidad",
    title: `Cada vendedor genera $${(ventaPorVendedor / 1000).toFixed(0)}K/mes`,
    description: `Con ${vendedores} vendedores y $${(ventaMensual / 1000000).toFixed(1)}M de venta total, el promedio es $${(ventaPorVendedor / 1000).toFixed(0)}K por vendedor. ${clientes} clientes activos = ${Math.round(clientes / vendedores)} clientes por vendedor.`,
    impact: `Un incremento del 15% por vendedor = $${(ventaMensual * 0.15 / 1000000).toFixed(1)}M más/mes`,
    actions: [
      "Implementa un CRM para dar seguimiento a oportunidades y evitar que se caigan",
      "Crea un plan de compensación variable agresivo que premie el crecimiento de cartera",
      "Segmenta clientes y asigna a vendedores especializados por tipo de cuenta",
    ],
    benchmark: "Los vendedores top en distribución generan $700K-$1.2M/mes cada uno",
  });

  // Rotacion inventario
  if (rotacionInventario < 6) {
    findings.push({
      id: "rotacion-baja",
      area: "operaciones",
      severity: "precaucion",
      title: `Tu inventario rota ${rotacionInventario} veces al año — hay capital dormido`,
      description: `Una rotación de ${rotacionInventario} veces/año significa que tienes ~${Math.round(365 / rotacionInventario)} días de inventario. En distribución, cada día de inventario extra es dinero que no trabaja.`,
      impact: `Subir la rotación a 8 veces/año reduciría tu inversión en inventario ~${Math.round((1 - rotacionInventario / 8) * 100)}%`,
      actions: [
        "Identifica los SKU con más de 90 días sin movimiento y liquídalos con descuento",
        "Implementa un sistema de máximos y mínimos basado en demanda real de los últimos 3 meses",
        "Negocia entregas más frecuentes con proveedores para reducir inventario en bodega",
      ],
      benchmark: "El benchmark de rotación en distribución es 6-12 veces/año",
    });
  }

  return {
    sectorId: "distribuidores",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: diasCartera <= 45 ? "up" : "down", mainKPI: `${diasCartera} días de cartera` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: margenBruto >= 18 ? "up" : "down", mainKPI: `Margen bruto: ${margenBruto}%` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: rotacionInventario >= 6 ? "up" : "down", mainKPI: `Rotación: ${rotacionInventario}x/año` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: carteraVencida < 10 ? "up" : "down", mainKPI: `${carteraVencida}% cartera vencida` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaRatio < 15 ? "up" : "down", mainKPI: `Nómina: ${nominaRatio.toFixed(1)}% del ingreso` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: costoLogisticoRatio <= 12 ? "up" : "down", mainKPI: `Logística: ${costoLogisticoRatio.toFixed(1)}% de ventas` },
    },
    findings,
    summary: `Tu distribuidora factura $${(ventaMensual / 1000000).toFixed(1)}M/mes con ${vendedores} vendedores y ${clientes} clientes activos. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu distribuidora está operando de forma estable, con oportunidades de optimización."}`,
  };
}

// ─── CLINICAS ───────────────────────────────────────────────────────────────────

function generateClinicasDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ingresoMensual = Number(answers.ingreso_mensual) || 800000;
  const consultas = Number(answers.consultas_mes) || 400;
  const doctores = Number(answers.doctores) || 4;
  const capacidadConsultas = Number(answers.capacidad_consultas) || 600;
  const costoAdquisicion = Number(answers.costo_adquisicion) || 800;
  const nomina = Number(answers.nomina_mensual) || 350000;
  const retornoPacientes = Number(answers.retorno_pacientes) || 40;
  const marketing = Number(answers.inversion_marketing) || 40000;
  const gastosFijos = Number(answers.gastos_fijos) || 150000;
  const empleados = Number(answers.empleados) || 10;

  const ingresoPorConsulta = consultas > 0 ? ingresoMensual / consultas : 0;
  const ocupacion = consultas / capacidadConsultas;
  const nominaRatio = (nomina / ingresoMensual) * 100;
  const ingresoPorDoctor = ingresoMensual / doctores;
  const costoPorPaciente = marketing > 0 && consultas > 0 ? marketing / (consultas * (1 - retornoPacientes / 100)) : costoAdquisicion;
  const consultasPorDoctor = consultas / doctores;
  const pacientesNuevos = Math.round(consultas * (1 - retornoPacientes / 100));

  const finanzasScore = (gastosFijos + nomina) / ingresoMensual < 0.6 ? 8 : (gastosFijos + nomina) / ingresoMensual < 0.75 ? 6 : 4;
  const ventasScore = ingresoPorConsulta > 2500 ? 8 : ingresoPorConsulta > 1500 ? 6 : ingresoPorConsulta > 800 ? 4 : 3;
  const operacionesScore = ocupacion > 0.8 ? 8 : ocupacion > 0.6 ? 6 : ocupacion > 0.4 ? 4 : 2;
  const clientesScore = retornoPacientes > 60 ? 8 : retornoPacientes > 40 ? 6 : retornoPacientes > 25 ? 4 : 2;
  const rrhhScore = nominaRatio >= 35 && nominaRatio <= 50 ? 7 : nominaRatio < 35 ? 8 : nominaRatio <= 55 ? 5 : 3;
  const marketingScore = costoPorPaciente < 500 ? 8 : costoPorPaciente < 1000 ? 6 : costoPorPaciente < 2000 ? 4 : 2;

  const findings: Finding[] = [];

  // Ocupacion
  if (ocupacion < 0.65) {
    findings.push({
      id: "ocupacion-clinica",
      area: "operaciones",
      severity: ocupacion < 0.45 ? "critico" : "precaucion",
      title: `Tu ocupación del ${(ocupacion * 100).toFixed(0)}% deja ${capacidadConsultas - consultas} consultas vacías al mes`,
      description: `Con ${doctores} doctores y capacidad para ${capacidadConsultas} consultas/mes, solo realizas ${consultas}. Cada consulta vacía es ingreso perdido.`,
      impact: `Llenar al 80% significaría ${Math.round(capacidadConsultas * 0.8) - consultas} consultas más = $${((Math.round(capacidadConsultas * 0.8) - consultas) * ingresoPorConsulta / 1000).toFixed(0)}K/mes adicionales`,
      actions: [
        "Implementa recordatorios automáticos para reducir inasistencias (15-25% se pierden así)",
        "Ofrece horarios extendidos o sábados para pacientes que trabajan en horario regular",
        "Crea paquetes de prevención que generen consultas recurrentes programadas",
      ],
      benchmark: "El benchmark de ocupación en clínicas rentables es 75-85%",
    });
  }

  // Nomina healthcare
  if (nominaRatio > 50) {
    findings.push({
      id: "nomina-clinica",
      area: "rrhh",
      severity: nominaRatio > 60 ? "critico" : "precaucion",
      title: `Tu nómina del ${nominaRatio.toFixed(1)}% excede el rango saludable para salud`,
      description: `Pagas $${(nomina / 1000).toFixed(0)}K de nómina sobre $${(ingresoMensual / 1000).toFixed(0)}K de ingreso con ${empleados} empleados. En salud, el rango saludable es 35-50%.`,
      impact: `Reducir al 45% liberaría $${((nomina - ingresoMensual * 0.45) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Analiza la productividad por doctor — ¿todos están a capacidad o hay recursos subutilizados?",
        "Revisa si el personal administrativo es proporcional al volumen de pacientes",
        "Considera modelos de compensación variable para doctores asociados",
      ],
      benchmark: "El rango saludable de nómina en clínicas es 35-50% del ingreso",
    });
  }

  // Retorno pacientes
  if (retornoPacientes < 40) {
    findings.push({
      id: "retencion-pacientes",
      area: "clientes",
      severity: retornoPacientes < 25 ? "critico" : "precaucion",
      title: `Solo el ${retornoPacientes}% de tus pacientes regresa — estás perdiendo relaciones`,
      description: `De ${consultas} consultas/mes, solo ${Math.round(consultas * retornoPacientes / 100)} son pacientes recurrentes. Adquirir un paciente nuevo te cuesta ~$${costoPorPaciente.toFixed(0)}, pero retener uno existente cuesta 5x menos.`,
      impact: `Subir retención al 50% ahorraría ~$${(pacientesNuevos * costoPorPaciente * 0.1 / 1000).toFixed(0)}K/mes en adquisición y subiría el ingreso por paciente`,
      actions: [
        "Implementa un programa de seguimiento post-consulta (llamada o mensaje a las 48hrs)",
        "Crea planes de tratamiento con citas de seguimiento agendadas desde la primera visita",
        "Envía recordatorios personalizados de chequeos preventivos según el perfil del paciente",
      ],
      benchmark: "Las clínicas exitosas tienen 50-70% de pacientes recurrentes",
    });
  }

  // Ingreso por doctor
  findings.push({
    id: "ingreso-doctor",
    area: "ventas",
    severity: ingresoPorDoctor < 150000 ? "precaucion" : "oportunidad",
    title: `Cada doctor genera $${(ingresoPorDoctor / 1000).toFixed(0)}K/mes (${Math.round(consultasPorDoctor)} consultas)`,
    description: `Con ${doctores} doctores facturando $${(ingresoMensual / 1000).toFixed(0)}K en total, el ingreso por doctor es $${(ingresoPorDoctor / 1000).toFixed(0)}K/mes con ${Math.round(consultasPorDoctor)} consultas cada uno.`,
    impact: `Si cada doctor atendiera 20% más consultas, el ingreso subiría $${(ingresoMensual * 0.2 / 1000).toFixed(0)}K/mes`,
    actions: [
      "Optimiza los tiempos entre consultas para maximizar el uso del consultorio",
      "Identifica servicios complementarios de alto margen que cada doctor puede ofrecer",
      "Reduce tiempos muertos con una agenda inteligente que llene cancelaciones automáticamente",
    ],
    benchmark: "El benchmark de ingreso por doctor en clínicas es $180K-$300K/mes",
  });

  // Costo adquisicion
  if (costoPorPaciente > 1000) {
    findings.push({
      id: "costo-paciente",
      area: "marketing",
      severity: costoPorPaciente > 1800 ? "critico" : "precaucion",
      title: `Te cuesta $${costoPorPaciente.toFixed(0)} adquirir cada paciente nuevo`,
      description: `Inviertes $${(marketing / 1000).toFixed(0)}K/mes en marketing y generas ~${pacientesNuevos} pacientes nuevos. A $${ingresoPorConsulta.toFixed(0)} por consulta, necesitas ${Math.ceil(costoPorPaciente / ingresoPorConsulta)} consultas para recuperar la inversión.`,
      impact: `Reducir a $600 por paciente ahorraría $${((costoPorPaciente - 600) * pacientesNuevos / 1000).toFixed(0)}K/mes`,
      actions: [
        "Mide qué canal trae pacientes que realmente agendan y se presentan — enfócate en esos",
        "Implementa un programa de referidos: los pacientes satisfechos son tu mejor fuente",
        "Optimiza tu presencia en Google y redes para captar pacientes que buscan activamente",
      ],
      benchmark: "El costo por paciente nuevo en clínicas eficientes es $400-$1,000",
    });
  }

  // General financial health
  findings.push({
    id: "salud-financiera",
    area: "finanzas",
    severity: "oportunidad",
    title: `Tu clínica genera $${ingresoPorConsulta.toFixed(0)} por consulta en promedio`,
    description: `Con $${(ingresoMensual / 1000).toFixed(0)}K de ingreso y ${consultas} consultas, cada consulta genera $${ingresoPorConsulta.toFixed(0)}. Después de costos fijos ($${(gastosFijos / 1000).toFixed(0)}K) y nómina ($${(nomina / 1000).toFixed(0)}K), tu margen operativo es del ${((ingresoMensual - gastosFijos - nomina) / ingresoMensual * 100).toFixed(0)}%.`,
    impact: `Un incremento del 10% en ingreso por consulta = $${(ingresoMensual * 0.1 / 1000).toFixed(0)}K/mes adicionales`,
    actions: [
      "Revisa tu lista de precios vs competencia — muchas clínicas subcobran por miedo a perder pacientes",
      "Ofrece servicios complementarios (laboratorio, imagen, tratamientos) que incrementen el ticket",
      "Crea paquetes de prevención y chequeos con precio premium por la conveniencia",
    ],
    benchmark: "Las clínicas rentables mantienen un margen operativo de 20-35%",
  });

  return {
    sectorId: "clinicas",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: "stable", mainKPI: `$${ingresoPorConsulta.toFixed(0)} por consulta` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: ingresoPorConsulta > 1500 ? "up" : "down", mainKPI: `$${(ingresoPorDoctor / 1000).toFixed(0)}K/doctor/mes` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: ocupacion > 0.65 ? "up" : "down", mainKPI: `${(ocupacion * 100).toFixed(0)}% ocupación` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: retornoPacientes > 40 ? "up" : "down", mainKPI: `${retornoPacientes}% retorno pacientes` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaRatio <= 50 ? "up" : "down", mainKPI: `Nómina: ${nominaRatio.toFixed(1)}% del ingreso` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: costoPorPaciente < 1000 ? "up" : "down", mainKPI: `$${costoPorPaciente.toFixed(0)} por paciente nuevo` },
    },
    findings,
    summary: `Tu clínica factura $${(ingresoMensual / 1000).toFixed(0)}K/mes con ${doctores} doctores y ${consultas} consultas mensuales. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu clínica está estable, pero hay áreas de mejora importantes."}`,
  };
}

// ─── RETAIL ─────────────────────────────────────────────────────────────────────

function generateRetailDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ventaMensual = Number(answers.venta_mensual) || 1200000;
  const tiendas = Number(answers.tiendas) || 2;
  const margenBruto = Number(answers.margen_bruto) || 45;
  const rotacionInventario = Number(answers.rotacion_inventario) || 4;
  const ticketPromedio = Number(answers.ticket_promedio) || 350;
  const nomina = Number(answers.nomina_mensual) || 180000;
  const empleados = Number(answers.empleados) || 10;
  const devoluciones = Number(answers.devoluciones) || 5;
  const marketing = Number(answers.inversion_marketing) || 30000;
  const transacciones = Number(answers.transacciones_mes) || 3400;
  const gastosFijos = Number(answers.gastos_fijos) || 200000;

  const ventaPorTienda = ventaMensual / tiendas;
  const nominaVentaRatio = (nomina / ventaMensual) * 100;
  const devolucionesRatio = devoluciones;
  const diasInventario = rotacionInventario > 0 ? Math.round(365 / rotacionInventario) : 999;
  const ventaPorEmpleado = ventaMensual / empleados;
  const utilidadBruta = ventaMensual * margenBruto / 100;
  const conversionImplicita = transacciones / (transacciones * 3); // approximate

  const finanzasScore = margenBruto >= 50 ? 8 : margenBruto >= 40 ? 6 : margenBruto >= 30 ? 4 : 2;
  const ventasScore = ventaPorTienda > 800000 ? 8 : ventaPorTienda > 500000 ? 6 : ventaPorTienda > 300000 ? 4 : 2;
  const operacionesScore = rotacionInventario >= 8 ? 8 : rotacionInventario >= 5 ? 6 : rotacionInventario >= 3 ? 4 : 2;
  const clientesScore = ticketPromedio > 500 ? 8 : ticketPromedio > 300 ? 6 : ticketPromedio > 150 ? 4 : 3;
  const rrhhScore = nominaVentaRatio >= 10 && nominaVentaRatio <= 18 ? 7 : nominaVentaRatio < 10 ? 8 : nominaVentaRatio <= 22 ? 5 : 3;
  const marketingScore = devolucionesRatio < 3 ? 8 : devolucionesRatio < 5 ? 6 : devolucionesRatio < 8 ? 4 : 2;

  const findings: Finding[] = [];

  // Margen bruto
  if (margenBruto < 40) {
    findings.push({
      id: "margen-retail",
      area: "finanzas",
      severity: margenBruto < 30 ? "critico" : "precaucion",
      title: `Tu margen bruto del ${margenBruto}% está por debajo del benchmark retail`,
      description: `Sobre ventas de $${(ventaMensual / 1000000).toFixed(1)}M, tu utilidad bruta es $${(utilidadBruta / 1000).toFixed(0)}K. En retail, el rango saludable es 40-60%.`,
      impact: `Cada punto de margen adicional = $${(ventaMensual * 0.01 / 1000).toFixed(0)}K/mes más. Llegar al 45% sumaría $${(ventaMensual * (0.45 - margenBruto / 100) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Revisa tu política de descuentos — las rebajas no estratégicas destruyen margen",
        "Identifica productos de alto margen y dales más visibilidad en tienda y en línea",
        "Negocia mejores costos con proveedores o busca marcas propias de mayor margen",
      ],
      benchmark: "El benchmark de margen bruto en retail es 40-60% dependiendo de la categoría",
    });
  }

  // Rotacion inventario
  if (rotacionInventario < 5) {
    findings.push({
      id: "rotacion-retail",
      area: "operaciones",
      severity: rotacionInventario < 3 ? "critico" : "precaucion",
      title: `Tu inventario rota ${rotacionInventario} veces/año — tienes ~${diasInventario} días de stock`,
      description: `Con una rotación de ${rotacionInventario}x/año, tu inventario se mueve cada ${diasInventario} días. En retail, el capital invertido en inventario lento es dinero dormido.`,
      impact: `Subir a 6 rotaciones/año reduciría tu inversión en inventario ~${Math.round((1 - rotacionInventario / 6) * 100)}% y liberaría capital`,
      actions: [
        "Haz un análisis ABC: el 20% de tus productos genera 80% de las ventas — enfócate ahí",
        "Liquida inventario con más de 90 días con descuentos agresivos antes de que pierda más valor",
        "Implementa reorden automático basado en velocidad de venta real, no en intuición",
      ],
      benchmark: "El benchmark de rotación en retail es 5-10 veces/año",
    });
  }

  // Nomina
  if (nominaVentaRatio > 18) {
    findings.push({
      id: "nomina-retail",
      area: "rrhh",
      severity: nominaVentaRatio > 24 ? "critico" : "precaucion",
      title: `Tu nómina del ${nominaVentaRatio.toFixed(1)}% está por encima del rango saludable`,
      description: `Con ${empleados} empleados y $${(nomina / 1000).toFixed(0)}K de nómina sobre $${(ventaMensual / 1000000).toFixed(1)}M de venta, cada empleado genera $${(ventaPorEmpleado / 1000).toFixed(0)}K/mes.`,
      impact: `Reducir al 15% liberaría $${((nomina - ventaMensual * 0.15) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Ajusta el número de empleados por turno según el flujo real de clientes por hora",
        "Implementa esquema variable: base reducida + comisión por ventas para motivar productividad",
        "Evalúa si la tecnología (punto de venta, self-checkout) puede reducir necesidad de personal",
      ],
      benchmark: "El rango saludable de nómina/venta en retail es 10-18%",
    });
  }

  // Devoluciones
  if (devolucionesRatio > 5) {
    findings.push({
      id: "devoluciones-retail",
      area: "clientes",
      severity: devolucionesRatio > 10 ? "critico" : "precaucion",
      title: `Tu tasa de devoluciones del ${devolucionesRatio}% está erosionando tu margen`,
      description: `Cada devolución no solo es una venta perdida, sino costo logístico, reproceso y producto que pierde valor. Sobre $${(ventaMensual / 1000000).toFixed(1)}M, las devoluciones representan ~$${(ventaMensual * devolucionesRatio / 100 / 1000).toFixed(0)}K.`,
      impact: `Reducir al 3% ahorraría ~$${(ventaMensual * (devolucionesRatio - 3) / 100 / 1000).toFixed(0)}K/mes en producto y costos asociados`,
      actions: [
        "Analiza las razones de devolución más frecuentes — talla, defecto, expectativa vs realidad",
        "Mejora las descripciones y fotos de producto si vendes en línea",
        "Capacita al personal de piso en asesoría para que el cliente compre lo correcto desde el inicio",
      ],
      benchmark: "El benchmark de devoluciones en retail es 2-5%",
    });
  }

  // Venta por tienda
  findings.push({
    id: "venta-tienda",
    area: "ventas",
    severity: ventaPorTienda < 400000 ? "precaucion" : "oportunidad",
    title: `Cada tienda genera $${(ventaPorTienda / 1000).toFixed(0)}K/mes`,
    description: `Con ${tiendas} tienda(s) facturando $${(ventaMensual / 1000000).toFixed(1)}M en total, el promedio por tienda es $${(ventaPorTienda / 1000).toFixed(0)}K/mes y ${Math.round(transacciones / tiendas)} transacciones por tienda.`,
    impact: `Un incremento del 15% por tienda = $${(ventaMensual * 0.15 / 1000).toFixed(0)}K más/mes en total`,
    actions: [
      "Compara el desempeño de cada tienda y replica las mejores prácticas de la más exitosa",
      "Optimiza el layout de tienda para maximizar ticket: productos complementarios juntos",
      "Implementa programas de lealtad para incrementar frecuencia de compra",
    ],
    benchmark: "Las tiendas retail rentables generan $600K-$1.2M/mes dependiendo del giro",
  });

  // Ticket promedio
  findings.push({
    id: "ticket-retail",
    area: "clientes",
    severity: "oportunidad",
    title: `Tu ticket promedio de $${ticketPromedio} tiene oportunidad de crecer`,
    description: `Con ${transacciones} transacciones/mes y ticket de $${ticketPromedio}, si subieras el ticket 20% a $${Math.round(ticketPromedio * 1.2)}, tus ventas crecerían $${(transacciones * ticketPromedio * 0.2 / 1000).toFixed(0)}K/mes.`,
    impact: `Cada $50 de incremento en ticket = $${(transacciones * 50 / 1000).toFixed(0)}K/mes adicionales`,
    actions: [
      "Implementa cross-selling en punto de venta: sugiere complementos al momento de cobrar",
      "Crea bundles y promociones 'compra 2 lleva 3' para incrementar unidades por transacción",
      "Capacita al equipo de piso en ventas sugestivas — cada interacción es una oportunidad",
    ],
    benchmark: "Los retailers exitosos incrementan ticket promedio 15-25% con estrategias de cross-selling",
  });

  return {
    sectorId: "retail",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: margenBruto >= 45 ? "up" : "down", mainKPI: `Margen bruto: ${margenBruto}%` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: ventaPorTienda > 500000 ? "up" : "down", mainKPI: `$${(ventaPorTienda / 1000).toFixed(0)}K/tienda/mes` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: rotacionInventario >= 5 ? "up" : "down", mainKPI: `Rotación: ${rotacionInventario}x/año` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: ticketPromedio > 300 ? "up" : "stable", mainKPI: `$${ticketPromedio} ticket promedio` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaVentaRatio <= 18 ? "up" : "down", mainKPI: `Nómina: ${nominaVentaRatio.toFixed(1)}% de venta` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: devolucionesRatio < 5 ? "up" : "down", mainKPI: `${devolucionesRatio}% devoluciones` },
    },
    findings,
    summary: `Tu negocio retail factura $${(ventaMensual / 1000000).toFixed(1)}M/mes con ${tiendas} tienda(s) y margen del ${margenBruto}%. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu negocio está estable, pero hay oportunidades claras de optimización."}`,
  };
}

// ─── SERVICIOS ──────────────────────────────────────────────────────────────────

function generateServiciosDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ingresoMensual = Number(answers.ingreso_mensual) || 1000000;
  const consultores = Number(answers.consultores) || 6;
  const utilizacion = Number(answers.utilizacion) || 65;
  const tasaConversion = Number(answers.tasa_conversion) || 25;
  const diasCobro = Number(answers.dias_cobro) || 35;
  const retencionClientes = Number(answers.retencion_clientes) || 80;
  const nomina = Number(answers.nomina_mensual) || 500000;
  const gastosFijos = Number(answers.gastos_fijos) || 200000;
  const propuestas = Number(answers.propuestas_mes) || 12;
  const marketing = Number(answers.inversion_marketing) || 30000;
  const clientes = Number(answers.clientes_activos) || 20;

  const ingresoPorConsultor = ingresoMensual / consultores;
  const nominaRatio = (nomina / ingresoMensual) * 100;
  const gastosFijosRatio = (gastosFijos / ingresoMensual) * 100;
  const propuestasGanadas = Math.round(propuestas * tasaConversion / 100);
  const cuentasPorCobrar = (ingresoMensual / 30) * diasCobro;
  const horasFacturables = utilizacion;
  const clientesPerdidos = Math.round(clientes * (1 - retencionClientes / 100));

  const finanzasScore = diasCobro <= 25 ? 8 : diasCobro <= 35 ? 6 : diasCobro <= 50 ? 4 : 2;
  const ventasScore = tasaConversion > 35 ? 8 : tasaConversion > 25 ? 6 : tasaConversion > 15 ? 4 : 2;
  const operacionesScore = utilizacion > 80 ? 8 : utilizacion > 65 ? 6 : utilizacion > 50 ? 4 : 2;
  const clientesScore = retencionClientes > 90 ? 8 : retencionClientes > 80 ? 6 : retencionClientes > 70 ? 4 : 2;
  const rrhhScore = nominaRatio < 45 ? 7 : nominaRatio < 55 ? 5 : 3;
  const marketingScore = tasaConversion > 30 ? 7 : tasaConversion > 20 ? 5 : 3;

  const findings: Finding[] = [];

  // Utilizacion
  if (utilizacion < 70) {
    findings.push({
      id: "utilizacion-baja",
      area: "operaciones",
      severity: utilizacion < 50 ? "critico" : "precaucion",
      title: `Tu utilización del ${utilizacion}% significa que ${100 - utilizacion}% del tiempo no se factura`,
      description: `Con ${consultores} consultores al ${utilizacion}% de utilización, tienes el equivalente a ${((100 - utilizacion) / 100 * consultores).toFixed(1)} consultores en tiempo no facturable. Cada hora no facturada es ingreso perdido.`,
      impact: `Subir al 75% generaría ~$${((0.75 - utilizacion / 100) * ingresoMensual / (utilizacion / 100) / 1000).toFixed(0)}K/mes adicionales`,
      actions: [
        "Identifica en qué se va el tiempo no facturable: administración, propuestas, tiempo muerto",
        "Automatiza tareas administrativas para liberar horas productivas",
        "Implementa un tablero semanal de horas facturables vs total por consultor",
      ],
      benchmark: "El benchmark de utilización en firmas de servicios es 70-85%",
    });
  }

  // Conversion propuestas
  if (tasaConversion < 25) {
    findings.push({
      id: "conversion-baja",
      area: "ventas",
      severity: tasaConversion < 15 ? "critico" : "precaucion",
      title: `Solo ganas ${tasaConversion}% de tus propuestas — ${propuestas - propuestasGanadas} se pierden al mes`,
      description: `De ${propuestas} propuestas al mes, cierras ${propuestasGanadas}. Cada propuesta perdida tiene un costo de elaboración y tiempo que no se recupera.`,
      impact: `Si subieras al 35%, ganarías ${Math.round(propuestas * 0.35) - propuestasGanadas} proyectos más al mes`,
      actions: [
        "Califica mejor los leads antes de invertir tiempo en una propuesta — no todas las oportunidades valen igual",
        "Revisa tus propuestas perdidas: ¿fue precio, alcance o falta de seguimiento?",
        "Implementa un proceso de seguimiento post-propuesta con 3 touchpoints mínimo",
      ],
      benchmark: "El benchmark de conversión de propuestas en servicios es 25-40%",
    });
  }

  // Dias cobro
  if (diasCobro > 35) {
    findings.push({
      id: "cobro-servicios",
      area: "finanzas",
      severity: diasCobro > 50 ? "critico" : "precaucion",
      title: `Tardas ${diasCobro} días en cobrar — tienes $${(cuentasPorCobrar / 1000000).toFixed(1)}M en la calle`,
      description: `Con $${(ingresoMensual / 1000000).toFixed(1)}M de ingreso mensual y ${diasCobro} días de cobro, tu capital de trabajo está comprometido.`,
      impact: `Cobrar en 25 días liberaría $${(((diasCobro - 25) * ingresoMensual / 30) / 1000000).toFixed(1)}M de flujo`,
      actions: [
        "Factura el mismo día que entregas — cada día de retraso en facturación es un día más de cobro",
        "Implementa cobro de anticipo (30-50%) antes de iniciar el proyecto",
        "Ofrece descuento por pronto pago y recargo por pago tardío en tus contratos",
      ],
      benchmark: "El benchmark de días de cobro en servicios profesionales es 20-35 días",
    });
  }

  // Retencion
  if (retencionClientes < 85) {
    findings.push({
      id: "retencion-servicios",
      area: "clientes",
      severity: retencionClientes < 70 ? "critico" : "precaucion",
      title: `Pierdes ~${clientesPerdidos} clientes por periodo con retención del ${retencionClientes}%`,
      description: `De ${clientes} clientes activos, pierdes ~${clientesPerdidos} por periodo. Adquirir un cliente nuevo cuesta 5-7x más que retener uno. El rango saludable es 85-95%.`,
      impact: `Cada cliente perdido = ~$${(ingresoMensual / clientes / 1000).toFixed(0)}K/mes menos de ingreso recurrente`,
      actions: [
        "Implementa reuniones trimestrales de revisión de resultados con cada cliente clave",
        "Crea un proceso de alerta temprana: si un cliente reduce interacción, contacta proactivamente",
        "Pide feedback formal a clientes que se van para entender las razones reales",
      ],
      benchmark: "El benchmark de retención en servicios profesionales es 85-95%",
    });
  }

  // Ingreso por consultor
  findings.push({
    id: "ingreso-consultor",
    area: "ventas",
    severity: ingresoPorConsultor < 120000 ? "precaucion" : "oportunidad",
    title: `Cada consultor genera $${(ingresoPorConsultor / 1000).toFixed(0)}K/mes`,
    description: `Con ${consultores} consultores facturando $${(ingresoMensual / 1000000).toFixed(1)}M en total. La nómina representa ${nominaRatio.toFixed(0)}% del ingreso.`,
    impact: `Un incremento del 20% por consultor = $${(ingresoMensual * 0.2 / 1000).toFixed(0)}K más/mes sin contratar más gente`,
    actions: [
      "Sube tarifas gradualmente — muchas firmas no han actualizado precios en años",
      "Desarrolla servicios de mayor valor agregado con tarifas premium",
      "Implementa un modelo de escalamiento donde juniors ejecuten y seniors supervisen",
    ],
    benchmark: "El benchmark de ingreso por consultor en firmas exitosas es $150K-$250K/mes",
  });

  // Gastos fijos
  if (gastosFijosRatio > 25) {
    findings.push({
      id: "gastos-fijos-servicios",
      area: "finanzas",
      severity: "oportunidad",
      title: `Tus gastos fijos representan el ${gastosFijosRatio.toFixed(0)}% de tus ingresos`,
      description: `Con $${(gastosFijos / 1000).toFixed(0)}K de gastos fijos sobre $${(ingresoMensual / 1000000).toFixed(1)}M de ingreso, tu punto de equilibrio es alto.`,
      impact: `Reducir gastos fijos 15% ahorraría $${(gastosFijos * 0.15 / 1000).toFixed(0)}K/mes`,
      actions: [
        "Evalúa si necesitas la oficina actual o puedes migrar a un modelo híbrido/remoto",
        "Revisa suscripciones y herramientas — muchas empresas pagan por software que no usan",
        "Negocia contratos de largo plazo con proveedores recurrentes para obtener mejores tarifas",
      ],
      benchmark: "Las firmas de servicios eficientes mantienen gastos fijos por debajo del 20% del ingreso",
    });
  }

  return {
    sectorId: "servicios",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: diasCobro <= 35 ? "up" : "down", mainKPI: `${diasCobro} días de cobro` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: tasaConversion > 25 ? "up" : "down", mainKPI: `${tasaConversion}% conversión propuestas` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: utilizacion > 65 ? "up" : "down", mainKPI: `${utilizacion}% utilización` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: retencionClientes > 80 ? "up" : "down", mainKPI: `${retencionClientes}% retención` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaRatio < 50 ? "up" : "down", mainKPI: `Nómina: ${nominaRatio.toFixed(1)}% del ingreso` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: tasaConversion > 25 ? "up" : "stable", mainKPI: `${propuestasGanadas} propuestas ganadas/mes` },
    },
    findings,
    summary: `Tu firma de servicios factura $${(ingresoMensual / 1000000).toFixed(1)}M/mes con ${consultores} consultores y ${clientes} clientes activos. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu firma está operando establemente, con oportunidades de crecimiento."}`,
  };
}

// ─── INMOBILIARIAS ──────────────────────────────────────────────────────────────

function generateInmobiliariasDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ingresoMensual = Number(answers.ingreso_mensual) || 600000;
  const comisionPct = Number(answers.comision_promedio) || 4;
  const diasEnMercado = Number(answers.dias_en_mercado) || 75;
  const tasaCierre = Number(answers.tasa_cierre) || 8;
  const agentes = Number(answers.agentes) || 5;
  const leads = Number(answers.leads_mes) || 80;
  const costoLead = Number(answers.costo_por_lead) || 350;
  const propiedades = Number(answers.propiedades_activas) || 30;
  const nomina = Number(answers.nomina_mensual) || 150000;
  const marketing = Number(answers.inversion_marketing) || 40000;
  const gastosFijos = Number(answers.gastos_fijos) || 80000;

  const ventaPorAgente = ingresoMensual / agentes;
  const propiedadesPorAgente = propiedades / agentes;
  const cierresMes = Math.round(leads * tasaCierre / 100);
  const nominaRatio = (nomina / ingresoMensual) * 100;
  const costoTotalLead = leads > 0 ? marketing / leads : costoLead;
  const costoAdquisicionCliente = cierresMes > 0 ? marketing / cierresMes : marketing;

  const finanzasScore = (gastosFijos + nomina) / ingresoMensual < 0.5 ? 8 : (gastosFijos + nomina) / ingresoMensual < 0.65 ? 6 : 4;
  const ventasScore = tasaCierre >= 12 ? 8 : tasaCierre >= 8 ? 6 : tasaCierre >= 5 ? 4 : 2;
  const operacionesScore = diasEnMercado <= 45 ? 8 : diasEnMercado <= 75 ? 6 : diasEnMercado <= 120 ? 4 : 2;
  const clientesScore = cierresMes >= agentes * 2 ? 8 : cierresMes >= agentes ? 6 : 4;
  const rrhhScore = ventaPorAgente > 150000 ? 8 : ventaPorAgente > 100000 ? 6 : ventaPorAgente > 60000 ? 4 : 2;
  const marketingScore = costoTotalLead < 250 ? 8 : costoTotalLead < 500 ? 6 : costoTotalLead < 800 ? 4 : 2;

  const findings: Finding[] = [];

  // Dias en mercado
  if (diasEnMercado > 75) {
    findings.push({
      id: "dias-mercado",
      area: "operaciones",
      severity: diasEnMercado > 120 ? "critico" : "precaucion",
      title: `Tus propiedades tardan ${diasEnMercado} días en venderse — el doble del ideal`,
      description: `Con ${propiedades} propiedades activas y ${diasEnMercado} días promedio en mercado, tu inventario rota muy lento. El rango ideal es 30-90 días.`,
      impact: `Cada día extra en mercado es costo de mantenimiento, oportunidad perdida y riesgo de ajuste de precio`,
      actions: [
        "Revisa el precio de las propiedades con más de 90 días — probablemente necesitan ajuste",
        "Mejora la presentación: fotos profesionales y home staging incrementan velocidad de venta 30-50%",
        "Implementa open houses y campañas de urgencia para propiedades estancadas",
      ],
      benchmark: "El benchmark de días en mercado para inmobiliarias eficientes es 30-90 días",
    });
  }

  // Tasa cierre
  if (tasaCierre < 8) {
    findings.push({
      id: "cierre-inmobiliaria",
      area: "ventas",
      severity: tasaCierre < 5 ? "critico" : "precaucion",
      title: `Tu tasa de cierre del ${tasaCierre}% deja ${leads - cierresMes} leads sin convertir al mes`,
      description: `De ${leads} leads mensuales, solo cierras ${cierresMes}. El rango saludable en inmobiliarias es 5-15%. Cada lead no convertido tuvo un costo de ~$${costoTotalLead.toFixed(0)}.`,
      impact: `Subir al 12% significaría ${Math.round(leads * 0.12) - cierresMes} cierres más/mes = ~$${((Math.round(leads * 0.12) - cierresMes) * ingresoMensual / cierresMes / 1000).toFixed(0)}K más de ingreso`,
      actions: [
        "Implementa un proceso de calificación de leads: no todos merecen el mismo tiempo",
        "Crea un seguimiento estructurado: contacto en 5 min, visita en 48hrs, seguimiento semanal",
        "Capacita agentes en técnicas de cierre — la mayoría de las ventas se pierden por falta de urgencia",
      ],
      benchmark: "El benchmark de tasa de cierre en inmobiliarias es 5-15%",
    });
  }

  // Costo por lead
  if (costoTotalLead > 500) {
    findings.push({
      id: "costo-lead-inmobiliaria",
      area: "marketing",
      severity: costoTotalLead > 800 ? "critico" : "precaucion",
      title: `Tu costo por lead de $${costoTotalLead.toFixed(0)} y costo por cierre de $${costoAdquisicionCliente.toFixed(0)}`,
      description: `Inviertes $${(marketing / 1000).toFixed(0)}K/mes y generas ${leads} leads. Con una tasa de cierre del ${tasaCierre}%, cada cierre te cuesta $${costoAdquisicionCliente.toFixed(0)} en marketing.`,
      impact: `Si bajaras el costo por lead a $300, ahorrarías $${((costoTotalLead - 300) * leads / 1000).toFixed(0)}K/mes o generarías ${Math.round(marketing / 300) - leads} leads más`,
      actions: [
        "Analiza qué portales y canales generan leads que realmente cierran, no solo que llaman",
        "Invierte en SEO y contenido propio para reducir dependencia de portales pagados",
        "Implementa un programa de referidos con incentivo — los referidos cierran 3x más que los leads fríos",
      ],
      benchmark: "El costo por lead en inmobiliarias eficientes es $200-$500",
    });
  }

  // Venta por agente
  findings.push({
    id: "venta-agente",
    area: "rrhh",
    severity: ventaPorAgente < 80000 ? "precaucion" : "oportunidad",
    title: `Cada agente genera $${(ventaPorAgente / 1000).toFixed(0)}K/mes manejando ${Math.round(propiedadesPorAgente)} propiedades`,
    description: `Con ${agentes} agentes facturando $${(ingresoMensual / 1000).toFixed(0)}K en total, cada agente administra ${Math.round(propiedadesPorAgente)} propiedades. La nómina es ${nominaRatio.toFixed(0)}% del ingreso.`,
    impact: `Si cada agente subiera 25% en productividad, el ingreso crecería $${(ingresoMensual * 0.25 / 1000).toFixed(0)}K/mes`,
    actions: [
      "Revisa la carga de propiedades por agente — más de 8-10 por persona reduce la calidad de atención",
      "Implementa un CRM inmobiliario para que ningún lead se pierda por falta de seguimiento",
      "Crea equipos especializados: unos captan propiedades, otros atienden compradores",
    ],
    benchmark: "El benchmark de ingreso por agente en inmobiliarias productivas es $100K-$200K/mes",
  });

  // Comision
  findings.push({
    id: "comision-analisis",
    area: "finanzas",
    severity: comisionPct < 3 ? "precaucion" : "oportunidad",
    title: `Tu comisión promedio es del ${comisionPct}%`,
    description: `Con una comisión del ${comisionPct}%, necesitas un volumen de operación suficiente para cubrir tus gastos de $${((gastosFijos + nomina) / 1000).toFixed(0)}K/mes. Eso requiere cerrar ~$${((gastosFijos + nomina) / (comisionPct / 100) / 1000000).toFixed(1)}M en propiedades al mes.`,
    impact: `Cada punto de comisión adicional en tu cartera actual = $${(ingresoMensual / comisionPct * 1 / 1000).toFixed(0)}K/mes más`,
    actions: [
      "Justifica tu comisión con servicios de valor agregado: marketing profesional, staging, asesoría legal",
      "Diferénciate de la competencia con resultados medibles: tiempo de venta, precio final vs lista",
      "Negocia comisiones más altas en propiedades de difícil venta o zonas premium",
    ],
    benchmark: "La comisión inmobiliaria promedio en México es 3-6%",
  });

  // Propiedades por agente
  if (propiedadesPorAgente > 10) {
    findings.push({
      id: "carga-agente",
      area: "operaciones",
      severity: "precaucion",
      title: `Cada agente maneja ${Math.round(propiedadesPorAgente)} propiedades — riesgo de desatención`,
      description: `Con ${propiedades} propiedades entre ${agentes} agentes, cada uno atiende ${Math.round(propiedadesPorAgente)}. Cuando un agente maneja más de 10, la calidad de seguimiento cae.`,
      impact: `Propiedades desatendidas tardan 40-60% más en venderse, erosionando tu eficiencia`,
      actions: [
        "Contrata un agente más o redistribuye la carga priorizando propiedades de mayor valor",
        "Implementa un asistente virtual o CRM que automatice seguimientos básicos",
        "Crea un proceso de depuración: propiedades sin actividad en 30 días se revisan o dan de baja",
      ],
      benchmark: "El benchmark óptimo es 6-10 propiedades activas por agente",
    });
  }

  return {
    sectorId: "inmobiliarias",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: "stable", mainKPI: `Comisión: ${comisionPct}%` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: tasaCierre >= 8 ? "up" : "down", mainKPI: `${tasaCierre}% tasa de cierre` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: diasEnMercado <= 75 ? "up" : "down", mainKPI: `${diasEnMercado} días en mercado` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: cierresMes >= agentes ? "up" : "stable", mainKPI: `${cierresMes} cierres/mes` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: ventaPorAgente > 100000 ? "up" : "down", mainKPI: `$${(ventaPorAgente / 1000).toFixed(0)}K/agente/mes` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: costoTotalLead < 500 ? "up" : "down", mainKPI: `$${costoTotalLead.toFixed(0)} por lead` },
    },
    findings,
    summary: `Tu inmobiliaria genera $${(ingresoMensual / 1000).toFixed(0)}K/mes con ${agentes} agentes y ${propiedades} propiedades activas. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu inmobiliaria opera de forma estable, pero hay áreas claras de mejora."}`,
  };
}

// ─── ESCUELAS ───────────────────────────────────────────────────────────────────

function generateEscuelasDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ingresoMensual = Number(answers.ingreso_mensual) || 1500000;
  const alumnos = Number(answers.alumnos) || 300;
  const capacidad = Number(answers.capacidad) || 400;
  const desercion = Number(answers.desercion) || 10;
  const nomina = Number(answers.nomina_mensual) || 850000;
  const costoAdquisicion = Number(answers.costo_adquisicion) || 3000;
  const morosidad = Number(answers.morosidad) || 15;
  const marketing = Number(answers.inversion_marketing) || 30000;
  const gastosFijos = Number(answers.gastos_fijos) || 300000;
  const maestros = Number(answers.maestros) || 20;

  const ingresoPorAlumno = alumnos > 0 ? ingresoMensual / alumnos : 0;
  const ocupacion = alumnos / capacidad;
  const nominaIngresoRatio = (nomina / ingresoMensual) * 100;
  const alumnosPorMaestro = alumnos / maestros;
  const alumnosDesertados = Math.round(alumnos * desercion / 100);
  const ingresoMorosidad = ingresoMensual * morosidad / 100;
  const alumnosNuevosNecesarios = alumnosDesertados;
  const costoReemplazo = alumnosNuevosNecesarios * costoAdquisicion;

  const finanzasScore = morosidad < 8 ? 8 : morosidad < 12 ? 6 : morosidad < 20 ? 4 : 2;
  const ventasScore = ingresoPorAlumno > 6000 ? 8 : ingresoPorAlumno > 4000 ? 6 : ingresoPorAlumno > 2500 ? 4 : 2;
  const operacionesScore = ocupacion > 0.85 ? 8 : ocupacion > 0.7 ? 6 : ocupacion > 0.55 ? 4 : 2;
  const clientesScore = desercion < 5 ? 8 : desercion < 8 ? 6 : desercion < 12 ? 4 : 2;
  const rrhhScore = nominaIngresoRatio >= 50 && nominaIngresoRatio <= 65 ? 7 : nominaIngresoRatio < 50 ? 8 : nominaIngresoRatio <= 72 ? 5 : 3;
  const marketingScore = costoAdquisicion < 2000 ? 8 : costoAdquisicion < 4000 ? 6 : costoAdquisicion < 6000 ? 4 : 2;

  const findings: Finding[] = [];

  // Desercion
  if (desercion > 8) {
    findings.push({
      id: "desercion-escuela",
      area: "clientes",
      severity: desercion > 15 ? "critico" : "precaucion",
      title: `Tu deserción del ${desercion}% te cuesta ${alumnosDesertados} alumnos y $${(costoReemplazo / 1000).toFixed(0)}K al año en reemplazo`,
      description: `Con ${alumnos} alumnos y ${desercion}% de deserción, pierdes ~${alumnosDesertados} alumnos por ciclo. Reemplazar cada uno cuesta ~$${costoAdquisicion.toFixed(0)} en marketing y captación.`,
      impact: `Bajar la deserción al 5% retendría ${alumnosDesertados - Math.round(alumnos * 0.05)} alumnos más = $${((alumnosDesertados - Math.round(alumnos * 0.05)) * ingresoPorAlumno / 1000).toFixed(0)}K/mes más de ingreso`,
      actions: [
        "Implementa un sistema de detección temprana: alumnos con baja asistencia o promedio son señales de alerta",
        "Crea un programa de acompañamiento para familias en riesgo de deserción",
        "Realiza encuestas de satisfacción semestrales y actúa sobre los resultados",
      ],
      benchmark: "El benchmark de deserción en escuelas de buen nivel es menor al 8%",
    });
  }

  // Ocupacion
  if (ocupacion < 0.75) {
    findings.push({
      id: "ocupacion-escuela",
      area: "operaciones",
      severity: ocupacion < 0.55 ? "critico" : "precaucion",
      title: `Tu ocupación del ${(ocupacion * 100).toFixed(0)}% deja ${capacidad - alumnos} lugares vacíos`,
      description: `Con capacidad para ${capacidad} alumnos y solo ${alumnos} inscritos, tienes infraestructura y personal para ${capacidad - alumnos} alumnos más.`,
      impact: `Llenar al 85% significaría ${Math.round(capacidad * 0.85) - alumnos} alumnos más = $${((Math.round(capacidad * 0.85) - alumnos) * ingresoPorAlumno / 1000).toFixed(0)}K/mes adicionales`,
      actions: [
        "Lanza una campaña de captación agresiva 3-4 meses antes del inicio del ciclo",
        "Ofrece becas parciales para llenar grupos — un alumno con descuento es mejor que un lugar vacío",
        "Implementa un programa de referidos donde familias actuales recomienden y reciban beneficios",
      ],
      benchmark: "El benchmark de ocupación en escuelas rentables es 80-95%",
    });
  }

  // Nomina
  if (nominaIngresoRatio > 65) {
    findings.push({
      id: "nomina-escuela",
      area: "rrhh",
      severity: nominaIngresoRatio > 75 ? "critico" : "precaucion",
      title: `Tu nómina consume el ${nominaIngresoRatio.toFixed(1)}% del ingreso`,
      description: `Con ${maestros} maestros y staff, pagas $${(nomina / 1000).toFixed(0)}K de nómina sobre $${(ingresoMensual / 1000).toFixed(0)}K de ingreso. El ratio alumno/maestro es ${alumnosPorMaestro.toFixed(0)}:1.`,
      impact: `Reducir al 60% liberaría $${((nomina - ingresoMensual * 0.60) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Revisa si puedes optimizar grupos: fusionar secciones pequeñas sin afectar calidad",
        "Evalúa el ratio administrativo/docente — muchas escuelas tienen más admin del necesario",
        "Implementa tecnología educativa que permita clases más eficientes sin perder calidad",
      ],
      benchmark: "El rango saludable de nómina en educación es 50-65% del ingreso",
    });
  }

  // Morosidad
  if (morosidad > 10) {
    findings.push({
      id: "morosidad-escuela",
      area: "finanzas",
      severity: morosidad > 20 ? "critico" : "precaucion",
      title: `Tu morosidad del ${morosidad}% representa $${(ingresoMorosidad / 1000).toFixed(0)}K/mes sin cobrar`,
      description: `De los $${(ingresoMensual / 1000).toFixed(0)}K que deberías cobrar, $${(ingresoMorosidad / 1000).toFixed(0)}K están atrasados. Esto afecta directamente tu flujo para operar.`,
      impact: `Reducir morosidad al 5% recuperaría $${((morosidad - 5) * ingresoMensual / 100 / 1000).toFixed(0)}K/mes de flujo`,
      actions: [
        "Implementa domiciliación bancaria — las escuelas con pago automático tienen <5% de morosidad",
        "Ofrece descuento por pago anual anticipado (5-10%) para asegurar flujo",
        "Crea un proceso claro de gestión de morosidad: aviso al día 5, llamada al día 15, restricción al día 30",
      ],
      benchmark: "El benchmark de morosidad en escuelas bien administradas es menor al 10%",
    });
  }

  // Ingreso por alumno
  findings.push({
    id: "ingreso-alumno",
    area: "ventas",
    severity: "oportunidad",
    title: `Tu ingreso por alumno es de $${ingresoPorAlumno.toFixed(0)}/mes`,
    description: `Con ${alumnos} alumnos generando $${(ingresoMensual / 1000).toFixed(0)}K/mes, cada alumno aporta $${ingresoPorAlumno.toFixed(0)}. Hay oportunidad de incrementar este valor con servicios adicionales.`,
    impact: `Un incremento del 10% en ingreso por alumno = $${(ingresoMensual * 0.1 / 1000).toFixed(0)}K/mes más`,
    actions: [
      "Ofrece actividades extracurriculares de pago: deportes, idiomas, robótica, arte",
      "Crea un programa de estancia extendida (before/after school) con cuota adicional",
      "Vende uniformes, materiales y servicios de transporte como líneas de ingreso adicionales",
    ],
    benchmark: "Las escuelas con servicios extendidos generan 15-25% más de ingreso por alumno",
  });

  // Costo adquisicion
  if (costoAdquisicion > 4000) {
    findings.push({
      id: "costo-adquisicion-escuela",
      area: "marketing",
      severity: "precaucion",
      title: `Te cuesta $${costoAdquisicion.toFixed(0)} captar cada alumno nuevo`,
      description: `Si necesitas captar ~${alumnosNuevosNecesarios} alumnos para reemplazar deserciones, tu gasto anual de captación es ~$${(costoReemplazo / 1000).toFixed(0)}K. A $${ingresoPorAlumno.toFixed(0)}/mes por alumno, recuperas la inversión en ${Math.ceil(costoAdquisicion / ingresoPorAlumno)} meses.`,
      impact: `Reducir a $2,500 por alumno ahorraría $${((costoAdquisicion - 2500) * alumnosNuevosNecesarios / 1000).toFixed(0)}K al año en captación`,
      actions: [
        "Activa un programa de referidos agresivo — las familias satisfechas son tu mejor canal de captación",
        "Invierte en open houses y experiencias de prueba que conviertan visitantes en inscritos",
        "Desarrolla presencia digital con testimoniales y contenido que muestre la vida escolar real",
      ],
      benchmark: "El costo de adquisición en escuelas eficientes es $1,500-$4,000 por alumno",
    });
  }

  return {
    sectorId: "escuelas",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: morosidad < 12 ? "up" : "down", mainKPI: `${morosidad}% morosidad` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: ingresoPorAlumno > 4000 ? "up" : "stable", mainKPI: `$${ingresoPorAlumno.toFixed(0)}/alumno/mes` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: ocupacion > 0.75 ? "up" : "down", mainKPI: `${(ocupacion * 100).toFixed(0)}% ocupación` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: desercion < 8 ? "up" : "down", mainKPI: `${desercion}% deserción` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaIngresoRatio <= 65 ? "up" : "down", mainKPI: `Nómina: ${nominaIngresoRatio.toFixed(1)}% del ingreso` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: costoAdquisicion < 4000 ? "up" : "down", mainKPI: `$${costoAdquisicion.toFixed(0)} por alumno nuevo` },
    },
    findings,
    summary: `Tu escuela tiene ${alumnos} alumnos de ${capacidad} de capacidad, facturando $${(ingresoMensual / 1000).toFixed(0)}K/mes. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu escuela está estable, pero hay oportunidades de crecimiento y eficiencia."}`,
  };
}

// ─── AGENCIAS MARKETING ─────────────────────────────────────────────────────────

function generateAgenciasMarketingDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ingresoMensual = Number(answers.ingreso_mensual) || 800000;
  const empleados = Number(answers.empleados) || 10;
  const retencionClientes = Number(answers.retencion_clientes) || 75;
  const margenCliente = Number(answers.margen_por_cliente) || 35;
  const utilizacion = Number(answers.utilizacion_equipo) || 70;
  const conversionPropuestas = Number(answers.conversion_propuestas) || 30;
  const costoAdquisicion = Number(answers.costo_adquisicion) || 5000;
  const nomina = Number(answers.nomina_mensual) || 450000;
  const clientes = Number(answers.clientes_activos) || 15;
  const propuestas = Number(answers.propuestas_mes) || 8;
  const gastosFijos = Number(answers.gastos_fijos) || 120000;

  const ingresoPorEmpleado = ingresoMensual / empleados;
  const nominaRatio = (nomina / ingresoMensual) * 100;
  const ingresoPorCliente = ingresoMensual / clientes;
  const propuestasGanadas = Math.round(propuestas * conversionPropuestas / 100);
  const clientesPerdidos = Math.round(clientes * (1 - retencionClientes / 100));
  const utilidadBruta = ingresoMensual * margenCliente / 100;

  const finanzasScore = margenCliente > 40 ? 8 : margenCliente > 30 ? 6 : margenCliente > 20 ? 4 : 2;
  const ventasScore = conversionPropuestas > 40 ? 8 : conversionPropuestas > 28 ? 6 : conversionPropuestas > 18 ? 4 : 2;
  const operacionesScore = utilizacion > 80 ? 8 : utilizacion > 65 ? 6 : utilizacion > 50 ? 4 : 2;
  const clientesScore = retencionClientes > 85 ? 8 : retencionClientes > 75 ? 6 : retencionClientes > 60 ? 4 : 2;
  const rrhhScore = nominaRatio < 50 ? 7 : nominaRatio < 60 ? 5 : 3;
  const marketingScore = costoAdquisicion < 3000 ? 8 : costoAdquisicion < 6000 ? 6 : costoAdquisicion < 10000 ? 4 : 2;

  const findings: Finding[] = [];

  // Retencion clientes
  if (retencionClientes < 80) {
    findings.push({
      id: "retencion-agencia",
      area: "clientes",
      severity: retencionClientes < 65 ? "critico" : "precaucion",
      title: `Tu retención del ${retencionClientes}% significa que pierdes ~${clientesPerdidos} clientes por periodo`,
      description: `De ${clientes} clientes activos, pierdes ~${clientesPerdidos}. Cada cliente perdido representa ~$${(ingresoPorCliente / 1000).toFixed(0)}K/mes de ingreso recurrente y te cuesta ~$${costoAdquisicion.toFixed(0)} reemplazarlo.`,
      impact: `Subir retención al 85% retendría ${clientesPerdidos - Math.round(clientes * 0.15)} clientes más = $${((clientesPerdidos - Math.round(clientes * 0.15)) * ingresoPorCliente / 1000).toFixed(0)}K/mes de ingreso protegido`,
      actions: [
        "Implementa reportes mensuales de resultados que demuestren ROI claro al cliente",
        "Asigna un account manager dedicado por cada 4-5 cuentas para atención personalizada",
        "Haz revisiones trimestrales de estrategia donde propongas nuevas ideas, no solo reportes",
      ],
      benchmark: "El benchmark de retención en agencias de marketing es 80-90%",
    });
  }

  // Margen por cliente
  if (margenCliente < 30) {
    findings.push({
      id: "margen-agencia",
      area: "finanzas",
      severity: margenCliente < 20 ? "critico" : "precaucion",
      title: `Tu margen por cliente del ${margenCliente}% es bajo para una agencia`,
      description: `Sobre $${(ingresoMensual / 1000).toFixed(0)}K de ingreso, tu utilidad bruta es $${(utilidadBruta / 1000).toFixed(0)}K. Después de nómina ($${(nomina / 1000).toFixed(0)}K) y gastos ($${(gastosFijos / 1000).toFixed(0)}K), el margen neto se comprime.`,
      impact: `Cada punto de margen adicional = $${(ingresoMensual * 0.01 / 1000).toFixed(0)}K/mes más. Llegar al 40% sumaría $${(ingresoMensual * (0.40 - margenCliente / 100) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Revisa qué clientes son los menos rentables y renegocia tarifas o reduce el scope",
        "Estandariza procesos y usa templates para reducir horas de producción sin perder calidad",
        "Ofrece paquetes de servicios con precio fijo en vez de cobrar por hora — te da más control del margen",
      ],
      benchmark: "El benchmark de margen en agencias de marketing es 30-45%",
    });
  }

  // Utilizacion equipo
  if (utilizacion < 70) {
    findings.push({
      id: "utilizacion-agencia",
      area: "operaciones",
      severity: utilizacion < 55 ? "critico" : "precaucion",
      title: `Tu equipo está al ${utilizacion}% de utilización — ${100 - utilizacion}% del tiempo no genera ingreso`,
      description: `Con ${empleados} empleados al ${utilizacion}% de utilización, tienes el equivalente a ${((100 - utilizacion) / 100 * empleados).toFixed(1)} personas en tiempo no productivo.`,
      impact: `Subir al 80% generaría ~$${((0.80 - utilizacion / 100) * ingresoMensual / (utilizacion / 100) / 1000).toFixed(0)}K/mes más con el mismo equipo`,
      actions: [
        "Mapea en qué se va el tiempo no facturable: juntas, admin, espera de aprobaciones",
        "Implementa herramientas de project management para reducir tiempos muertos entre proyectos",
        "Establece un mínimo de horas facturables por semana y mídelo semanalmente",
      ],
      benchmark: "El benchmark de utilización en agencias es 70-85%",
    });
  }

  // Conversion propuestas
  if (conversionPropuestas < 28) {
    findings.push({
      id: "conversion-agencia",
      area: "ventas",
      severity: conversionPropuestas < 18 ? "critico" : "precaucion",
      title: `Tu conversión de propuestas del ${conversionPropuestas}% deja ${propuestas - propuestasGanadas} oportunidades en la mesa`,
      description: `De ${propuestas} propuestas al mes, ganas ${propuestasGanadas}. Cada propuesta perdida consume horas de tu equipo que podrían ser facturables.`,
      impact: `Subir al 35% = ${Math.round(propuestas * 0.35) - propuestasGanadas} proyecto(s) más/mes = ~$${((Math.round(propuestas * 0.35) - propuestasGanadas) * ingresoPorCliente / 1000).toFixed(0)}K más de ingreso`,
      actions: [
        "Califica mejor las oportunidades antes de invertir tiempo: no toda empresa que pide cotización es buen prospecto",
        "Mejora tus propuestas con casos de éxito y métricas concretas de resultados",
        "Implementa un seguimiento post-propuesta con al menos 3 touchpoints antes de darla por perdida",
      ],
      benchmark: "El benchmark de conversión de propuestas en agencias es 28-40%",
    });
  }

  // Ingreso por empleado
  findings.push({
    id: "ingreso-empleado-agencia",
    area: "rrhh",
    severity: ingresoPorEmpleado < 60000 ? "precaucion" : "oportunidad",
    title: `Cada empleado genera $${(ingresoPorEmpleado / 1000).toFixed(0)}K/mes de ingreso`,
    description: `Con ${empleados} empleados facturando $${(ingresoMensual / 1000).toFixed(0)}K en total. La nómina es ${nominaRatio.toFixed(0)}% del ingreso.`,
    impact: `Subir la productividad 20% por empleado = $${(ingresoMensual * 0.2 / 1000).toFixed(0)}K/mes más sin contratar`,
    actions: [
      "Automatiza tareas repetitivas con herramientas de AI y automatización",
      "Implementa un modelo de juniors + seniors donde los juniors ejecuten y los seniors estrategia",
      "Revisa si estás contratando para capacidades que podrías tercerizar (fotografía, video, etc.)",
    ],
    benchmark: "El benchmark de ingreso por empleado en agencias es $80K-$150K/mes",
  });

  // Costo adquisicion
  if (costoAdquisicion > 6000) {
    findings.push({
      id: "costo-adquisicion-agencia",
      area: "marketing",
      severity: "precaucion",
      title: `Te cuesta $${costoAdquisicion.toFixed(0)} adquirir cada cliente nuevo`,
      description: `Con un ingreso por cliente de $${(ingresoPorCliente / 1000).toFixed(0)}K/mes, necesitas ${Math.ceil(costoAdquisicion / ingresoPorCliente)} meses para recuperar la inversión de adquisición.`,
      impact: `Reducir a $3,000 por cliente ahorraría $${((costoAdquisicion - 3000) * propuestasGanadas * 12 / 1000).toFixed(0)}K/año en captación`,
      actions: [
        "Tu mejor marketing es el marketing de tus clientes — usa tus casos de éxito como herramienta de venta",
        "Implementa un programa de referidos donde clientes satisfechos te recomienden",
        "Crea contenido educativo (blog, webinars, redes) que atraiga prospectos orgánicamente",
      ],
      benchmark: "El costo de adquisición en agencias eficientes es $2,000-$6,000 por cliente",
    });
  }

  return {
    sectorId: "agencias-marketing",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: margenCliente > 30 ? "up" : "down", mainKPI: `Margen: ${margenCliente}%` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: conversionPropuestas > 28 ? "up" : "down", mainKPI: `${conversionPropuestas}% conversión` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: utilizacion > 70 ? "up" : "down", mainKPI: `${utilizacion}% utilización` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: retencionClientes > 75 ? "up" : "down", mainKPI: `${retencionClientes}% retención` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaRatio < 55 ? "up" : "down", mainKPI: `$${(ingresoPorEmpleado / 1000).toFixed(0)}K/empleado` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: costoAdquisicion < 6000 ? "up" : "down", mainKPI: `$${costoAdquisicion.toFixed(0)} por cliente` },
    },
    findings,
    summary: `Tu agencia de marketing factura $${(ingresoMensual / 1000).toFixed(0)}K/mes con ${empleados} empleados y ${clientes} clientes activos. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu agencia está estable, pero hay oportunidades claras de mejora en rentabilidad y eficiencia."}`,
  };
}

// ─── DESPACHOS CONTABLES ────────────────────────────────────────────────────────

function generateDespachosContablesDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ingresoMensual = Number(answers.ingreso_mensual) || 500000;
  const clientes = Number(answers.clientes_activos) || 80;
  const contadores = Number(answers.contadores) || 4;
  const retencion = Number(answers.retencion_clientes) || 88;
  const diasCobro = Number(answers.dias_cobro) || 25;
  const nomina = Number(answers.nomina_mensual) || 250000;
  const costoAdquisicion = Number(answers.costo_adquisicion) || 2000;
  const marketing = Number(answers.inversion_marketing) || 10000;
  const gastosFijos = Number(answers.gastos_fijos) || 80000;
  const empleados = Number(answers.empleados) || 6;

  const ingresoPorCliente = ingresoMensual / clientes;
  const clientesPorContador = clientes / contadores;
  const nominaIngresoRatio = (nomina / ingresoMensual) * 100;
  const clientesPerdidos = Math.round(clientes * (1 - retencion / 100));
  const cuentasPorCobrar = (ingresoMensual / 30) * diasCobro;
  const ingresoPorEmpleado = ingresoMensual / empleados;

  const finanzasScore = diasCobro <= 20 ? 8 : diasCobro <= 30 ? 6 : diasCobro <= 45 ? 4 : 2;
  const ventasScore = ingresoPorCliente > 8000 ? 8 : ingresoPorCliente > 5000 ? 6 : ingresoPorCliente > 3000 ? 4 : 2;
  const operacionesScore = clientesPorContador >= 15 && clientesPorContador <= 25 ? 7 : clientesPorContador < 15 ? 8 : clientesPorContador <= 30 ? 5 : 3;
  const clientesScore = retencion > 93 ? 8 : retencion > 88 ? 6 : retencion > 80 ? 4 : 2;
  const rrhhScore = nominaIngresoRatio >= 45 && nominaIngresoRatio <= 60 ? 7 : nominaIngresoRatio < 45 ? 8 : nominaIngresoRatio <= 68 ? 5 : 3;
  const marketingScore = costoAdquisicion < 1500 ? 8 : costoAdquisicion < 3000 ? 6 : costoAdquisicion < 5000 ? 4 : 2;

  const findings: Finding[] = [];

  // Clientes por contador
  if (clientesPorContador > 25) {
    findings.push({
      id: "carga-contadores",
      area: "operaciones",
      severity: clientesPorContador > 35 ? "critico" : "precaucion",
      title: `Cada contador maneja ${Math.round(clientesPorContador)} clientes — riesgo de errores y desatención`,
      description: `Con ${clientes} clientes y ${contadores} contadores, la carga es de ${Math.round(clientesPorContador)} clientes por persona. El rango ideal es 15-25. Cuando se excede, aumentan errores y baja la satisfacción del cliente.`,
      impact: `Cada error fiscal puede costar multas de $5K-$50K y la pérdida del cliente`,
      actions: [
        "Contrata un contador más o un auxiliar para reducir la carga operativa",
        "Automatiza procesos repetitivos (conciliaciones, declaraciones simples) con software contable",
        "Clasifica clientes por complejidad: un cliente grande puede equivaler a 3-4 pequeños",
      ],
      benchmark: "El rango ideal en despachos contables es 15-25 clientes por contador",
    });
  }

  if (clientesPorContador < 15) {
    findings.push({
      id: "subutilizacion-contadores",
      area: "operaciones",
      severity: "oportunidad",
      title: `Tus contadores manejan solo ${Math.round(clientesPorContador)} clientes cada uno — hay capacidad ociosa`,
      description: `Con ${contadores} contadores y ${clientes} clientes, cada contador atiende ${Math.round(clientesPorContador)}. Podrías crecer sin contratar más personal.`,
      impact: `Llevar a 20 clientes por contador significaría ${contadores * 20 - clientes} clientes más = $${((contadores * 20 - clientes) * ingresoPorCliente / 1000).toFixed(0)}K/mes adicionales`,
      actions: [
        "Invierte en captación de clientes — tienes capacidad para crecer sin costo adicional de personal",
        "Lanza servicios adicionales a tu base actual: nóminas, asesoría fiscal, planeación financiera",
        "Busca alianzas con abogados, notarios y consultores que refieran clientes",
      ],
      benchmark: "El rango ideal en despachos contables es 15-25 clientes por contador",
    });
  }

  // Retencion
  if (retencion < 90) {
    findings.push({
      id: "retencion-despacho",
      area: "clientes",
      severity: retencion < 80 ? "critico" : "precaucion",
      title: `Tu retención del ${retencion}% te cuesta ~${clientesPerdidos} clientes por periodo`,
      description: `De ${clientes} clientes, pierdes ~${clientesPerdidos}. Cada cliente perdido son $${(ingresoPorCliente / 1000).toFixed(1)}K/mes de ingreso recurrente y cuesta ~$${costoAdquisicion.toFixed(0)} reemplazarlo.`,
      impact: `Subir al 93% retendría ${clientesPerdidos - Math.round(clientes * 0.07)} clientes más = $${((clientesPerdidos - Math.round(clientes * 0.07)) * ingresoPorCliente / 1000).toFixed(0)}K/mes de ingreso protegido`,
      actions: [
        "Programa llamadas proactivas trimestrales para revisar cómo va el cliente y ofrecer valor adicional",
        "Envía alertas y recordatorios importantes (fechas fiscales, cambios regulatorios) antes de que el cliente pregunte",
        "Implementa una encuesta de satisfacción anual y actúa sobre los resultados",
      ],
      benchmark: "El benchmark de retención en despachos contables es 90-95%",
    });
  }

  // Dias cobro
  if (diasCobro > 30) {
    findings.push({
      id: "cobro-despacho",
      area: "finanzas",
      severity: diasCobro > 45 ? "critico" : "precaucion",
      title: `Tardas ${diasCobro} días en cobrar — tienes $${(cuentasPorCobrar / 1000).toFixed(0)}K pendientes`,
      description: `Con $${(ingresoMensual / 1000).toFixed(0)}K de ingreso mensual y ${diasCobro} días de cobro, tu capital de trabajo está comprometido.`,
      impact: `Cobrar en 20 días liberaría $${(((diasCobro - 20) * ingresoMensual / 30) / 1000).toFixed(0)}K de flujo`,
      actions: [
        "Implementa cobro por domiciliación o cargo automático — es el estándar en despachos modernos",
        "Cobra al inicio del mes, no al final — el servicio contable es continuo",
        "Ofrece descuento del 5% por pago anticipado anual",
      ],
      benchmark: "El benchmark de días de cobro en despachos contables es 15-25 días",
    });
  }

  // Nomina
  if (nominaIngresoRatio > 60) {
    findings.push({
      id: "nomina-despacho",
      area: "rrhh",
      severity: nominaIngresoRatio > 70 ? "critico" : "precaucion",
      title: `Tu nómina del ${nominaIngresoRatio.toFixed(1)}% excede el rango saludable`,
      description: `Pagas $${(nomina / 1000).toFixed(0)}K de nómina sobre $${(ingresoMensual / 1000).toFixed(0)}K de ingreso. Cada empleado genera $${(ingresoPorEmpleado / 1000).toFixed(0)}K/mes.`,
      impact: `Reducir al 55% liberaría $${((nomina - ingresoMensual * 0.55) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Automatiza tareas repetitivas con software contable y herramientas de IA",
        "Evalúa si auxiliares pueden hacer trabajo que hoy hacen contadores titulados",
        "Incrementa precios a clientes que no se han ajustado en más de un año",
      ],
      benchmark: "El rango saludable de nómina en despachos contables es 45-60% del ingreso",
    });
  }

  // Ingreso por cliente
  findings.push({
    id: "ingreso-cliente-despacho",
    area: "ventas",
    severity: ingresoPorCliente < 4000 ? "precaucion" : "oportunidad",
    title: `Tu ingreso promedio por cliente es de $${(ingresoPorCliente / 1000).toFixed(1)}K/mes`,
    description: `Con ${clientes} clientes generando $${(ingresoMensual / 1000).toFixed(0)}K/mes en total. Hay oportunidad de incrementar este valor con servicios adicionales.`,
    impact: `Un incremento del 15% en ingreso por cliente = $${(ingresoMensual * 0.15 / 1000).toFixed(0)}K/mes más`,
    actions: [
      "Ofrece servicios de valor agregado: planeación fiscal, asesoría financiera, nóminas",
      "Revisa tu lista de precios — si no has subido en 2+ años, estás perdiendo margen por inflación",
      "Implementa paquetes escalonados (básico, intermedio, premium) para upselling natural",
    ],
    benchmark: "Los despachos rentables generan $5K-$10K/mes por cliente en promedio",
  });

  // Costo adquisicion
  if (costoAdquisicion > 3000) {
    findings.push({
      id: "costo-adquisicion-despacho",
      area: "marketing",
      severity: "precaucion",
      title: `Tu costo de $${costoAdquisicion.toFixed(0)} por cliente nuevo es alto`,
      description: `A $${(ingresoPorCliente / 1000).toFixed(1)}K/mes por cliente, necesitas ${Math.ceil(costoAdquisicion / ingresoPorCliente)} meses para recuperar la inversión de captación.`,
      impact: `Reducir a $1,500 ahorraría $${((costoAdquisicion - 1500) * (clientesPerdidos > 0 ? clientesPerdidos : 5) / 1000).toFixed(0)}K/año en captación`,
      actions: [
        "Los referidos son el canal #1 en despachos — implementa un programa formal de recomendaciones",
        "Alianzas con abogados, notarios y asesores que refieran clientes mutuamente",
        "Publica contenido fiscal educativo que atraiga prospectos orgánicamente",
      ],
      benchmark: "El costo de adquisición en despachos eficientes es $1,000-$3,000 por cliente",
    });
  }

  return {
    sectorId: "despachos-contables",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: diasCobro <= 30 ? "up" : "down", mainKPI: `${diasCobro} días de cobro` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: ingresoPorCliente > 5000 ? "up" : "stable", mainKPI: `$${(ingresoPorCliente / 1000).toFixed(1)}K/cliente/mes` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: clientesPorContador <= 25 ? "up" : "down", mainKPI: `${Math.round(clientesPorContador)} clientes/contador` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: retencion > 88 ? "up" : "down", mainKPI: `${retencion}% retención` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaIngresoRatio <= 60 ? "up" : "down", mainKPI: `Nómina: ${nominaIngresoRatio.toFixed(1)}% del ingreso` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: costoAdquisicion < 3000 ? "up" : "down", mainKPI: `$${costoAdquisicion.toFixed(0)} por cliente nuevo` },
    },
    findings,
    summary: `Tu despacho contable factura $${(ingresoMensual / 1000).toFixed(0)}K/mes con ${contadores} contadores y ${clientes} clientes activos. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu despacho está estable, pero hay oportunidades de crecimiento y eficiencia."}`,
  };
}

// ─── LOGISTICA ──────────────────────────────────────────────────────────────────

function generateLogisticaDiagnostic(
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  const ingresoMensual = Number(answers.ingreso_mensual) || 3000000;
  const vehiculos = Number(answers.vehiculos) || 15;
  const costoPorEntrega = Number(answers.costo_por_entrega) || 350;
  const utilizacionFlota = Number(answers.utilizacion_flota) || 72;
  const nomina = Number(answers.nomina_mensual) || 800000;
  const combustible = Number(answers.combustible_mensual) || 700000;
  const entregasTiempo = Number(answers.entregas_tiempo) || 85;
  const entregas = Number(answers.entregas_mes) || 3000;
  const gastosFijos = Number(answers.gastos_fijos) || 400000;
  const empleados = Number(answers.empleados) || 25;

  const ingresoPorVehiculo = ingresoMensual / vehiculos;
  const nominaIngresoRatio = (nomina / ingresoMensual) * 100;
  const combustibleIngresoRatio = (combustible / ingresoMensual) * 100;
  const ingresoPorEntrega = entregas > 0 ? ingresoMensual / entregas : 0;
  const margenPorEntrega = ingresoPorEntrega - costoPorEntrega;
  const entregasPorVehiculo = entregas / vehiculos;
  const vehiculosOciosos = Math.round(vehiculos * (1 - utilizacionFlota / 100));

  const finanzasScore = margenPorEntrega > 300 ? 8 : margenPorEntrega > 150 ? 6 : margenPorEntrega > 50 ? 4 : 2;
  const ventasScore = ingresoPorVehiculo > 250000 ? 8 : ingresoPorVehiculo > 180000 ? 6 : ingresoPorVehiculo > 100000 ? 4 : 2;
  const operacionesScore = utilizacionFlota >= 85 ? 8 : utilizacionFlota >= 75 ? 6 : utilizacionFlota >= 60 ? 4 : 2;
  const clientesScore = entregasTiempo >= 95 ? 8 : entregasTiempo >= 85 ? 6 : entregasTiempo >= 75 ? 4 : 2;
  const rrhhScore = nominaIngresoRatio < 25 ? 8 : nominaIngresoRatio < 30 ? 6 : nominaIngresoRatio < 38 ? 4 : 2;
  const marketingScore = combustibleIngresoRatio <= 20 ? 8 : combustibleIngresoRatio <= 25 ? 6 : combustibleIngresoRatio <= 30 ? 4 : 2;

  const findings: Finding[] = [];

  // Utilizacion flota
  if (utilizacionFlota < 75) {
    findings.push({
      id: "flota-ociosa",
      area: "operaciones",
      severity: utilizacionFlota < 60 ? "critico" : "precaucion",
      title: `Tu flota está al ${utilizacionFlota}% — ${vehiculosOciosos} vehículos están parados`,
      description: `Con ${vehiculos} vehículos al ${utilizacionFlota}% de utilización, tienes ${vehiculosOciosos} vehículos improductivos. Cada vehículo parado tiene costo de depreciación, seguro y mantenimiento.`,
      impact: `Subir al 85% activaría ${Math.round(vehiculos * 0.85) - Math.round(vehiculos * utilizacionFlota / 100)} vehículos más = ~$${((Math.round(vehiculos * 0.85) - Math.round(vehiculos * utilizacionFlota / 100)) * ingresoPorVehiculo / 1000).toFixed(0)}K/mes adicionales`,
      actions: [
        "Busca carga de retorno para rutas que regresan vacías — cada viaje vacío es dinero perdido",
        "Evalúa si conviene vender o rentar los vehículos menos utilizados para reducir costos fijos",
        "Implementa un sistema de planeación de rutas que optimice la asignación de vehículos",
      ],
      benchmark: "El benchmark de utilización de flota en logística es 75-90%",
    });
  }

  // Combustible
  if (combustibleIngresoRatio > 25) {
    findings.push({
      id: "combustible-alto",
      area: "finanzas",
      severity: combustibleIngresoRatio > 32 ? "critico" : "precaucion",
      title: `El combustible consume el ${combustibleIngresoRatio.toFixed(1)}% de tu ingreso: $${(combustible / 1000).toFixed(0)}K/mes`,
      description: `Con $${(combustible / 1000).toFixed(0)}K/mes en combustible sobre $${(ingresoMensual / 1000000).toFixed(1)}M de ingreso, estás por encima del rango saludable de 20-30%.`,
      impact: `Reducir al 22% ahorraría $${((combustible - ingresoMensual * 0.22) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Implementa monitoreo GPS y telemetría para detectar rutas ineficientes y excesos de velocidad",
        "Negocia contratos de combustible por volumen con estaciones de servicio",
        "Capacita operadores en conducción eficiente — puede reducir consumo 10-15%",
      ],
      benchmark: "El benchmark de combustible/ingreso en logística es 20-30%",
    });
  }

  // Costo por entrega
  findings.push({
    id: "costo-entrega",
    area: "finanzas",
    severity: margenPorEntrega < 100 ? "critico" : margenPorEntrega < 200 ? "precaucion" : "oportunidad",
    title: `Tu costo por entrega es $${costoPorEntrega} con un ingreso de $${ingresoPorEntrega.toFixed(0)} (margen: $${margenPorEntrega.toFixed(0)})`,
    description: `Con ${entregas} entregas/mes a $${costoPorEntrega} de costo y $${ingresoPorEntrega.toFixed(0)} de ingreso, tu margen por entrega es $${margenPorEntrega.toFixed(0)} (${(margenPorEntrega / ingresoPorEntrega * 100).toFixed(0)}%).`,
    impact: `Reducir el costo por entrega $50 = $${(entregas * 50 / 1000).toFixed(0)}K/mes de ahorro`,
    actions: [
      "Optimiza rutas para reducir kilómetros por entrega — usa software de ruteo",
      "Consolida entregas por zona geográfica para maximizar entregas por viaje",
      "Renegocia tarifas con clientes de bajo margen o establece mínimos de volumen",
    ],
    benchmark: "Las empresas de logística eficientes mantienen un margen del 25-40% por entrega",
  });

  // Nomina
  if (nominaIngresoRatio > 30) {
    findings.push({
      id: "nomina-logistica",
      area: "rrhh",
      severity: nominaIngresoRatio > 38 ? "critico" : "precaucion",
      title: `Tu nómina del ${nominaIngresoRatio.toFixed(1)}% está por encima del benchmark`,
      description: `Con ${empleados} empleados (incluyendo operadores) y $${(nomina / 1000).toFixed(0)}K de nómina sobre $${(ingresoMensual / 1000000).toFixed(1)}M de ingreso. Cada empleado genera $${(ingresoMensual / empleados / 1000).toFixed(0)}K/mes.`,
      impact: `Reducir al 25% liberaría $${((nomina - ingresoMensual * 0.25) / 1000).toFixed(0)}K/mes`,
      actions: [
        "Revisa si tienes personal administrativo en exceso vs operadores productivos",
        "Implementa compensación variable para operadores basada en entregas y eficiencia",
        "Evalúa si la tecnología (rastreo, facturación automática) puede reducir personal administrativo",
      ],
      benchmark: "El benchmark de nómina/ingreso en logística es 20-30%",
    });
  }

  // Entregas a tiempo
  if (entregasTiempo < 90) {
    findings.push({
      id: "entregas-puntuales",
      area: "clientes",
      severity: entregasTiempo < 80 ? "critico" : "precaucion",
      title: `Solo el ${entregasTiempo}% de tus entregas son a tiempo — ${Math.round(entregas * (1 - entregasTiempo / 100))} llegan tarde al mes`,
      description: `De ${entregas} entregas mensuales, ${Math.round(entregas * (1 - entregasTiempo / 100))} llegan tarde. En logística, la puntualidad es el diferenciador principal.`,
      impact: `Cada 1% de mejora en puntualidad = ${Math.round(entregas * 0.01)} entregas más a tiempo, lo que mejora retención de clientes`,
      actions: [
        "Identifica las causas de retraso más frecuentes: tráfico, carga tardía, fallas mecánicas",
        "Implementa un buffer de tiempo en la planeación de rutas para imprevistos",
        "Crea un programa de mantenimiento preventivo para reducir fallas mecánicas en ruta",
      ],
      benchmark: "El benchmark de entregas a tiempo en logística es 90-97%",
    });
  }

  // Ingreso por vehiculo
  findings.push({
    id: "ingreso-vehiculo",
    area: "ventas",
    severity: ingresoPorVehiculo < 150000 ? "precaucion" : "oportunidad",
    title: `Cada vehículo genera $${(ingresoPorVehiculo / 1000).toFixed(0)}K/mes (${Math.round(entregasPorVehiculo)} entregas)`,
    description: `Con ${vehiculos} vehículos facturando $${(ingresoMensual / 1000000).toFixed(1)}M en total, cada unidad produce $${(ingresoPorVehiculo / 1000).toFixed(0)}K/mes con ${Math.round(entregasPorVehiculo)} entregas promedio.`,
    impact: `Un incremento del 15% por vehículo = $${(ingresoMensual * 0.15 / 1000).toFixed(0)}K/mes más`,
    actions: [
      "Optimiza la capacidad de carga por viaje — muchos vehículos salen con espacio vacío",
      "Busca clientes en las zonas donde ya operas para llenar capacidad sin agregar kilómetros",
      "Evalúa si tu flota tiene el tamaño adecuado: vehículos más grandes pueden ser más eficientes por entrega",
    ],
    benchmark: "El benchmark de ingreso por vehículo en logística es $180K-$300K/mes",
  });

  return {
    sectorId: "logistica",
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: finanzasScore, status: getStatus(finanzasScore), trend: margenPorEntrega > 200 ? "up" : "down", mainKPI: `$${margenPorEntrega.toFixed(0)} margen/entrega` },
      ventas: { score: ventasScore, status: getStatus(ventasScore), trend: ingresoPorVehiculo > 180000 ? "up" : "down", mainKPI: `$${(ingresoPorVehiculo / 1000).toFixed(0)}K/vehículo/mes` },
      operaciones: { score: operacionesScore, status: getStatus(operacionesScore), trend: utilizacionFlota >= 75 ? "up" : "down", mainKPI: `${utilizacionFlota}% utilización flota` },
      clientes: { score: clientesScore, status: getStatus(clientesScore), trend: entregasTiempo >= 85 ? "up" : "down", mainKPI: `${entregasTiempo}% entregas a tiempo` },
      rrhh: { score: rrhhScore, status: getStatus(rrhhScore), trend: nominaIngresoRatio < 30 ? "up" : "down", mainKPI: `Nómina: ${nominaIngresoRatio.toFixed(1)}% del ingreso` },
      marketing: { score: marketingScore, status: getStatus(marketingScore), trend: combustibleIngresoRatio <= 25 ? "up" : "down", mainKPI: `Combustible: ${combustibleIngresoRatio.toFixed(1)}% del ingreso` },
    },
    findings,
    summary: `Tu empresa de logística factura $${(ingresoMensual / 1000000).toFixed(1)}M/mes con ${vehiculos} vehículos y ${entregas} entregas mensuales. ${findings.filter((f) => f.severity === "critico").length > 0 ? `Encontramos ${findings.filter((f) => f.severity === "critico").length} hallazgo(s) crítico(s) que requieren atención inmediata.` : "Tu operación logística está estable, pero hay oportunidades claras de optimización."}`,
  };
}

// ─── GENERIC FALLBACK ───────────────────────────────────────────────────────────

function generateGenericDiagnostic(
  sectorId: string,
  sectorName: string,
  answers: Record<string, string | number>
): DiagnosticResult {
  return {
    sectorId,
    sectorName,
    date: new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }),
    scores: {
      finanzas: { score: 5, status: "estable", trend: "stable", mainKPI: "Datos insuficientes" },
      ventas: { score: 5, status: "estable", trend: "stable", mainKPI: "Datos insuficientes" },
      operaciones: { score: 5, status: "estable", trend: "stable", mainKPI: "Datos insuficientes" },
      clientes: { score: 5, status: "estable", trend: "stable", mainKPI: "Datos insuficientes" },
      rrhh: { score: 5, status: "estable", trend: "stable", mainKPI: "Datos insuficientes" },
      marketing: { score: 5, status: "estable", trend: "stable", mainKPI: "Datos insuficientes" },
    },
    findings: [
      {
        id: "sector-pronto",
        area: "finanzas",
        severity: "oportunidad",
        title: "Este sector estará disponible muy pronto",
        description: "Estamos configurando las métricas y benchmarks específicos para tu giro.",
        impact: "Pronto tendrás un diagnóstico completo con datos de tu industria",
        actions: [
          "Regístrate para ser notificado cuando tu sector esté listo",
          "Mientras tanto, puedes usar las herramientas generales",
          "Contacta a nuestro equipo si quieres priorizar tu sector",
        ],
        benchmark: "Pronto disponible",
      },
    ],
    summary: "Este sector está en proceso de configuración. Pronto tendrás un diagnóstico completo.",
  };
}

export { getStatusLabel };
