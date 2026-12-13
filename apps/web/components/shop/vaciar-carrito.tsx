"use client";

import { useEffect, useRef } from "react";
import { useCarrito } from "./cart-provider";

/**
 * Al llegar a la confirmación del pedido, el carrito ya cumplió su función.
 * Se vacía una sola vez para no borrar un carrito nuevo si la persona vuelve.
 */
export function VaciarCarrito() {
  const { listo, vaciar } = useCarrito();
  const hecho = useRef(false);

  useEffect(() => {
    if (!listo || hecho.current) return;
    hecho.current = true;
    vaciar();
  }, [listo, vaciar]);

  return null;
}
