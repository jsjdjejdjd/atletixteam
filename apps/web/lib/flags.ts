/**
 * Feature flags de ATLETIX.
 *
 * Regla del proyecto: todo cambio mediano o grande entra apagado por defecto.
 * Se activa por entorno con `NEXT_PUBLIC_FLAG_* = "1"` (o `"true"`), sin tocar
 * código. Al usar el prefijo `NEXT_PUBLIC_` el valor está disponible tanto en
 * el servidor como en el cliente.
 *
 * Importante: un flag apagado debe dejar la experiencia actual intacta, no una
 * versión rota. Nunca borrar el camino viejo antes de confirmar el nuevo.
 */

function envFlag(name: string): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  return value === "1" || value === "true";
}

export const FLAGS = {
  /** Navegación nueva (mega-menú / orden de secciones). Fase 2+. */
  navegacionNueva: envFlag("NEXT_PUBLIC_FLAG_NAVEGACION_NUEVA"),

  /** Bloque nuevo de home (tabs, métricas, testimonios). Fase 3+. */
  homeNueva: envFlag("NEXT_PUBLIC_FLAG_HOME_NUEVA"),

  /** Checkout con MercadoPago real. Requiere token y migración 0080. */
  checkoutMercadoPago: envFlag("NEXT_PUBLIC_FLAG_CHECKOUT_MERCADOPAGO"),

  /** Panel de videos con feedback del coach. Requiere UI y datos reales. */
  feedbackVideos: envFlag("NEXT_PUBLIC_FLAG_FEEDBACK_VIDEOS"),
} as const;

export type FlagName = keyof typeof FLAGS;

export function isFlagEnabled(name: FlagName): boolean {
  return FLAGS[name];
}
