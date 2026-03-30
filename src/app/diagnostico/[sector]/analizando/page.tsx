"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { AREAS } from "@/config/sectors/types";
import { getSectorConfig } from "@/config/sectors";
import { generateMockDiagnostic } from "@/lib/diagnostic-engine";

const ANALYSIS_STEPS = [
  { area: "finanzas", text: "Analizando tu flujo de caja..." },
  { area: "ventas", text: "Evaluando tus ventas..." },
  { area: "operaciones", text: "Revisando tu operación..." },
  { area: "clientes", text: "Analizando tu cartera de clientes..." },
  { area: "rrhh", text: "Evaluando tu estructura de personal..." },
  { area: "marketing", text: "Calculando tu ROI de marketing..." },
];

export default function AnalizandoPage() {
  const params = useParams();
  const router = useRouter();
  const sectorId = params.sector as string;
  const config = getSectorConfig(sectorId);

  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Get answers from session storage
    const stored = sessionStorage.getItem(`diagnostic_${sectorId}`);
    if (!stored) {
      router.push(`/diagnostico/${sectorId}`);
      return;
    }

    const answers = JSON.parse(stored);

    // Animate through steps
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= ANALYSIS_STEPS.length - 1) {
          clearInterval(stepInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 800);

    // Progress bar
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    // Generate diagnostic and navigate
    const timer = setTimeout(() => {
      const result = generateMockDiagnostic(
        sectorId,
        config?.name || sectorId,
        answers
      );
      sessionStorage.setItem(
        `diagnostic_result_${sectorId}`,
        JSON.stringify(result)
      );
      router.push(`/diagnostico/${sectorId}/resultado`);
    }, 5500);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
      clearTimeout(timer);
    };
  }, [sectorId, router, config?.name]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg-primary px-4">
      <Logo size="md" />

      {/* Orbital animation */}
      <div className="relative w-64 h-64 my-12">
        {/* Center pulse */}
        <motion.div
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-brand/20"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.2, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <div className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-brand/40" />

        {/* Area dots orbiting */}
        {AREAS.map((area, index) => {
          const angle = (index * 60 - 90) * (Math.PI / 180);
          const radius = 100;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const isActive =
            currentStep >= ANALYSIS_STEPS.findIndex((s) => s.area === area.key);

          return (
            <motion.div
              key={area.key}
              className="absolute left-1/2 top-1/2 flex items-center justify-center"
              style={{ x: x - 16, y: y - 16 }}
              initial={{ opacity: 0.3 }}
              animate={{
                opacity: isActive ? 1 : 0.3,
                scale: isActive ? [1, 1.2, 1] : 1,
              }}
              transition={{ duration: 0.5 }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                style={{
                  backgroundColor: isActive ? area.color + "30" : "rgba(255,255,255,0.1)",
                  border: `2px solid ${isActive ? area.color : "rgba(255,255,255,0.15)"}`,
                }}
              >
                {area.icon}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Current step text */}
      <motion.p
        key={currentStep}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="text-text-secondary text-lg mb-8"
      >
        {ANALYSIS_STEPS[currentStep]?.text}
      </motion.p>

      {/* Progress bar */}
      <div className="w-64 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
        <motion.div
          className="h-full bg-brand rounded-full"
          style={{ width: `${progress}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
    </div>
  );
}
