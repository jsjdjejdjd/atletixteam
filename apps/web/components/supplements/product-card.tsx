"use client";

import { useState } from "react";
import type { Producto } from "@/lib/supplements";
import { formatearPrecio, linkWhatsApp } from "@/lib/supplements";

export function ProductCard({ producto }: { producto: Producto }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/50 shadow-[0_8px_30px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-zinc-700 hover:shadow-[0_16px_40px_rgba(0,0,0,0.28)]">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),_transparent_55%),linear-gradient(to_bottom,_#18181b,_#09090b)]">
        {producto.etiqueta ? (
          <span className="absolute left-4 top-4 z-10 rounded-full bg-emerald-400 px-3 py-1 text-xs font-bold text-zinc-950 shadow">
            {producto.etiqueta}
          </span>
        ) : null}
        {imgError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-zinc-600">
            <span className="text-3xl font-black text-zinc-700">
              {producto.marca.charAt(0)}
            </span>
            <span className="text-xs uppercase tracking-wider">Foto en breve</span>
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={producto.imagen}
            alt={producto.nombre}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-6 mix-blend-lighten transition duration-500 group-hover:scale-[1.03]"
            onError={() => setImgError(true)}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
          {producto.marca}
        </p>
        <h3 className="mt-2 text-xl font-extrabold leading-snug">{producto.nombre}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{producto.descripcion}</p>

        {producto.sabores && producto.sabores.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {producto.sabores.map((s) => (
              <span key={s} className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                {s}
              </span>
            ))}
          </div>
        ) : null}

        {producto.precio != null ? (
          <p className="mt-5 text-2xl font-black tracking-tight">{formatearPrecio(producto.precio)}</p>
        ) : (
          <p className="mt-5 text-sm font-semibold text-zinc-400">Consultá precio por WhatsApp</p>
        )}
        {producto.ahorro ? (
          <p className="mt-1 text-sm font-semibold text-emerald-400">Ahorrás {producto.ahorro}</p>
        ) : null}

        {producto.detalles && producto.detalles.length > 0 ? (
          <details className="group mt-5 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4">
            <summary className="cursor-pointer list-none text-sm font-semibold text-zinc-200">
              <span className="flex items-center justify-between gap-4">
                Ver descripción completa
                <span className="text-zinc-500 transition group-open:rotate-45">+</span>
              </span>
            </summary>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-400">
              {producto.detalles.map((d, i) => (
                <p key={i}>{d}</p>
              ))}
              {producto.nota ? <p className="text-zinc-300">{producto.nota}</p> : null}
            </div>
          </details>
        ) : producto.nota ? (
          <p className="mt-4 text-sm text-zinc-400">{producto.nota}</p>
        ) : null}

        <a
          href={linkWhatsApp(producto.nombre)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 block w-full rounded-full bg-white px-5 py-3.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
        >
          {producto.precio != null ? "Pedir por WhatsApp" : "Consultar por WhatsApp"}
        </a>
      </div>
    </div>
  );
}