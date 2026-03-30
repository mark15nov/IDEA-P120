"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { getSectorConfig } from "@/config/sectors";
import { AREAS } from "@/config/sectors/types";
import type { DiagnosticQuestion } from "@/config/sectors/types";

function getEncouragementMessage(progress: number, isLast: boolean): string | null {
  if (isLast) return "!Ultima pregunta! Tu diagnostico esta a un click.";
  if (progress >= 75) return "Casi listo. Estamos afinando tus alertas y herramientas.";
  if (progress >= 50) return "La mitad del camino. Tu IA ya esta aprendiendo de tu negocio.";
  if (progress >= 25) return "!Vas muy bien! Ya casi personalizamos tu dashboard...";
  return null;
}

export default function CuestionarioPage() {
  const params = useParams();
  const router = useRouter();
  const sectorId = params.sector as string;
  const config = getSectorConfig(sectorId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [inputValue, setInputValue] = useState("");
  const [direction, setDirection] = useState(1);
  const [started, setStarted] = useState(false);

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary text-lg mb-4">
            Este sector estara disponible pronto.
          </p>
          <button
            onClick={() => router.push("/diagnostico")}
            className="text-brand hover:underline"
          >
            ← Volver a seleccionar sector
          </button>
        </div>
      </div>
    );
  }

  const questions = config.questions;
  const question = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const isLast = currentIndex === questions.length - 1;

  // Get area config for current question
  const currentArea = AREAS.find((a) => a.key === question.area);
  const encouragement = getEncouragementMessage(progress, isLast);

  function handleNext() {
    if (!inputValue && question.type !== "select") return;

    const newAnswers = {
      ...answers,
      [question.id]:
        question.type === "number" ? Number(inputValue) : inputValue,
    };
    setAnswers(newAnswers);

    if (isLast) {
      // Save answers and navigate to analysis
      sessionStorage.setItem(
        `diagnostic_${sectorId}`,
        JSON.stringify(newAnswers)
      );
      router.push(`/diagnostico/${sectorId}/analizando`);
    } else {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
      setInputValue(
        answers[questions[currentIndex + 1]?.id]?.toString() || ""
      );
    }
  }

  function handleBack() {
    if (currentIndex === 0) {
      if (started) {
        setStarted(false);
        return;
      }
      router.push("/diagnostico");
      return;
    }
    setDirection(-1);
    setCurrentIndex((prev) => prev - 1);
    setInputValue(
      answers[questions[currentIndex - 1]?.id]?.toString() || ""
    );
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleNext();
    }
  }

  // Welcome screen before questions start
  if (!started) {
    return (
      <div className="min-h-screen flex flex-col bg-bg-primary">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4">
          <button
            onClick={() => router.push("/diagnostico")}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            ← Volver
          </button>
          <Logo size="sm" />
          <span className="w-16" />
        </div>

        {/* Welcome content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 max-w-2xl mx-auto w-full text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-[60px] block mb-6">{config.emoji}</span>

            <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
              Vamos a crear tu plataforma personalizada
            </h1>

            <p className="text-text-secondary text-lg mb-3 leading-relaxed">
              Responde {questions.length} preguntas rapidas y en menos de 5 minutos tendras un
              diagnostico completo de tu <span className="text-text-primary font-medium">{config.name.toLowerCase()}</span> con
              metricas reales, hallazgos priorizados y acciones concretas.
            </p>

            <p className="text-text-muted text-sm mb-10">
              Cada respuesta personaliza tu experiencia — desde el dashboard hasta las alertas y herramientas.
            </p>

            <motion.button
              onClick={() => setStarted(true)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-10 py-4 bg-brand hover:bg-brand-dark text-white text-lg font-semibold rounded-3xl transition-colors shadow-lg shadow-brand/20"
            >
              Empezar mi diagnostico →
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 z-50" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
        <motion.div
          className="h-full bg-brand"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {/* Encouragement message below progress bar */}
      <AnimatePresence mode="wait">
        {encouragement && (
          <motion.div
            key={encouragement}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-1 left-0 right-0 z-40 text-center py-2"
          >
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-medium bg-brand/10 text-brand border border-brand/20">
              {encouragement}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 mt-6">
        <button onClick={handleBack} className="text-text-secondary hover:text-text-primary transition-colors">
          ← Atras
        </button>
        <Logo size="sm" />
        <span className="text-text-muted text-sm">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={question.id}
            custom={direction}
            initial={{ opacity: 0, y: direction * 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: direction * -40 }}
            transition={{ duration: 0.3 }}
            className="w-full text-center"
          >
            {/* Question header: number + area indicator */}
            <div className="mb-6">
              <span className="text-text-muted text-sm block mb-2">
                Pregunta {currentIndex + 1} de {questions.length}
              </span>
              {currentArea && (
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: currentArea.color + "18",
                    color: currentArea.color,
                    border: `1px solid ${currentArea.color}30`,
                  }}
                >
                  {currentArea.icon} {currentArea.name}
                </span>
              )}
            </div>

            <h2 className="text-2xl md:text-3xl font-bold mb-8 tracking-tight">
              {question.question}
            </h2>

            {/* Input */}
            <div className="max-w-md mx-auto">
              {question.type === "select" ? (
                <div className="space-y-3">
                  {question.options?.map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        setInputValue(option);
                        const newAnswers = { ...answers, [question.id]: option };
                        setAnswers(newAnswers);
                        if (isLast) {
                          sessionStorage.setItem(
                            `diagnostic_${sectorId}`,
                            JSON.stringify(newAnswers)
                          );
                          router.push(`/diagnostico/${sectorId}/analizando`);
                        } else {
                          setDirection(1);
                          setCurrentIndex((prev) => prev + 1);
                          setInputValue("");
                        }
                      }}
                      className={`w-full p-4 rounded-xl text-left transition-all duration-200 border ${
                        inputValue === option
                          ? "border-brand bg-brand/10 text-text-primary"
                          : "border-border-subtle bg-white/5 text-text-secondary hover:border-border-medium hover:bg-white/10"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="relative">
                  {question.prefix && (
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-xl font-mono">
                      {question.prefix}
                    </span>
                  )}
                  <input
                    type={question.type === "number" ? "number" : "text"}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={question.placeholder}
                    autoFocus
                    className={`w-full input-glass rounded-xl p-4 text-xl text-center font-mono text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 transition-all ${
                      question.prefix ? "pl-10" : ""
                    } ${question.suffix ? "pr-16" : ""}`}
                  />
                  {question.suffix && (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted text-sm">
                      {question.suffix}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Next button (only for non-select) */}
            {question.type !== "select" && (
              <motion.button
                onClick={handleNext}
                disabled={!inputValue}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-8 px-8 py-3 bg-brand text-white font-semibold rounded-3xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-brand-light transition-colors"
              >
                {isLast ? "Ver mi diagnostico personalizado ✨" : "Siguiente"}
              </motion.button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
