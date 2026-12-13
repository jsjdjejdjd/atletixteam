import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  estadoDesdePago,
  firmaWebhookValida,
  mpConfigurado,
  obtenerPagoMP,
} from "@/lib/mercadopago";

export const runtime = "nodejs";

type CuerpoWebhook = {
  type?: string;
  topic?: string;
  action?: string;
  data?: { id?: string | number };
};

export async function POST(request: Request) {
  try {
    if (!mpConfigurado()) {
      return NextResponse.json({ ok: true, ignorado: "sin_credenciales" });
    }

    const url = new URL(request.url);
    let cuerpo: CuerpoWebhook = {};
    try {
      cuerpo = (await request.json()) as CuerpoWebhook;
    } catch {
      // MercadoPago también puede avisar por query string.
    }

    const tipo =
      cuerpo.type ??
      cuerpo.topic ??
      url.searchParams.get("type") ??
      url.searchParams.get("topic");
    const dataId =
      cuerpo.data?.id ??
      url.searchParams.get("data.id") ??
      url.searchParams.get("id");

    if (tipo !== "payment" || !dataId) {
      return NextResponse.json({ ok: true, ignorado: "sin_pago" });
    }

    if (!firmaWebhookValida(request.headers, String(dataId))) {
      return NextResponse.json({ ok: false, error: "firma_invalida" }, { status: 401 });
    }

    // Siempre consultamos el pago a la API oficial: el body no se confía.
    const pago = await obtenerPagoMP(String(dataId));
    if (!pago?.external_reference) {
      return NextResponse.json({ ok: true, ignorado: "pago_sin_pedido" });
    }

    const admin = createAdminClient();
    const { data: pedido } = await admin
      .from("orders")
      .select("id, estado, total")
      .eq("id", pago.external_reference)
      .maybeSingle<{ id: string; estado: string; total: number }>();

    if (!pedido) {
      return NextResponse.json({ ok: true, ignorado: "pedido_inexistente" });
    }

    // Verificación de monto: evita acreditar un pedido con un pago menor.
    if (
      pago.status === "approved" &&
      pago.transaction_amount != null &&
      Math.abs(Number(pedido.total) - Number(pago.transaction_amount)) > 1
    ) {
      console.error("MercadoPago: monto no coincide", {
        pedido: pedido.id,
        esperado: pedido.total,
        recibido: pago.transaction_amount,
      });
      return NextResponse.json({ ok: false, error: "monto_no_coincide" }, { status: 409 });
    }

    const nuevoEstado = estadoDesdePago(pago.status);
    let estado = pedido.estado;

    if (nuevoEstado === "pagado") {
      estado = "pagado";
    } else if (nuevoEstado === "cancelado" && pedido.estado === "pendiente_pago") {
      estado = "cancelado";
    }

    await admin
      .from("orders")
      .update({
        estado,
        mp_payment_id: String(pago.id),
        mp_status: pago.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pedido.id);

    return NextResponse.json({ ok: true, estado });
  } catch (e) {
    console.error("Webhook MercadoPago error", e);
    // 500 para que MercadoPago reintente la notificación.
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, servicio: "mercadopago-webhook" });
}
