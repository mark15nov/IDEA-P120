"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { useSector } from "@/lib/sector-context";

const NAV_ITEMS = [
  { href: "/dashboard", icon: "📊", label: "Dashboard" },
  { href: "/dashboard/alertas", icon: "🔔", label: "Alertas", badge: 3 },
  { href: "/dashboard/chat", icon: "💬", label: "Chat IA" },
  { href: "/dashboard/datos", icon: "📁", label: "Mis Datos" },
  { href: "/dashboard/herramientas", icon: "🧰", label: "Herramientas" },
  { href: "/dashboard/reportes", icon: "📋", label: "Reportes" },
  { href: "/dashboard/configuracion", icon: "⚙️", label: "Configuración" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { config } = useSector();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col glass-strong border-r border-border-subtle h-screen sticky top-0">
        <div className="p-5 border-b border-border-subtle">
          <Logo size="sm" />
        </div>

        {/* Business info */}
        <div className="p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand/15 flex items-center justify-center text-sm">
              {config.emoji}
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">Mi Negocio</p>
              <p className="text-xs text-text-muted">{config.name}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-brand/15 text-brand font-medium"
                    : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="w-5 h-5 rounded-full bg-brand text-white text-xs flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Plan */}
        <div className="p-4 border-t border-border-subtle">
          <div className="text-xs text-text-muted mb-2">Plan actual</div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-primary">Free</span>
            <Link
              href="/dashboard/configuracion"
              className="text-xs text-brand hover:underline"
            >
              Upgrade
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass-strong border-t border-border-subtle z-50">
        <div className="flex justify-around py-2">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 text-xs ${
                  isActive ? "text-brand" : "text-text-muted"
                }`}
              >
                <span className="text-lg relative">
                  {item.icon}
                  {item.badge && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-brand text-white text-[8px] flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
