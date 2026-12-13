"use client";

import Link from "next/link";
import { useState } from "react";
import { useCarrito } from "@/components/shop/cart-provider";
import { formatearPrecio, totalUnidades } from "@/lib/tienda";
import { validarCupon } from "../actions";

export function CarritoCliente({
  logueado,
  nombre,
}: {
  logueado: boolean;
  nombre: string;
}) {
  const {
    lineas,
    resumen,
    listo,
    cupon,
    aplicarCupon,
    cambiarCantidad,
    quitar,
    vaciar,
  } = useCarrito();

  const [codigo, setCodigo] = useState("");
  const [aplicando, setAplicando] = useState(false);
  const [errorCupon, setErrorCupon] = useState<string | null>(null);
  const [avisoCupon, setAvisoCupon] = useState<string | null>(null);

  async function handleCupon(e: React.FormEvent) {
    e.preventDefault();
    setErrorCupon(null);
    setAvisoCupon(null);
    setAplicando(true);
    try {
      const res = await validarCupon(codigo, resumen.subtotal);
      if (!res.ok) {
        setErrorCupon(res.error);
        return;
      }
      aplicarCupon(res.cupon);
      setCodigo("");
      setAvisoCupon(`Cupón ${res.cupon.codigo} aplicado.`);
    } catch {
      setErrorCupon("No pudimos validar el cupón. Probá de nuevo.");
    } finally {
      setAplicando(false);
    }
  }

  if (!listo) {
    return (
      <div className="animate-pulse rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8">
        <div className="h-5 w-40 rounded bg-zinc-800/70" />
        <div className="mt-6 h-24 rounded-xl bg-zinc-800/40" />
      </div>
    );
  }

  if (resumen.detalle.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-16 text-center">
        <p className="text-lg font-bold text-zinc-200">Tu carrito está vacío</p>
        <p className="mt-2 text-sm text-zinc-500">
          Agregá productos desde el catálogo de suplementos.
        </p>
        <Link
          href="/suplementos"
          className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
        >
          Ver suplementos
        </Link>
      </div>
    );
  }

  const unidades = totalUnidades(lineas);
  const cuponInvalidoPorMonto = Boolean(cupon && !resumen.cuponValido);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
      {/* Productos */}
      <div className="flex flex-col gap-4">
        {resumen.detalle.map((linea) => (
          <div
            key={`${linea.productoId}-${linea.sabor ?? ""}`}
            className="flex gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={linea.producto.imagen}
              alt={linea.producto.nombre}
              loading="lazy"
              decoding="async"
              className="h-24 w-20 shrink-0 rounded-xl bg-zinc-950/60 object-contain p-2"
            />

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-widest text-emerald-400 uppercase">
                    {linea.producto.marca}
                  </p>
                  <h2 className="mt-0.5 truncate text-base font-bold">
                    {linea.producto.nombre}
                  </h2>
                  {linea.sabor ? (
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Sabor: {linea.sabor}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => quitar(linea.productoId, linea.sabor)}
                  className="shrink-0 text-xs font-medium text-zinc-500 transition hover:text-red-300"
                >
                  Quitar
                </button>
              </div>

              <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                <div className="inline-flex items-center rounded-full border border-zinc-700">
                  <button
                    type="button"
                    onClick={() =>
                      cambiarCantidad(
                        linea.productoId,
                        linea.sabor,
                        linea.cantidad - 1,
                      )
                    }
                    disabled={linea.cantidad <= 1}
                    aria-label="Restar una unidad"
                    className="px-3 py-1.5 text-lg leading-none text-zinc-300 transition hover:text-white disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center text-sm font-bold tabular-nums">
                    {linea.cantidad}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      cambiarCantidad(
                        linea.productoId,
                        linea.sabor,
                        linea.cantidad + 1,
                      )
                    }
                    disabled={linea.cantidad >= 20}
                    aria-label="Sumar una unidad"
                    className="px-3 py-1.5 text-lg leading-none text-zinc-300 transition hover:text-white disabled:opacity-30"
                  >
                    +
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-base font-black">
                    {formatearPrecio(linea.subtotal)}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {formatearPrecio(linea.precioUnitario)} c/u
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() => {
            vaciar();
            setAvisoCupon(null);
            setErrorCupon(null);
          }}
          className="self-start text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
        >
          Vaciar carrito
        </button>

        <Link
          href="/suplementos"
          className="self-start text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
        >
          ← Seguir comprando
        </Link>
      </div>

      {/* Resumen */}
      <aside className="h-fit rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-black">Resumen</h2>

        <form onSubmit={handleCupon} className="mt-5">
          <label
            htmlFor="cupon"
            className="text-xs font-semibold text-zinc-400"
          >
            Cupón de descuento
          </label>

          {cupon ? (
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5">
              <span className="text-sm font-bold text-emerald-300">
                {cupon.codigo}
              </span>
              <button
                type="button"
                onClick={() => {
                  aplicarCupon(null);
                  setAvisoCupon(null);
                  setErrorCupon(null);
                }}
                className="text-xs font-medium text-emerald-200/80 transition hover:text-white"
              >
                Quitar
              </button>
            </div>
          ) : (
            <div className="mt-2 flex gap-2">
              <input
                id="cupon"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                placeholder="EJ: ATLETIX10"
                autoComplete="off"
                className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm uppercase text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-zinc-500"
              />
              <button
                type="submit"
                disabled={aplicando || codigo.trim().length === 0}
                className="shrink-0 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white disabled:opacity-40"
              >
                {aplicando ? "..." : "Aplicar"}
              </button>
            </div>
          )}

          {avisoCupon ? (
            <p className="mt-2 text-xs text-emerald-300">{avisoCupon}</p>
          ) : null}
          {errorCupon ? (
            <p className="mt-2 text-xs text-red-300">{errorCupon}</p>
          ) : null}
          {cuponInvalidoPorMonto ? (
            <p className="mt-2 text-xs text-amber-300">
              El cupón no aplica al subtotal actual.
            </p>
          ) : null}
        </form>

        <dl className="mt-6 space-y-2 border-t border-zinc-800 pt-5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-zinc-400">
              Subtotal ({unidades} {unidades === 1 ? "unidad" : "unidades"})
            </dt>
            <dd className="font-semibold">{formatearPrecio(resumen.subtotal)}</dd>
          </div>
          {resumen.descuento > 0 ? (
            <div className="flex items-center justify-between text-emerald-300">
              <dt>Descuento</dt>
              <dd className="font-semibold">
                −{formatearPrecio(resumen.descuento)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between border-t border-zinc-800 pt-3 text-base">
            <dt className="font-bold">Total</dt>
            <dd className="font-black">{formatearPrecio(resumen.total)}</dd>
          </div>
        </dl>

        <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
          El envío (si elegís domicilio) se coordina aparte por WhatsApp según
          tu localidad.
        </p>

        {logueado ? (
          <Link
            href="/suplementos/checkout"
            className="mt-5 block w-full rounded-full bg-white px-5 py-3.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
          >
            Finalizar compra
          </Link>
        ) : (
          <div className="mt-5 flex flex-col gap-2">
            <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-xs leading-relaxed text-amber-200">
              Para comprar tenés que iniciar sesión. Tu carrito se guarda.
            </p>
            <Link
              href="/login?redirect=%2Fsuplementos%2Fcheckout"
              className="block w-full rounded-full bg-white px-5 py-3.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
            >
              Iniciar sesión para comprar
            </Link>
            <Link
              href="/register?redirect=%2Fsuplementos%2Fcheckout"
              className="block w-full rounded-full border border-zinc-700 px-5 py-3 text-center text-sm font-semibold text-zinc-300 transition hover:border-zinc-500 hover:text-white"
            >
              Crear cuenta
            </Link>
          </div>
        )}

        {logueado && nombre ? (
          <p className="mt-3 text-center text-[11px] text-zinc-500">
            Comprás como {nombre}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
