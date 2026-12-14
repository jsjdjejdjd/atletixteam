import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard-shell";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthContext();

  if (!ctx) redirect("/login");

  const { nombre, apellido, rol } = ctx.profile;

  const nombreCompleto = [nombre, apellido].filter(Boolean).join(" ");

  return (
    <DashboardShell rol={rol ?? "alumno"} nombre={nombreCompleto || "usuario"}>
      <PwaRegister />
      {children}
    </DashboardShell>
  );
}