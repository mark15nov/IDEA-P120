import { SectorConfig, SECTORS_INDEX } from "./types";
import { automotriz } from "./automotriz";
import { construccion } from "./construccion";
import { restaurantes } from "./restaurantes";
import { distribuidores } from "./distribuidores";
import { clinicas } from "./clinicas";
import { retail } from "./retail";
import { servicios } from "./servicios";
import { inmobiliarias } from "./inmobiliarias";
import { escuelas } from "./escuelas";
import { agenciasMarketing } from "./agencias-marketing";
import { despachosContables } from "./despachos-contables";
import { logistica } from "./logistica";

const sectorConfigs: Record<string, SectorConfig> = {
  automotriz,
  construccion,
  restaurantes,
  distribuidores,
  clinicas,
  retail,
  servicios,
  inmobiliarias,
  escuelas,
  "agencias-marketing": agenciasMarketing,
  "despachos-contables": despachosContables,
  logistica,
};

export function getSectorConfig(sectorId: string): SectorConfig | null {
  return sectorConfigs[sectorId] ?? null;
}

export function getAllSectors() {
  return SECTORS_INDEX;
}

export function isSectorAvailable(sectorId: string): boolean {
  return sectorId in sectorConfigs;
}

export { SECTORS_INDEX, AREAS } from "./types";
export type { SectorConfig, AreaKey, DiagnosticQuestion } from "./types";
