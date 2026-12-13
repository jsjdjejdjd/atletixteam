"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const ESTADOS = [
  "pendiente_pago",
  "pagado",
  "preparando",
  "enviado",
  "entregado",
  "cancelado",
] as const;

export async function cambiarEstadoPedido(formData: FormData) {
  const { profile } = await requireProfile();
  if (profile.rol !== "admin") return;

  const id = String(formData.get("id") ?? "");
  const estado = String(formData.get("estado") ?? "");
  if (!id || !ESTADOS.includes(estado as (typeof ESTADOS)[number])) return;

  const admin = createAdminClient();
  await admin.from("orders").update({ estado }).eq("id", id);

  revalidatePath("/entrenador/pedidos");
  revalidatePath("/alumno/compras");
  revalidatePath(`/suplementos/pedido/${id}`);
}
