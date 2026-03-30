"use client";

import { motion } from "framer-motion";
import { useSector } from "@/lib/sector-context";
import { AREAS } from "@/config/sectors/types";

export default function ConfiguracionPage() {
  const { config } = useSector();

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary">Configuraci&oacute;n</h1>
      </motion.div>

      {/* Business Profile */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-8">
        <h2 className="text-lg font-semibold mb-4 text-text-primary">Perfil del negocio</h2>
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div>
            <label className="text-sm text-text-secondary block mb-1">Nombre del negocio</label>
            <input type="text" defaultValue={`Mi ${config.name}`} className="input-glass rounded-lg px-4 py-2.5 text-sm w-full" />
          </div>
          <div>
            <label className="text-sm text-text-secondary block mb-1">Sector</label>
            <div className="flex items-center gap-2 bg-white/[0.08] border border-border-subtle rounded-lg px-4 py-2.5 backdrop-blur-sm">
              <span>{config.emoji}</span>
              <span className="text-text-primary text-sm">{config.name}</span>
            </div>
          </div>
          <div>
            <label className="text-sm text-text-secondary block mb-1">Email</label>
            <input type="email" defaultValue="usuario@negocio.mx" className="input-glass rounded-lg px-4 py-2.5 text-sm w-full" />
          </div>
          <button className="px-5 py-2 bg-brand text-white rounded-xl text-sm font-medium hover:bg-brand-dark transition-colors">
            Guardar cambios
          </button>
        </div>
      </motion.section>

      {/* Plan */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
        <h2 className="text-lg font-semibold mb-4 text-text-primary">Plan actual</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Free */}
          <div className="glass-card rounded-xl p-5 border-2 border-brand">
            <p className="text-sm font-semibold text-brand mb-1">Free</p>
            <p className="text-2xl font-bold text-text-primary mb-3">$0</p>
            <ul className="space-y-1.5 text-xs text-text-secondary mb-4">
              <li>&#10003; Diagn&oacute;stico completo</li>
              <li>&#10003; Dashboard con scorecard</li>
              <li>&#10003; 3 consultas IA/mes</li>
              <li>&#10003; 1 reporte semanal b&aacute;sico</li>
            </ul>
            <button disabled className="w-full py-2 bg-white/10 text-text-muted rounded-lg text-sm">Plan actual</button>
          </div>

          {/* Starter */}
          <div className="glass-card rounded-xl p-5">
            <p className="text-sm font-semibold text-text-primary mb-1">Starter</p>
            <p className="text-2xl font-bold text-text-primary mb-1">$399<span className="text-sm font-normal text-text-muted">/mes</span></p>
            <ul className="space-y-1.5 text-xs text-text-secondary mb-4">
              <li>&#10003; Todo Free +</li>
              <li>&#10003; Alertas en 6 &aacute;reas</li>
              <li>&#10003; 5 consultas IA/mes</li>
              <li>&#10003; Input manual + Excel</li>
              <li>&#10003; 3 herramientas de {config.name}</li>
            </ul>
            <button className="w-full py-2 bg-brand text-white rounded-lg text-sm font-medium hover:bg-brand-dark transition-colors">
              Empezar Starter
            </button>
          </div>

          {/* Pro */}
          <div className="glass-card rounded-xl p-5 relative overflow-hidden">
            <span className="absolute top-3 right-3 px-2 py-0.5 bg-brand/15 text-brand text-[10px] rounded-md font-medium">M&aacute;s popular</span>
            <p className="text-sm font-semibold text-text-primary mb-1">Pro</p>
            <p className="text-2xl font-bold text-text-primary mb-1">$999<span className="text-sm font-normal text-text-muted">/mes</span></p>
            <ul className="space-y-1.5 text-xs text-text-secondary mb-4">
              <li>&#10003; Todo Starter +</li>
              <li>&#10003; IA ilimitada</li>
              <li>&#10003; Google Sheets</li>
              <li>&#10003; Benchmarks de {config.name}</li>
              <li>&#10003; TODAS las herramientas</li>
              <li>&#10003; Reportes PDF</li>
              <li>&#10003; Hasta 3 usuarios</li>
            </ul>
            <button className="w-full py-2 bg-brand text-white rounded-lg text-sm font-medium hover:bg-brand-dark transition-colors shadow-lg shadow-brand/20">
              Empezar Pro
            </button>
          </div>
        </div>
      </motion.section>

      {/* Alert preferences */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-lg font-semibold mb-4 text-text-primary">Preferencias de alertas</h2>
        <div className="glass-card rounded-xl p-6 space-y-4">
          {AREAS.map((area) => (
            <div key={area.key} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span style={{ color: area.color }}>{area.icon}</span>
                <span className="text-sm text-text-primary">{area.name}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-9 h-5 bg-white/15 rounded-full peer peer-checked:bg-brand after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4 after:shadow-sm" />
              </label>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
