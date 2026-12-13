"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizarCodigo } from "@/lib/cupones";

async function esAdmin(): Promise<boolean> {
  const { profile } = await requireProfile();
  return profile.rol === "admin";
}

function numero(valor: FormDataEntryValue | null): number {
  return Number(String(valor ?? "").replace(",", "."));
}

export async function crearCupon(formData: FormData) {
  if (!(await esAdmin())) return;

  const codigo = normalizarCodigo(String(formData.get("codigo") ?? ""));
  if (!/^[A-Z0-9_-]{3,24}$/.test(codigo)) return;

  const tipo = String(formData.get("tipo") ?? "porcentaje");
  if (tipo !== "porcentaje" && tipo !== "monto") return;

  const valor = numero(formData.get("valor"));
  if (!Number.isFinite(valor) || valor <= 0) return;
  if (tipo === "porcentaje" && valor > 100) return;

  const minimo = Math.max(0, numero(formData.get("minimo")) || 0);

  const usosRaw = String(formData.get("usos_maximos") ?? "").trim();
  const usosMaximos = usosRaw ? Math.trunc(numero(usosRaw)) : null;
  if (usosMaximos !== null && (!Number.isFinite(usosMaximos) || usosMaximos < 1)) {
    return;
  }

  const expiraRaw = String(formData.get("expira") ?? "").trim();
  const expiraAt = expiraRaw
    ? new Date(`${expiraRaw}T23:59:59`).toISOString()
    : null;

  const admin = createAdminClient();
  const { data: existente } = await admin
    .from("coupons")
    .select("id")
    .eq("codigo", codigo)
    .maybeSingle();

  if (existente) return;

  await admin.from("coupons").insert({
    codigo,
    tipo,
    valor,
    minimo_subtotal: minimo,
    usos_maximos: usosMaximos,
    expira_at: expiraAt,
    activo: true,
  });

  revalidatePath("/entrenador/cupones");
}

export async function alternarCupon(formData: FormData) {
  if (!(await esAdmin())) return;

  const id = String(formData.get("id") ?? "");
  const activo = String(formData.get("activo") ?? "") === "true";
  if (!id) return;

  const admin = createAdminClient();
  await admin.from("coupons").update({ activo: !activo }).eq("id", id);
  revalidatePath("/entrenador/cupones");
}

export async function borrarCupon(formData: FormData) {
  if (!(await esAdmin())) return;

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const admin = createAdminClient();
  await admin.from("coupons").delete().eq("id", id);
  revalidatePath("/entrenador/cupones");
}
