import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { VaciarCarrito } from "@/components/shop/vaciar-carrito";
import { CopiarDato } from "@/components/shop/copiar-dato";
import { getAuthContext } from "@/lib/auth";
import { privateMetadata } from "@/lib/metadata";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  estadoDesdePago,
  mpConfigurado,
  obtenerPagoMP,
} from "@/lib/mercadopago";
import {
  INFO_TRANSFERENCIA,
  estadoPedido,
  formatearPrecio,
} from "@/lib/tienda";
import { WHATSAPP_NUMERO } from "@/lib/supplements";

export const dynamic = "force-dynamic";

export const metadata: Metadata = privateMetadata(
  "Tu pedido | ATLETIX",
  "Detalle y estado de tu pedido de suplementos.",
);

type PedidoRow = {
  id: string;
  numero: number;
  estado: string;
  metodo_pago: string;
  metodo_entrega: string;
  punto_entrega: string | null;
  subtotal: number;
  descuento: number;
  total: number;
  cupon_codigo: string | null;
  nombre_contacto: string;
  telefono: string;
  email: string | null;
  dni: string | null;
  direccion: string | null;
  barrio: string | null;
  localidad: string | null;
  provincia: string | null;
  codigo_postal: string | null;
  como_nos_conocio: string | null;
  notas: string | null;
  mp_init_point: string | null;
  mp_status: string | null;
  created_at: string;
};

type ItemRow = {
  producto_id: string;
  nombre: string;
  sabor: string | null;
  precio_unitario: number;
  cantidad: number;
  subtotal: number;
};

const PAGO_LABEL: Record<string, string> = {
  mercadopago: "MercadoPago",
  transferencia: "Transferencia bancaria",
  efectivo: "Efectivo al retirar",
};

export default async function PedidoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pago?: string; payment_id?: string; status?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;

  const ctx = await getAuthContext();
  if (!ctx) {
    redirect(`/login?redirect=${encodeURIComponent(`/suplementos/pedido/${id}`)}`);
  }

  const { data } = await ctx.supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle<PedidoRow>();

  if (!data) notFound();
  let pedido = data;

  // Si MercadoPago nos devuelve con payment_id, sincronizamos el estado sin
  // esperar al webhook (así el cliente ve el pago aprobado al instante).
  if (
    pedido.estado === "pendiente_pago" &&
    query.payment_id &&
    mpConfigurado()
  ) {
    const pago = await obtenerPagoMP(query.payment_id);
    if (pago && String(pago.external_reference) === pedido.id) {
      const nuevo = estadoDesdePago(pago.status);
      let estado = pedido.estado;
      if (nuevo === "pagado") estado = "pagado";
      else if (nuevo === "cancelado") estado = "cancelado";

      const admin = createAdminClient();
      await admin
        .from("orders")
        .update({
          estado,
          mp_payment_id: String(pago.id),
          mp_status: pago.status,
        })
        .eq("id", pedido.id);

      pedido = { ...pedido, estado, mp_status: pago.status };
    }
  }

  const { data: itemsData } = await ctx.supabase
    .from("order_items")
    .select("producto_id, nombre, sabor, precio_unitario, cantidad, subtotal")
    .eq("order_id", pedido.id)
    .order("created_at", { ascending: true });

  const items = (itemsData ?? []) as ItemRow[];
  const estado = estadoPedido(pedido.estado);
  const fecha = new Date(pedido.created_at).toLocaleString("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const direccionCompleta = [
    pedido.direccion,
    pedido.barrio,
    pedido.localidad,
    pedido.provincia,
    pedido.codigo_postal ? `CP ${pedido.codigo_postal}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const entregaTexto =
    pedido.metodo_entrega === "envio"
      ? `Envío a ${direccionCompleta}`
      : `Retiro en ${pedido.punto_entrega ?? "Reconquista"}`;

  const pagoTexto = PAGO_LABEL[pedido.metodo_pago] ?? pedido.metodo_pago;

  const detalleTexto = items
    .map(
      (i) =>
        `${i.cantidad}x ${i.nombre}${i.sabor ? ` (${i.sabor})` : ""}`,
    )
    .join(", ");

  const whatsappTexto = [
    `Hola! Hice el pedido #${pedido.numero} en ATLETIX.`,
    `Productos: ${detalleTexto}`,
    `Total: ${formatearPrecio(Number(pedido.total))}`,
    `Entrega: ${entregaTexto}`,
    `Pago: ${pagoTexto}`,
  ].join("\n");

  const comprobanteTexto = [
    `Hola! Te envío el comprobante de la transferencia del pedido #${pedido.numero} en ATLETIX.`,
    `A nombre de: ${pedido.nombre_contacto}`,
    `Total: ${formatearPrecio(Number(pedido.total))}`,
  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(whatsappTexto)}`;
  const whatsappComprobanteUrl = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(comprobanteTexto)}`;
  const esperaComprobante =
    pedido.estado === "pendiente_pago" && pedido.metodo_pago === "transferencia";
  const esAdmin = ctx.profile.rol === "admin";

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl px-6">
            <VaciarCarrito />

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-black tracking-tight">
                Pedido #{pedido.numero}
              </h1>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${estado.clase}`}
              >
                {estado.label}
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-400">Realizado el {fecha}</p>

            <EstadoHero
              pedido={pedido}
              pagoFallido={query.pago === "failure" && pedido.estado !== "pagado"}
            />

            {/* Detalle */}
            <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6">
              <h2 className="text-lg font-black">Productos</h2>
              <ul className="mt-4 divide-y divide-zinc-800">
                {items.map((item, i) => (
                  <li
                    key={`${item.producto_id}-${i}`}
                    className="flex items-start justify-between gap-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-100">
                        {item.cantidad}× {item.nombre}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {formatearPrecio(Number(item.precio_unitario))} c/u
                        {item.sabor ? ` · ${item.sabor}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold">
                      {formatearPrecio(Number(item.subtotal))}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-zinc-800 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-400">Subtotal</dt>
                  <dd className="font-semibold">
                    {formatearPrecio(Number(pedido.subtotal))}
                  </dd>
                </div>
                {Number(pedido.descuento) > 0 ? (
                  <div className="flex items-center justify-between text-emerald-300">
                    <dt>
                      Descuento
                      {pedido.cupon_codigo ? ` (${pedido.cupon_codigo})` : ""}
                    </dt>
                    <dd className="font-semibold">
                      −{formatearPrecio(Number(pedido.descuento))}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between border-t border-zinc-800 pt-3 text-base">
                  <dt className="font-bold">Total</dt>
                  <dd className="font-black">
                    {formatearPrecio(Number(pedido.total))}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Datos */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
                <p className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
                  Comprador
                </p>
                <p className="mt-2 text-sm font-semibold">
                  {pedido.nombre_contacto}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {pedido.dni ? `DNI ${pedido.dni} · ` : ""}
                  {pedido.telefono}
                </p>
                {pedido.email ? (
                  <p className="text-xs text-zinc-400">{pedido.email}</p>
                ) : null}
                {pedido.como_nos_conocio ? (
                  <p className="mt-1 text-xs text-zinc-400">
                    Nos conoció por: {pedido.como_nos_conocio}
                  </p>
                ) : null}
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
                <p className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
                  Entrega y pago
                </p>
                <p className="mt-2 text-sm font-semibold">{entregaTexto}</p>
                <p className="mt-1 text-xs text-zinc-400">{pagoTexto}</p>
                {pedido.notas ? (
                  <p className="mt-1 text-xs text-zinc-400">
                    Nota: {pedido.notas}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-3">
                {esperaComprobante ? (
                  <a
                    href={whatsappComprobanteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
                  >
                    Enviar comprobante por WhatsApp
                  </a>
                ) : (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
                  >
                    Consultar por WhatsApp
                  </a>
                )}
                <Link
                  href="/suplementos"
                  className="rounded-full border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                >
                  Seguir comprando
                </Link>
              </div>
              <Link
                href={esAdmin ? "/entrenador/pedidos" : "/alumno/compras"}
                className="text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
              >
                {esAdmin ? "Ver todos los pedidos" : "Ver mis compras"} →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function EstadoHero({
  pedido,
  pagoFallido,
}: {
  pedido: PedidoRow;
  pagoFallido: boolean;
}) {
  const esMp = pedido.metodo_pago === "mercadopago";

  if (pedido.estado === "pagado") {
    return (
      <div className="mt-8 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6">
        <p className="text-lg font-black text-emerald-300">¡Pago aprobado!</p>
        <p className="mt-1 text-sm text-emerald-100/80">
          Ya estamos preparando tu pedido. Te avisamos por WhatsApp cuando esté
          listo para {pedido.metodo_entrega === "envio" ? "enviar" : "retirar"}.
        </p>
      </div>
    );
  }

  if (pedido.estado === "cancelado") {
    return (
      <div className="mt-8 rounded-3xl border border-red-500/30 bg-red-500/10 p-6">
        <p className="text-lg font-black text-red-300">Pago no completado</p>
        <p className="mt-1 text-sm text-red-100/80">
          El pago no se acreditó y el pedido quedó cancelado. Podés volver a
          intentarlo o escribirnos por WhatsApp.
        </p>
        {pedido.mp_init_point ? (
          <a
            href={pedido.mp_init_point}
            className="mt-4 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
          >
            Reintentar pago
          </a>
        ) : null}
      </div>
    );
  }

  if (pedido.estado === "preparando" || pedido.estado === "enviado" || pedido.estado === "entregado") {
    return (
      <div className="mt-8 rounded-3xl border border-sky-500/30 bg-sky-500/10 p-6">
        <p className="text-lg font-black text-sky-300">Pedido en curso</p>
        <p className="mt-1 text-sm text-sky-100/80">
          Estamos preparando tu pedido. Coordinamos la entrega por WhatsApp.
        </p>
      </div>
    );
  }

  // pendiente_pago
  if (esMp) {
    return (
      <div className="mt-8 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6">
        <p className="text-lg font-black text-amber-300">
          {pagoFallido ? "El pago no se completó" : "Pago pendiente"}
        </p>
        <p className="mt-1 text-sm text-amber-100/80">
          {pagoFallido
            ? "MercadoPago rechazó o canceló el pago. Podés reintentar o coordinarlo por WhatsApp."
            : "Si ya pagaste, puede tardar unos minutos en acreditarse. Guardamos tu pedido."}
        </p>
        {pedido.mp_init_point ? (
          <a
            href={pedido.mp_init_point}
            className="mt-4 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
          >
            {pagoFallido ? "Reintentar pago" : "Ir a pagar"}
          </a>
        ) : (
          <p className="mt-2 text-xs text-amber-200/70">
            Coordinamos el pago por WhatsApp.
          </p>
        )}
      </div>
    );
  }

  if (pedido.metodo_pago === "transferencia") {
    return (
      <div className="mt-8 rounded-3xl border border-sky-500/30 bg-sky-500/10 p-6">
        <p className="text-lg font-black text-sky-300">Pedido reservado</p>
        <p className="mt-1 text-sm text-sky-100/80">
          Transferí{" "}
          <strong className="font-bold text-white">
            {formatearPrecio(Number(pedido.total))}
          </strong>{" "}
          y enviá el comprobante por WhatsApp para confirmar el pedido.
        </p>
        <ul className="mt-3 space-y-1 text-sm text-sky-100/90">
          <li>
            <span className="text-sky-200/60">Titular:</span>{" "}
            {INFO_TRANSFERENCIA.titular}
          </li>
          {INFO_TRANSFERENCIA.alias ? (
            <li className="flex flex-wrap items-center gap-1">
              <span className="text-sky-200/60">Alias:</span>{" "}
              <span className="font-semibold">{INFO_TRANSFERENCIA.alias}</span>
              <span className="text-sky-200/60">
                ({INFO_TRANSFERENCIA.aliasBanco})
              </span>
              <CopiarDato valor={INFO_TRANSFERENCIA.alias} etiqueta="alias" />
            </li>
          ) : null}
          {INFO_TRANSFERENCIA.cbu ? (
            <li className="flex flex-wrap items-center gap-1">
              <span className="text-sky-200/60">CBU / CVU:</span>{" "}
              <span className="font-semibold">{INFO_TRANSFERENCIA.cbu}</span>
              <span className="text-sky-200/60">
                ({INFO_TRANSFERENCIA.cbuBanco})
              </span>
              <CopiarDato valor={INFO_TRANSFERENCIA.cbu} etiqueta="CBU" />
            </li>
          ) : null}
          {INFO_TRANSFERENCIA.cuit ? (
            <li>
              <span className="text-sky-200/60">CUIT:</span>{" "}
              {INFO_TRANSFERENCIA.cuit}
            </li>
          ) : null}
          {!INFO_TRANSFERENCIA.alias && !INFO_TRANSFERENCIA.cbu ? (
            <li className="text-xs text-sky-200/70">
              Tocá “Enviar comprobante por WhatsApp” o escribinos y te pasamos
              los datos bancarios.
            </li>
          ) : null}
        </ul>
        <p className="mt-3 text-xs text-sky-200/70">
          Adjuntá la foto o el PDF del comprobante en el chat. Apenas lo
          verificamos, marcamos el pedido como pagado.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 rounded-3xl border border-sky-500/30 bg-sky-500/10 p-6">
      <p className="text-lg font-black text-sky-300">Pedido reservado</p>
      <p className="mt-1 text-sm text-sky-100/80">
        Pagás en efectivo al retirar. Coordinamos el punto y horario por
        WhatsApp.
      </p>
    </div>
  );
}
