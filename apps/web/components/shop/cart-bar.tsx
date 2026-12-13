"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatearPrecio, totalUnidades } from "@/lib/tienda";
import { useCarrito } from "./cart-provider";

/**
 * Barra flotante con el resumen del carrito. Se oculta en las pantallas
 * propias del carrito/checkout para no tapar los botones.
 */
export function CartBar() {
  const { lineas, resumen, listo } = useCarrito();
  const pathname = usePathname();

  if (!listo || lineas.length === 0) return null;
  if (
    pathname.startsWith("/suplementos/carrito") ||
    pathname.startsWith("/suplementos/checkout") ||
    pathname.startsWith("/suplementos/pedido")
  ) {
    return null;
  }

  const unidades = totalUnidades(lineas);

  return (
    <div className="fixed bottom-4 left-4 right-20 z-40">
      <div className="flex items-center justify-between gap-3 rounded-full border border-zinc-700 bg-zinc-900/95 py-2 pl-5 pr-2 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">
            {formatearPrecio(resumen.total)}
          </p>
          <p className="text-[11px] text-zinc-400">
            {unidades} {unidades === 1 ? "producto" : "productos"}
            {resumen.descuento > 0 ? " · con cupón" : ""}
          </p>
        </div>
        <Link
          href="/suplementos/carrito"
          className="shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
        >
          Ver carrito
        </Link>
      </div>
    </div>
  );
}
