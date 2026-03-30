"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { SECTORS_INDEX } from "@/config/sectors/types";
import { isSectorAvailable } from "@/config/sectors";

export default function DiagnosticoPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen pattern-bg flex flex-col items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12 text-center"
      >
        <Logo size="lg" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-center mb-12 max-w-2xl"
      >
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          ¿En qué sector está tu negocio?
        </h1>
        <p className="text-text-secondary text-lg">
          Selecciona tu giro. En 5 minutos te decimos exactamente dónde estás
          perdiendo dinero.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-6xl w-full"
      >
        {SECTORS_INDEX.map((sector, index) => {
          const available = isSectorAvailable(sector.id);
          return (
            <motion.button
              key={sector.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push(`/diagnostico/${sector.id}`)}
              className={`glass-card glass-card-hover rounded-xl p-6 text-left transition-all duration-300 cursor-pointer group ${
                !available ? "opacity-60" : ""
              }`}
            >
              <span className="text-4xl mb-3 block">{sector.emoji}</span>
              <h3 className="text-lg font-semibold mb-1 group-hover:text-brand transition-colors">
                {sector.name}
              </h3>
              <p className="text-text-secondary text-sm">{sector.description}</p>
              {!available && (
                <span className="inline-block mt-2 text-xs text-text-muted bg-white/5 border border-border-subtle px-2 py-1 rounded-md">
                  Próximamente
                </span>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="mt-12 text-text-muted text-sm"
      >
        Ya tenemos configuraciones para 12 sectores. El tuyo incluido.
      </motion.p>
    </div>
  );
}
