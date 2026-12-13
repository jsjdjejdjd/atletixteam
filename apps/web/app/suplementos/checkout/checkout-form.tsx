"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCarrito } from "@/components/shop/cart-provider";
import {
  CARRITO_KEY,
  COSTO_ENVIO_TEXTO,
  PUNTOS_ENTREGA,
  formatearPrecio,
  totalUnidades,
  type MetodoEntrega,
  type MetodoPago,
} from "@/lib/tienda";
import { crearPedido } from "../actions";

type Props = {
  nombreInicial: string;
  emailInicial: string;
  telefonoInicial: string;
};

const campo =
  "w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-zinc-500";

export function CheckoutForm({
  nombreInicial,
  emailInicial,
  telefonoInicial,
}: Props) {
  const router = useRouter();
  const { lineas, resumen, cupon, listo, vaciar } = useCarrito();

  const [nombre, setNombre] = useState(nombreInicial);
  const [telefono, setTelefono] = useState(telefonoInicial);
  const [email, setEmail] = useState(emailInicial);
  const [entrega, setEntrega] = useState<MetodoEntrega>("retiro");
  const [punto, setPunto] = useState<string>(PUNTOS_ENTREGA[0]?.id ?? "");
  const [direccion, setDireccion] = useState("");
  const [localidad, setLocalidad] = useState("");
  const [notas, setNotas] = useState("");
  const [pago, setPago] = useState<MetodoPago>("mercadopago");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (!listo) {
    return (
      <div className="animate-pulse rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8">
        <div className="h-5 w-48 rounded bg-zinc-800/70" />
        <div className="mt-6 h-64 rounded-xl bg-zinc-800/40" />
      </div>
    );
  }

  if (resumen.detalle.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-16 text-center">
        <p className="text-lg font-bold text-zinc-200">No hay productos para pagar</p>
        <p className="mt-2 text-sm text-zinc-500">
          Agregá suplementos al carrito antes de finalizar la compra.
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setError(null);

    if (nombre.trim().length < 2) {
      setError("Ingresá tu nombre completo.");
      return;
    }
    if (telefono.trim().length < 6) {
      setError("Ingresá un teléfono de contacto.");
      return;
    }
    if (entrega === "envio" && (!direccion.trim() || !localidad.trim())) {
      setError("Para envío a domicilio completá dirección y localidad.");
      return;
    }

    setEnviando(true);
    try {
      const res = await crearPedido({
        items: lineas,
        cuponCodigo: cupon?.codigo ?? null,
        nombre,
        telefono,
        email,
        metodoEntrega: entrega,
        puntoEntrega:
          entrega === "retiro"
            ? (PUNTOS_ENTREGA.find((p) => p.id === punto)?.nombre ?? punto)
            : null,
        direccion: entrega === "envio" ? direccion : null,
        localidad: entrega === "envio" ? localidad : null,
        notas: notas || null,
        metodoPago: pago,
      });

      if (!res.ok) {
        setError(res.error);
        setEnviando(false);
        return;
      }

      // El pedido ya está guardado: limpiamos el carrito antes de navegar.
      try {
        localStorage.removeItem(CARRITO_KEY);
      } catch {
        // sin localStorage igual navegamos
      }
      vaciar();

      if (res.redirectUrl) {
        window.location.assign(res.redirectUrl);
        return;
      }

      router.push(`/suplementos/pedido/${res.orderId}`);
    } catch {
      setError("No pudimos crear el pedido. Revisá tu conexión y probá de nuevo.");
      setEnviando(false);
    }
  }

  const unidades = totalUnidades(lineas);

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]"
    >
      <div className="flex flex-col gap-6">
        {/* Datos de contacto */}
        <section className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6">
          <h2 className="text-lg font-black">1. Tus datos</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-sm font-medium text-zinc-300">
                Nombre y apellido
              </span>
              <input
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="name"
                className={campo}
                placeholder="Nombre completo"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-zinc-300">
                Teléfono / WhatsApp
              </span>
              <input
                required
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                inputMode="tel"
                autoComplete="tel"
                className={campo}
                placeholder="3482 000000"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-zinc-300">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className={campo}
                placeholder="tu@email.com"
              />
            </label>
          </div>
        </section>

        {/* Entrega */}
        <section className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6">
          <h2 className="text-lg font-black">2. Entrega</h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                entrega === "retiro"
                  ? "border-emerald-400/60 bg-emerald-400/10"
                  : "border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <input
                type="radio"
                name="entrega"
                className="sr-only"
                checked={entrega === "retiro"}
                onChange={() => setEntrega("retiro")}
              />
              <p className="text-sm font-bold">Retiro en punto de entrega</p>
              <p className="mt-1 text-xs text-zinc-400">
                Sin costo. Coordinamos el lugar por WhatsApp.
              </p>
            </label>

            <label
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                entrega === "envio"
                  ? "border-emerald-400/60 bg-emerald-400/10"
                  : "border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <input
                type="radio"
                name="entrega"
                className="sr-only"
                checked={entrega === "envio"}
                onChange={() => setEntrega("envio")}
              />
              <p className="text-sm font-bold">Envío a domicilio</p>
              <p className="mt-1 text-xs text-zinc-400">{COSTO_ENVIO_TEXTO}</p>
            </label>
          </div>

          {entrega === "retiro" ? (
            <label className="mt-4 flex flex-col gap-1.5">
              <span className="text-sm font-medium text-zinc-300">
                Punto de entrega
              </span>
              <select
                value={punto}
                onChange={(e) => setPunto(e.target.value)}
                className={campo}
              >
                {PUNTOS_ENTREGA.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
              <span className="text-xs text-zinc-500">
                {PUNTOS_ENTREGA.find((p) => p.id === punto)?.detalle}
              </span>
            </label>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-300">
                  Dirección
                </span>
                <input
                  required={entrega === "envio"}
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  autoComplete="street-address"
                  className={campo}
                  placeholder="Calle y número"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-300">
                  Localidad
                </span>
                <input
                  required={entrega === "envio"}
                  value={localidad}
                  onChange={(e) => setLocalidad(e.target.value)}
                  autoComplete="address-level2"
                  className={campo}
                  placeholder="Reconquista"
                />
              </label>
              <p className="text-xs text-zinc-500 sm:col-span-2">
                {COSTO_ENVIO_TEXTO}
              </p>
            </div>
          )}

          <label className="mt-4 flex flex-col gap-1.5">
            <span className="text-sm font-medium text-zinc-300">
              Notas (opcional)
            </span>
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              rows={2}
              maxLength={500}
              className={`${campo} resize-y`}
              placeholder="Horario, referencia, sabor alternativo..."
            />
          </label>
        </section>

        {/* Pago */}
        <section className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6">
          <h2 className="text-lg font-black">3. Pago</h2>

          <div className="mt-4 flex flex-col gap-3">
            <label
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                pago === "mercadopago"
                  ? "border-emerald-400/60 bg-emerald-400/10"
                  : "border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="pago"
                  className="mt-1"
                  checked={pago === "mercadopago"}
                  onChange={() => setPago("mercadopago")}
                />
                <div>
                  <p className="text-sm font-bold">
                    MercadoPago (tarjeta, débito o dinero en cuenta)
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Te llevamos a MercadoPago para pagar online de forma segura.
                  </p>
                </div>
              </div>
            </label>

            <label
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                pago === "transferencia"
                  ? "border-emerald-400/60 bg-emerald-400/10"
                  : "border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="pago"
                  className="mt-1"
                  checked={pago === "transferencia"}
                  onChange={() => setPago("transferencia")}
                />
                <div>
                  <p className="text-sm font-bold">Transferencia bancaria</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Al confirmar te pasamos los datos y coordinamos por WhatsApp.
                  </p>
                </div>
              </div>
            </label>

            <label
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                pago === "efectivo"
                  ? "border-emerald-400/60 bg-emerald-400/10"
                  : "border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="pago"
                  className="mt-1"
                  checked={pago === "efectivo"}
                  onChange={() => setPago("efectivo")}
                />
                <div>
                  <p className="text-sm font-bold">Efectivo al retirar</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Pagás cuando retirás el pedido en el punto de entrega.
                  </p>
                </div>
              </div>
            </label>
          </div>
        </section>
      </div>

      {/* Resumen */}
      <aside className="h-fit rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-black">Tu pedido</h2>

        <ul className="mt-4 space-y-3">
          {resumen.detalle.map((l) => (
            <li
              key={`${l.productoId}-${l.sabor ?? ""}`}
              className="flex items-start justify-between gap-3 text-sm"
            >
              <span className="min-w-0 text-zinc-300">
                <span className="font-semibold text-white">{l.cantidad}×</span>{" "}
                {l.producto.nombre}
                {l.sabor ? (
                  <span className="block text-xs text-zinc-500">{l.sabor}</span>
                ) : null}
              </span>
              <span className="shrink-0 font-semibold">
                {formatearPrecio(l.subtotal)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-5 space-y-2 border-t border-zinc-800 pt-4 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-zinc-400">
              Subtotal ({unidades} {unidades === 1 ? "unidad" : "unidades"})
            </dt>
            <dd className="font-semibold">{formatearPrecio(resumen.subtotal)}</dd>
          </div>
          {resumen.descuento > 0 ? (
            <div className="flex items-center justify-between text-emerald-300">
              <dt>
                Descuento{cupon ? ` (${cupon.codigo})` : ""}
              </dt>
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

        {error ? (
          <p className="mt-4 rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2.5 text-xs leading-relaxed text-red-300">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={enviando}
          className="mt-5 block w-full rounded-full bg-white px-5 py-3.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enviando
            ? "Creando pedido…"
            : pago === "mercadopago"
              ? `Pagar ${formatearPrecio(resumen.total)}`
              : `Confirmar pedido`}
        </button>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-zinc-500">
          Al confirmar se registra el pedido a tu nombre. Si elegís MercadoPago
          te redirigimos al pago; si no, lo coordinamos por WhatsApp.
        </p>
      </aside>
    </form>
  );
}
