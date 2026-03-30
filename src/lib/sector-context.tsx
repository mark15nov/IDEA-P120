"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { getSectorConfig } from "@/config/sectors";
import type { SectorConfig } from "@/config/sectors/types";

interface SectorContextValue {
  sectorId: string;
  config: SectorConfig;
  setSectorId: (id: string) => void;
  answers: Record<string, string | number>;
}

const SectorContext = createContext<SectorContextValue | null>(null);

export function SectorProvider({ children }: { children: ReactNode }) {
  const [sectorId, setSectorIdState] = useState("automotriz");
  const [answers, setAnswers] = useState<Record<string, string | number>>({});

  // On mount, load from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem("profit120_sector");
    if (stored) {
      setSectorIdState(stored);
    }
    // Load answers for the sector
    const storedAnswers = sessionStorage.getItem(
      `diagnostic_${stored || "automotriz"}`
    );
    if (storedAnswers) {
      try {
        setAnswers(JSON.parse(storedAnswers));
      } catch {}
    }
  }, []);

  function setSectorId(id: string) {
    setSectorIdState(id);
    sessionStorage.setItem("profit120_sector", id);
    // Load answers for the new sector
    const storedAnswers = sessionStorage.getItem(`diagnostic_${id}`);
    if (storedAnswers) {
      try {
        setAnswers(JSON.parse(storedAnswers));
      } catch {}
    } else {
      setAnswers({});
    }
  }

  const config = getSectorConfig(sectorId) || getSectorConfig("automotriz")!;

  return (
    <SectorContext.Provider value={{ sectorId, config, setSectorId, answers }}>
      {children}
    </SectorContext.Provider>
  );
}

export function useSector(): SectorContextValue {
  const ctx = useContext(SectorContext);
  if (!ctx) {
    throw new Error("useSector must be used within SectorProvider");
  }
  return ctx;
}
