"use client";

import { Sidebar } from "@/components/dashboard/Sidebar";
import { SectorProvider } from "@/lib/sector-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SectorProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 overflow-auto pb-20 lg:pb-0">{children}</main>
      </div>
    </SectorProvider>
  );
}
