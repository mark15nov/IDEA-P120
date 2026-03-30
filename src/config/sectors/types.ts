export interface DiagnosticQuestion {
  id: string;
  question: string;
  type: "number" | "text" | "select" | "multi-select";
  placeholder?: string;
  options?: string[];
  suffix?: string;
  prefix?: string;
  area: AreaKey;
}

export type AreaKey =
  | "finanzas"
  | "ventas"
  | "operaciones"
  | "clientes"
  | "rrhh"
  | "marketing";

export interface AreaConfig {
  key: AreaKey;
  name: string;
  icon: string;
  color: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  role: string; // IA personality for chat
}

export interface KPIConfig {
  id: string;
  name: string;
  area: AreaKey;
  format: "currency" | "percentage" | "number" | "days";
  benchmarkMin?: number;
  benchmarkMax?: number;
  higherIsBetter: boolean;
}

export interface AlertRule {
  id: string;
  area: AreaKey;
  condition: string;
  severity: "critico" | "precaucion" | "oportunidad";
  title: string;
  description: string;
}

export interface SectorConfig {
  id: string;
  name: string;
  emoji: string;
  description: string;
  questions: DiagnosticQuestion[];
  kpis: KPIConfig[];
  alertRules: AlertRule[];
  benchmarks: Record<string, { min: number; max: number; unit: string }>;
  tools: {
    id: string;
    name: string;
    description: string;
    area: AreaKey;
    type: "calculadora" | "template" | "checklist" | "script" | "tracker";
    plan: "free" | "starter" | "pro";
  }[];
}

export const AREAS: AreaConfig[] = [
  {
    key: "finanzas",
    name: "Finanzas",
    icon: "💰",
    color: "#ef4444",
    colorClass: "text-area-finanzas",
    bgClass: "bg-area-finanzas",
    borderClass: "border-area-finanzas",
    role: "CFO — Director Financiero",
  },
  {
    key: "ventas",
    name: "Ventas",
    icon: "📈",
    color: "#f59e0b",
    colorClass: "text-area-ventas",
    bgClass: "bg-area-ventas",
    borderClass: "border-area-ventas",
    role: "Director Comercial",
  },
  {
    key: "operaciones",
    name: "Operaciones",
    icon: "⚙️",
    color: "#f97316",
    colorClass: "text-area-operaciones",
    bgClass: "bg-area-operaciones",
    borderClass: "border-area-operaciones",
    role: "COO — Director de Operaciones",
  },
  {
    key: "clientes",
    name: "Clientes",
    icon: "🤝",
    color: "#10b981",
    colorClass: "text-area-clientes",
    bgClass: "bg-area-clientes",
    borderClass: "border-area-clientes",
    role: "Director de Experiencia del Cliente",
  },
  {
    key: "rrhh",
    name: "RRHH",
    icon: "👥",
    color: "#3b82f6",
    colorClass: "text-area-rrhh",
    bgClass: "bg-area-rrhh",
    borderClass: "border-area-rrhh",
    role: "Director de Capital Humano",
  },
  {
    key: "marketing",
    name: "Marketing",
    icon: "📣",
    color: "#8b5cf6",
    colorClass: "text-area-marketing",
    bgClass: "bg-area-marketing",
    borderClass: "border-area-marketing",
    role: "CMO — Director de Marketing",
  },
];

export const SECTORS_INDEX: {
  id: string;
  name: string;
  emoji: string;
  description: string;
}[] = [
  {
    id: "automotriz",
    name: "Automotriz",
    emoji: "🚗",
    description: "Agencias, grupos automotrices, distribuidores de vehículos",
  },
  {
    id: "construccion",
    name: "Construcción",
    emoji: "🏗️",
    description: "Constructoras, desarrolladores, contratistas",
  },
  {
    id: "restaurantes",
    name: "Restaurantes",
    emoji: "🍽️",
    description: "Restaurantes, cafeterías, dark kitchens, bares",
  },
  {
    id: "distribuidores",
    name: "Distribuidores",
    emoji: "📦",
    description: "Distribuidores, mayoristas, comercializadores",
  },
  {
    id: "clinicas",
    name: "Clínicas",
    emoji: "🏥",
    description: "Clínicas, consultorios, laboratorios",
  },
  {
    id: "retail",
    name: "Retail",
    emoji: "🛍️",
    description: "Tiendas físicas, boutiques, cadenas pequeñas",
  },
  {
    id: "servicios",
    name: "Servicios Profesionales",
    emoji: "💼",
    description: "Despachos, consultoras, agencias",
  },
  {
    id: "inmobiliarias",
    name: "Inmobiliarias",
    emoji: "🏠",
    description: "Desarrollos, brokers, administradoras",
  },
  {
    id: "escuelas",
    name: "Escuelas Privadas",
    emoji: "🎓",
    description: "Colegios, academias, centros de capacitación",
  },
  {
    id: "agencias-marketing",
    name: "Agencias de Marketing",
    emoji: "📢",
    description: "Agencias digitales, creativas, de medios",
  },
  {
    id: "despachos-contables",
    name: "Despachos Contables",
    emoji: "📊",
    description: "Contadores, fiscalistas, outsourcing contable",
  },
  {
    id: "logistica",
    name: "Logística",
    emoji: "🚛",
    description: "Transportistas, almacenes, fulfillment, mensajería",
  },
];
