import { createAdminClient } from "@/lib/supabase/admin";
import { descuentoDeCupon, formatearPrecio, type CuponAplicado } from "@/lib/tienda";

export type CuponRow = {
  id: string;
  codigo: string;
  tipo: "porcentaje" | "monto";
  valor: number;
  activo: boolean;
  minimo_subtotal: number;
  usos_maximos: number | null;
  usos: number;
  expira_at: string | null;
};

/** Devuelve el motivo por el que el cupón no sirve, o null si es válido. */
export function motivoCuponInvalido(
  cupon: CuponRow | null,
  subtotal: number,
): string | null {
  if (!cupon) return "El código no existe.";
  if (!cupon.activo) return "El cupón no está activo.";
  if (cupon.expira_at && new Date(cupon.expira_at).getTime() < Date.now()) {
    return "El cupón venció.";
  }
  if (cupon.usos_maximos != null && cupon.usos >= cupon.usos_maximos) {
    return "El cupón alcanzó su límite de usos.";
  }
  if (subtotal < Number(cupon.minimo_subtotal)) {
    return `El mínimo para este cupón es ${formatearPrecio(Number(cupon.minimo_subtotal))}.`;
  }
  return null;
}

export function normalizarCodigo(codigo: string): string {
  return codigo.trim().toUpperCase().replace(/\s+/g, "");
}

export async function buscarCupon(codigo: string): Promise<CuponRow | null> {
  const limpio = normalizarCodigo(codigo);
  if (!limpio) return null;

  const admin = createAdminClient();
  const { data } = await admin
    .from("coupons")
    .select(
      "id, codigo, tipo, valor, activo, minimo_subtotal, usos_maximos, usos, expira_at",
    )
    .eq("codigo", limpio)
    .maybeSingle<CuponRow>();

  return data ?? null;
}

export type ValidacionCupon =
  | {
      ok: true;
      cupon: CuponAplicado;
      cuponId: string;
      descuento: number;
    }
  | { ok: false; error: string };

export async function validarCuponParaSubtotal(
  codigo: string,
  subtotal: number,
): Promise<ValidacionCupon> {
  const cupon = await buscarCupon(codigo);
  const motivo = motivoCuponInvalido(cupon, subtotal);
  if (!cupon || motivo) {
    return { ok: false, error: motivo ?? "Cupón inválido." };
  }

  const aplicado: CuponAplicado = {
    codigo: cupon.codigo,
    tipo: cupon.tipo,
    valor: Number(cupon.valor),
    minimoSubtotal: Number(cupon.minimo_subtotal),
  };

  return {
    ok: true,
    cupon: aplicado,
    cuponId: cupon.id,
    descuento: descuentoDeCupon(subtotal, aplicado),
  };
}

export async function sumarUsoCupon(cuponId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("coupons")
    .select("usos")
    .eq("id", cuponId)
    .maybeSingle<{ usos: number }>();
  if (!data) return;
  await admin
    .from("coupons")
    .update({ usos: Number(data.usos) + 1 })
    .eq("id", cuponId);
}
