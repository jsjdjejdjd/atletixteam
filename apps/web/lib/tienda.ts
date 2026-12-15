import { PRODUCTOS, type Producto } from "@/lib/supplements";

export type MetodoEntrega = "retiro" | "envio";
export type MetodoPago = "mercadopago" | "transferencia" | "efectivo";

export type LineaCarrito = {
  productoId: string;
  cantidad: number;
  /** Sabor/variante elegida (si el producto tiene sabores). */
  sabor: string | null;
};

/** Cupón ya validado por el servidor. */
export type CuponAplicado = {
  codigo: string;
  tipo: "porcentaje" | "monto";
  valor: number;
  minimoSubtotal: number;
};

export type ItemResumen = LineaCarrito & {
  producto: Producto;
  precioUnitario: number;
  subtotal: number;
};

export type CrearPedidoInput = {
  items: LineaCarrito[];
  cuponCodigo?: string | null;
  nombre: string;
  telefono: string;
  email?: string | null;
  dni: string;
  metodoEntrega: MetodoEntrega;
  puntoEntrega?: string | null;
  direccion?: string | null;
  barrio?: string | null;
  localidad?: string | null;
  provincia?: string | null;
  codigoPostal?: string | null;
  comoNosConocio?: string | null;
  notas?: string | null;
  metodoPago: MetodoPago;
};

export type CrearPedidoResultado =
  | {
      ok: true;
      orderId: string;
      numero: number;
      redirectUrl?: string | null;
      aviso?: string | null;
    }
  | { ok: false; error: string };

export type ValidarCuponResultado =
  | { ok: true; cupon: CuponAplicado }
  | { ok: false; error: string };

export const CARRITO_KEY = "atletix:carrito:v1";
export const CANTIDAD_MAXIMA = 20;

/**
 * Puntos de entrega para retiro. Editá esta lista con los lugares reales.
 */
export const PUNTOS_ENTREGA = [
  {
    id: "reconquista",
    nombre: "Reconquista",
    detalle: "Coordinamos el punto exacto por WhatsApp al confirmar el pedido.",
  },
] as const;

/**
 * Datos para pagos por transferencia. Completá alias/CBU cuando los tengas.
 */
export const INFO_TRANSFERENCIA = {
  titular: "Gonzalo Nahuel Casalis",
  alias: "gc.suplementos",
  aliasBanco: "Personal Pay",
  cbu: "5547300028197906",
  cbuBanco: "MercadoPago",
  cuit: "20-45762567-6",
};

/** true cuando hay al menos alias o CBU para mostrar en la web. */
export function transferenciaConfigurada(): boolean {
  return Boolean(INFO_TRANSFERENCIA.alias.trim() || INFO_TRANSFERENCIA.cbu.trim());
}

export const PROVINCIAS_ARG = [
  "Buenos Aires",
  "CABA",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
] as const;

export const COMO_NOS_CONOCIO = [
  "Instagram",
  "TikTok",
  "YouTube",
  "Facebook",
  "Recomendación de un amigo",
  "Google",
  "Otro",
] as const;

/** Link de WhatsApp para escribirle a un teléfono cargado en el pedido. */
export function whatsappDeTelefono(telefono: string, texto?: string): string {
  const digitos = telefono.replace(/\D/g, "");
  let numero = digitos;
  if (!numero.startsWith("54")) numero = `549${numero}`;
  const query = texto ? `?text=${encodeURIComponent(texto)}` : "";
  return `https://wa.me/${numero}${query}`;
}

export const COSTO_ENVIO_TEXTO =
  "El costo de envío se coordina por WhatsApp según tu localidad.";

export function formatearPrecio(precio: number): string {
  return "$" + Math.round(precio).toLocaleString("es-AR");
}

export function buscarProducto(id: string): Producto | undefined {
  return PRODUCTOS.find((p) => p.id === id);
}

/** Precio online. null = el producto se consulta por WhatsApp. */
export function precioDeProducto(id: string): number | null {
  return buscarProducto(id)?.precio ?? null;
}

export function totalUnidades(lineas: LineaCarrito[]): number {
  return lineas.reduce((acc, l) => acc + l.cantidad, 0);
}

export function descuentoDeCupon(
  subtotal: number,
  cupon: Pick<CuponAplicado, "tipo" | "valor">,
): number {
  if (subtotal <= 0) return 0;
  const bruto =
    cupon.tipo === "porcentaje"
      ? Math.round((subtotal * cupon.valor) / 100)
      : Math.round(cupon.valor);
  return Math.min(subtotal, Math.max(0, bruto));
}

export function calcularResumen(
  lineas: LineaCarrito[],
  cupon?: CuponAplicado | null,
) {
  const detalle: ItemResumen[] = [];

  for (const linea of lineas) {
    const producto = buscarProducto(linea.productoId);
    if (!producto || producto.precio == null) continue;
    const cantidad = Math.max(
      1,
      Math.min(CANTIDAD_MAXIMA, Math.trunc(linea.cantidad)),
    );
    detalle.push({
      productoId: producto.id,
      cantidad,
      sabor: linea.sabor ?? null,
      producto,
      precioUnitario: producto.precio,
      subtotal: producto.precio * cantidad,
    });
  }

  const subtotal = detalle.reduce((acc, l) => acc + l.subtotal, 0);
  const cuponValido = Boolean(cupon && subtotal >= (cupon?.minimoSubtotal ?? 0));
  const descuento = cupon && cuponValido ? descuentoDeCupon(subtotal, cupon) : 0;

  return {
    detalle,
    subtotal,
    descuento,
    total: Math.max(0, subtotal - descuento),
    cuponValido,
  };
}

/** Etiqueta legible para el estado de un pedido. */
export const ESTADOS_PEDIDO: Record<string, { label: string; clase: string }> = {
  pendiente_pago: {
    label: "Pendiente de pago",
    clase: "bg-amber-400/15 text-amber-300 border-amber-400/30",
  },
  pagado: {
    label: "Pago aprobado",
    clase: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  },
  preparando: {
    label: "Preparando",
    clase: "bg-sky-400/15 text-sky-300 border-sky-400/30",
  },
  enviado: {
    label: "Enviado",
    clase: "bg-indigo-400/15 text-indigo-300 border-indigo-400/30",
  },
  entregado: {
    label: "Entregado",
    clase: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  },
  cancelado: {
    label: "Cancelado",
    clase: "bg-red-400/15 text-red-300 border-red-400/30",
  },
};

export function estadoPedido(estado: string | null | undefined) {
  return (
    ESTADOS_PEDIDO[estado ?? ""] ?? {
      label: estado ?? "Sin estado",
      clase: "bg-zinc-800 text-zinc-300 border-zinc-700",
    }
  );
}
