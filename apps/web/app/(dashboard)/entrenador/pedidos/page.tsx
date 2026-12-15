import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  ESTADOS_PEDIDO,
  estadoPedido,
  formatearPrecio,
  whatsappDeTelefono,
} from "@/lib/tienda";
import {
  PanelEmptyState,
  PanelPageHeader,
} from "@/components/dashboard/panel-ui";
import { cambiarEstadoPedido } from "./actions";

export const dynamic = "force-dynamic";

type ItemRow = {
  nombre: string;
  sabor: string | null;
  cantidad: number;
  subtotal: number;
};

type PedidoRow = {
  id: string;
  numero: number;
  estado: string;
  metodo_pago: string;
  metodo_entrega: string;
  punto_entrega: string | null;
  total: number;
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
  mp_status: string | null;
  created_at: string;
  order_items: ItemRow[] | null;
};

const PAGO: Record<string, string> = {
  mercadopago: "MercadoPago",
  transferencia: "Transferencia bancaria",
  efectivo: "Efectivo al retirar",
};

export default async function PedidosAdminPage() {
  const { profile } = await requireProfile();
  if (profile.rol !== "admin") {
    return <p className="text-zinc-400">No tenés permiso para ver esta página.</p>;
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("orders")
    .select(
      "id, numero, estado, metodo_pago, metodo_entrega, punto_entrega, total, nombre_contacto, telefono, email, dni, direccion, barrio, localidad, provincia, codigo_postal, como_nos_conocio, notas, mp_status, created_at, order_items(nombre, sabor, cantidad, subtotal)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const pedidos = (data ?? []) as PedidoRow[];

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Tienda"
        title="Pedidos"
        description="Últimos 100 pedidos con todos los datos del comprador. Cambiá el estado a medida que avanzás: cuando recibís el comprobante por WhatsApp, pasalo a “Pago aprobado”."
      />

      {pedidos.length === 0 ? (
        <PanelEmptyState
          title="Todavía no hay pedidos"
          description="Cuando alguien compre suplementos, el pedido aparece acá con todos sus datos."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {pedidos.map((pedido) => {
            const estado = estadoPedido(pedido.estado);
            const textoWhatsapp = `Hola ${pedido.nombre_contacto}! Te escribo de ATLETIX por tu pedido #${pedido.numero}.`;
            return (
              <article
                key={pedido.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-black text-white">
                        Pedido #{pedido.numero}
                      </h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${estado.clase}`}
                      >
                        {estado.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      {new Date(pedido.created_at).toLocaleString("es-AR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}{" "}
                      · {pedido.nombre_contacto} · {pedido.telefono}
                    </p>
                  </div>
                  <p className="text-xl font-black text-white">
                    {formatearPrecio(Number(pedido.total))}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase">
                      Productos
                    </p>
                    <ul className="mt-1 space-y-1 text-zinc-300">
                      {(pedido.order_items ?? []).map((item, i) => (
                        <li key={i}>
                          {item.cantidad}× {item.nombre}
                          {item.sabor ? (
                            <span className="text-zinc-400"> · {item.sabor}</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-xs text-zinc-400">
                      Pago: {PAGO[pedido.metodo_pago] ?? pedido.metodo_pago}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase">
                      Comprador
                    </p>
                    <p className="mt-1 font-semibold text-white">
                      {pedido.nombre_contacto}
                    </p>
                    <p className="text-zinc-300">
                      {pedido.dni ? `DNI ${pedido.dni} · ` : ""}
                      {pedido.telefono}
                    </p>
                    {pedido.email ? (
                      <a
                        href={`mailto:${pedido.email}`}
                        className="block break-all text-zinc-400 underline-offset-2 hover:text-white hover:underline"
                      >
                        {pedido.email}
                      </a>
                    ) : null}
                    {pedido.como_nos_conocio ? (
                      <p className="mt-1 text-xs text-zinc-400">
                        Nos conoció por: {pedido.como_nos_conocio}
                      </p>
                    ) : null}
                    <a
                      href={whatsappDeTelefono(pedido.telefono, textoWhatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex rounded-full border border-emerald-700/70 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:border-emerald-400 hover:text-emerald-200"
                    >
                      Escribir por WhatsApp
                    </a>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase">
                      Entrega
                    </p>
                    {pedido.metodo_entrega === "envio" ? (
                      <div className="mt-1 space-y-0.5 text-zinc-300">
                        <p>{pedido.direccion ?? "Sin dirección"}</p>
                        {pedido.barrio ? <p>Barrio: {pedido.barrio}</p> : null}
                        <p>
                          {[pedido.localidad, pedido.provincia]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                        {pedido.codigo_postal ? (
                          <p>CP {pedido.codigo_postal}</p>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-1 text-zinc-300">
                        Retiro en {pedido.punto_entrega ?? "Reconquista"}
                      </p>
                    )}
                    {pedido.notas ? (
                      <p className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-xs text-zinc-300">
                        Nota: {pedido.notas}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-zinc-800 pt-4">
                  <form
                    action={cambiarEstadoPedido}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <input type="hidden" name="id" value={pedido.id} />
                    <select
                      name="estado"
                      defaultValue={pedido.estado}
                      aria-label={`Estado del pedido #${pedido.numero}`}
                      className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 outline-none transition focus:border-zinc-500 focus-visible:ring-2 focus-visible:ring-[#ff5a1f]/50"
                    >
                      {Object.entries(ESTADOS_PEDIDO).map(([valor, info]) => (
                        <option key={valor} value={valor}>
                          {info.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-full bg-white px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                    >
                      Guardar estado
                    </button>
                  </form>

                  <Link
                    href={`/suplementos/pedido/${pedido.id}`}
                    className="rounded text-sm font-semibold text-emerald-400 transition hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                  >
                    Ver detalle →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
