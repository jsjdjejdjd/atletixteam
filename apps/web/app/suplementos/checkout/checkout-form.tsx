"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCarrito } from "@/components/shop/cart-provider";
import { CopiarDato } from "@/components/shop/copiar-dato";
import {
  CARRITO_KEY,
  COMO_NOS_CONOCIO,
  COSTO_ENVIO_TEXTO,
  INFO_TRANSFERENCIA,
  PROVINCIAS_ARG,
  PUNTOS_ENTREGA,
  formatearPrecio,
  totalUnidades,
  transferenciaConfigurada,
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
  "w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-zinc-500 focus-visible:ring-2 focus-visible:ring-[#ff5a1f]/50";

export function CheckoutForm({
  nombreInicial,
  emailInicial,
  telefonoInicial,
}: Props) {
  const router = useRouter();
  const { lineas, resumen, cupon, listo, vaciar } = useCarrito();

  const [nombre, setNombre] = useState(nombreInicial);
  const [dni, setDni] = useState("");
  const [telefono, setTelefono] = useState(telefonoInicial);
  const [email, setEmail] = useState(emailInicial);
  const [entrega, setEntrega] = useState<MetodoEntrega>("retiro");
  const [punto, setPunto] = useState<string>(PUNTOS_ENTREGA[0]?.id ?? "");
  const [direccion, setDireccion] = useState("");
  const [barrio, setBarrio] = useState("");
  const [localidad, setLocalidad] = useState("");
  const [provincia, setProvincia] = useState("");
  const [codigoPostal, setCodigoPostal] = useState("");
  const [comoNosConocio, setComoNosConocio] = useState("");
  const [notas, setNotas] = useState("");
  const [pago, setPago] = useState<"transferencia" | "efectivo">("transferencia");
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
        <p className="mt-2 text-sm text-zinc-400">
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

  function elegirEntrega(valor: MetodoEntrega) {
    setEntrega(valor);
    // El efectivo solo se ofrece cuando se retira en el punto de entrega.
    if (valor === "envio" && pago === "efectivo") setPago("transferencia");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setError(null);

    const dniLimpio = dni.replace(/\D/g, "");
    const telLimpio = telefono.replace(/\D/g, "");
    const cpLimpio = codigoPostal.replace(/\D/g, "");

    if (nombre.trim().length < 3) {
      setError("Ingresá tu nombre y apellido.");
      return;
    }
    if (!/^\d{6,9}$/.test(dniLimpio)) {
      setError("Ingresá un DNI válido (solo números, sin puntos).");
      return;
    }
    if (telLimpio.length < 6) {
      setError("Ingresá un teléfono de contacto.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Ingresá un email válido.");
      return;
    }
    if (entrega === "envio") {
      if (!direccion.trim() || !localidad.trim() || !provincia) {
        setError("Para envío a domicilio completá dirección, localidad y provincia.");
        return;
      }
      if (!/^\d{4,8}$/.test(cpLimpio)) {
        setError("Ingresá un código postal válido (solo números).");
        return;
      }
    }

    setEnviando(true);
    try {
      const metodoPago: MetodoPago = pago;
      const res = await crearPedido({
        items: lineas,
        cuponCodigo: cupon?.codigo ?? null,
        nombre,
        telefono,
        email,
        dni: dniLimpio,
        metodoEntrega: entrega,
        puntoEntrega:
          entrega === "retiro"
            ? (PUNTOS_ENTREGA.find((p) => p.id === punto)?.nombre ?? punto)
            : null,
        direccion: entrega === "envio" ? direccion : null,
        barrio: entrega === "envio" ? barrio || null : null,
        localidad: entrega === "envio" ? localidad : null,
        provincia: entrega === "envio" ? provincia : null,
        codigoPostal: entrega === "envio" ? cpLimpio : null,
        comoNosConocio: comoNosConocio || null,
        notas: notas || null,
        metodoPago,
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
  const hayDatosTransferencia = transferenciaConfigurada();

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
                placeholder="Nombre y apellido"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-zinc-300">DNI</span>
              <input
                required
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                inputMode="numeric"
                autoComplete="off"
                maxLength={12}
                className={campo}
                placeholder="Sin puntos"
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
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className={campo}
                placeholder="tu@email.com"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-zinc-300">
                ¿Cómo nos conociste? (opcional)
              </span>
              <select
                value={comoNosConocio}
                onChange={(e) => setComoNosConocio(e.target.value)}
                className={campo}
              >
                <option value="">Elegí una opción</option>
                {COMO_NOS_CONOCIO.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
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
                onChange={() => elegirEntrega("retiro")}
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
                onChange={() => elegirEntrega("envio")}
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
              <span className="text-xs text-zinc-400">
                {PUNTOS_ENTREGA.find((p) => p.id === punto)?.detalle}
              </span>
            </label>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-sm font-medium text-zinc-300">
                  Dirección (calle y número)
                </span>
                <input
                  required={entrega === "envio"}
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  autoComplete="street-address"
                  className={campo}
                  placeholder="Ej: San Martín 1234"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-300">
                  Barrio (opcional)
                </span>
                <input
                  value={barrio}
                  onChange={(e) => setBarrio(e.target.value)}
                  className={campo}
                  placeholder="Ej: Centro"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-300">
                  Código postal
                </span>
                <input
                  required={entrega === "envio"}
                  value={codigoPostal}
                  onChange={(e) => setCodigoPostal(e.target.value)}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={8}
                  className={campo}
                  placeholder="Ej: 3560"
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
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-300">
                  Provincia
                </span>
                <select
                  required={entrega === "envio"}
                  value={provincia}
                  onChange={(e) => setProvincia(e.target.value)}
                  autoComplete="address-level1"
                  className={campo}
                >
                  <option value="">Elegí tu provincia</option>
                  {PROVINCIAS_ARG.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-xs text-zinc-400 sm:col-span-2">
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
                    Al confirmar el pedido te mostramos los datos para transferir
                    y el botón para enviarnos el comprobante por WhatsApp.
                  </p>
                  {hayDatosTransferencia ? (
                    <ul className="mt-3 space-y-1 rounded-xl border border-sky-500/20 bg-sky-500/10 p-3 text-xs text-sky-100">
                      <li>
                        <span className="text-sky-200/70">Titular:</span>{" "}
                        {INFO_TRANSFERENCIA.titular}
                      </li>
                      {INFO_TRANSFERENCIA.alias ? (
                        <li className="flex flex-wrap items-center">
                          <span className="text-sky-200/70">Alias:</span>{" "}
                          <span className="font-semibold">
                            {INFO_TRANSFERENCIA.alias}
                          </span>
                          <span className="text-sky-200/70">
                            ({INFO_TRANSFERENCIA.aliasBanco})
                          </span>
                          <CopiarDato
                            valor={INFO_TRANSFERENCIA.alias}
                            etiqueta="alias"
                          />
                        </li>
                      ) : null}
                      {INFO_TRANSFERENCIA.cbu ? (
                        <li className="flex flex-wrap items-center">
                          <span className="text-sky-200/70">CBU / CVU:</span>{" "}
                          <span className="font-semibold">
                            {INFO_TRANSFERENCIA.cbu}
                          </span>
                          <span className="text-sky-200/70">
                            ({INFO_TRANSFERENCIA.cbuBanco})
                          </span>
                          <CopiarDato
                            valor={INFO_TRANSFERENCIA.cbu}
                            etiqueta="CBU"
                          />
                        </li>
                      ) : null}
                      {INFO_TRANSFERENCIA.cuit ? (
                        <li>
                          <span className="text-sky-200/70">CUIT:</span>{" "}
                          {INFO_TRANSFERENCIA.cuit}
                        </li>
                      ) : null}
                    </ul>
                  ) : null}
                </div>
              </div>
            </label>

            {entrega === "retiro" ? (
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
            ) : null}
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
                  <span className="block text-xs text-zinc-400">{l.sabor}</span>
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
              <dt>Descuento{cupon ? ` (${cupon.codigo})` : ""}</dt>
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
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2.5 text-xs leading-relaxed text-red-300"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={enviando}
          className="mt-5 block w-full rounded-full bg-white px-5 py-3.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enviando ? "Creando pedido…" : "Confirmar pedido"}
        </button>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-zinc-400">
          Al confirmar se registra el pedido a tu nombre. Si elegís
          transferencia, en la pantalla siguiente te mostramos los datos para
          pagar y el botón para mandarnos el comprobante por WhatsApp.
        </p>
      </aside>
    </form>
  );
}
