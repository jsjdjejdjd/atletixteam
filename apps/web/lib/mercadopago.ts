import { createHmac, timingSafeEqual } from "node:crypto";

const MP_API = "https://api.mercadopago.com";

export function mpConfigurado(): boolean {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

export function siteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_VERCEL_URL ||
    "https://www.atletix.online";
  const conProtocolo = raw.startsWith("http") ? raw : `https://${raw}`;
  return conProtocolo.replace(/\/+$/, "");
}

function accessToken(): string {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) throw new Error("Falta MERCADOPAGO_ACCESS_TOKEN.");
  return token;
}

export type PreferenciaMP = {
  id: string;
  init_point: string;
  sandbox_init_point?: string;
};

export async function crearPreferenciaMP(params: {
  orderId: string;
  numero: number | string;
  titulo: string;
  descripcion?: string;
  total: number;
  nombre: string;
  email?: string | null;
}): Promise<PreferenciaMP> {
  const base = siteUrl();
  const esHttps = base.startsWith("https://");

  const body = {
    items: [
      {
        id: String(params.numero),
        title: params.titulo,
        description: params.descripcion?.slice(0, 250),
        quantity: 1,
        currency_id: "ARS",
        unit_price: Math.round(params.total),
      },
    ],
    payer: {
      name: params.nombre,
      ...(params.email ? { email: params.email } : {}),
    },
    external_reference: params.orderId,
    notification_url: `${base}/api/mercadopago/webhook`,
    back_urls: {
      success: `${base}/suplementos/pedido/${params.orderId}?pago=success`,
      failure: `${base}/suplementos/pedido/${params.orderId}?pago=failure`,
      pending: `${base}/suplementos/pedido/${params.orderId}?pago=pending`,
    },
    ...(esHttps ? { auto_return: "approved" } : {}),
    statement_descriptor: "ATLETIX",
    metadata: { order_id: params.orderId },
  };

  const res = await fetch(`${MP_API}/checkout/preferences`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken()}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": params.orderId,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(`MercadoPago rechazó la preferencia (${res.status}): ${detalle.slice(0, 300)}`);
  }

  const data = (await res.json()) as PreferenciaMP;
  if (!data?.init_point) throw new Error("MercadoPago no devolvió init_point.");
  return data;
}

export type PagoMP = {
  id: number | string;
  status: string;
  status_detail?: string;
  external_reference?: string | null;
  transaction_amount?: number;
  payment_method_id?: string;
};

export async function obtenerPagoMP(paymentId: string): Promise<PagoMP | null> {
  const res = await fetch(
    `${MP_API}/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  if (!res.ok) return null;
  return (await res.json()) as PagoMP;
}

/**
 * Verifica la firma del webhook si está configurado MERCADOPAGO_WEBHOOK_SECRET.
 * Si no hay secret, devuelve true: igualmente el pago se consulta a la API
 * oficial antes de tocar el pedido, así que no se puede falsificar.
 */
export function firmaWebhookValida(headers: Headers, dataId: string): boolean {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return true;

  const signature = headers.get("x-signature") ?? "";
  const requestId = headers.get("x-request-id") ?? "";
  const ts = /(?:^|,)\s*ts=([^,]+)/.exec(signature)?.[1];
  const v1 = /(?:^|,)\s*v1=([^,]+)/.exec(signature)?.[1];
  if (!ts || !v1) return false;

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const esperado = createHmac("sha256", secret).update(manifest).digest("hex");

  try {
    const a = Buffer.from(esperado, "utf8");
    const b = Buffer.from(v1.trim(), "utf8");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function estadoDesdePago(status: string): "pagado" | "cancelado" | null {
  if (status === "approved") return "pagado";
  if (["rejected", "cancelled", "refunded", "charged_back"].includes(status)) {
    return "cancelado";
  }
  return null;
}
