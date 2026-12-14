"use client";

import { useEffect, useRef, useState } from "react";
import type { Producto } from "@/lib/supplements";
import { linkWhatsApp } from "@/lib/supplements";
import { useCarrito } from "./cart-provider";

type Props = {
  producto: Pick<Producto, "id" | "nombre" | "precio" | "sabores">;
};

export function AddToCart({ producto }: Props) {
  const { agregar } = useCarrito();
  const [sabor, setSabor] = useState(producto.sabores?.[0] ?? "");
  const [agregado, setAgregado] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (producto.precio == null) {
    return (
      <a
        href={linkWhatsApp(producto.nombre)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 block w-full rounded-full bg-white px-5 py-3.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
      >
        Consultar por WhatsApp
      </a>
    );
  }

  const sabores = producto.sabores?.filter(Boolean) ?? [];

  function handleAgregar() {
    agregar(producto.id, sabor || null);
    setAgregado(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAgregado(false), 1800);
  }

  return (
    <div className="mt-6 flex flex-col gap-2.5">
      {sabores.length > 1 ? (
        <label className="flex flex-col gap-1.5 text-left">
          <span className="text-xs font-semibold text-zinc-400">Sabor</span>
          <select
            value={sabor}
            onChange={(e) => setSabor(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200 outline-none transition focus:border-zinc-500"
          >
            {sabores.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <button
        type="button"
        onClick={handleAgregar}
        className={`w-full rounded-full px-5 py-3.5 text-sm font-bold transition ${
          agregado
            ? "bg-emerald-400 text-zinc-950"
            : "bg-white text-zinc-950 hover:bg-zinc-200"
        }`}
      >
        {agregado ? "Agregado al carrito ✓" : "Agregar al carrito"}
      </button>

      <a
        href={linkWhatsApp(producto.nombre)}
        target="_blank"
        rel="noopener noreferrer"
        className="text-center text-xs font-medium text-zinc-400 transition hover:text-zinc-300"
      >
        Consultar por WhatsApp
      </a>
    </div>
  );
}
