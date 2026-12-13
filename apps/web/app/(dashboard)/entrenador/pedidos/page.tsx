import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ESTADOS_PEDIDO, estadoPedido, formatearPrecio } from "@/lib/tienda";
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
  direccion: string | null;
  localidad: string | null;
  notas: string | null;
  mp_status: string | null;
  created_at: string;
  order_items: ItemRow[] | null;
};

const PAGO: Record<string, string> = {
  mercadopago: "MercadoPago",
  transferencia: "Transferencia",
  efectivo: "Efectivo",
};

export default async function PedidosAdminPage() {
  const { profile } = await requireProfile();
  if (profile.rol !== "admin") {
    return <p className="text-zinc-500">No tenés permiso para ver esta página.</p>;
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("orders")
    .select(
      "id, numero, estado, metodo_pago, metodo_entrega, punto_entrega, total, nombre_contacto, telefono, email, direccion, localidad, notas, mp_status, created_at, order_items(nombre, sabor, cantidad, subtotal)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const pedidos = (data ?? []) as PedidoRow[];

  return (
    <div className="flex flex-col gap-8">
      <section>
        <p className="text-sm font-medium text-zinc-500">Tienda</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Pedidos</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Últimos 100 pedidos. Cambiá el estado a medida que avanzás.
        </p>
      </section>

      {pedidos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-12 text-center text-sm text-zinc-500">
          Todavía no hay pedidos.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {pedidos.map((pedido) => {
            const estado = estadoPedido(pedido.estado);
            return (
              <article
                key={pedido.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-black">Pedido #{pedido.numero}</h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${estado.clase}`}
                      >
                        {estado.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {new Date(pedido.created_at).toLocaleString("es-AR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}{" "}
                      · {pedido.nombre_contacto} · {pedido.telefono}
                    </p>
                  </div>
                  <p className="text-xl font-black">
                    {formatearPrecio(Number(pedido.total))}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-bold tracking-widest text-zinc-500 uppercase">
                      Productos
                    </p>
                    <ul className="mt-1 space-y-1 text-zinc-300">
                      {(pedido.order_items ?? []).map((item, i) => (
                        <li key={i}>
                          {item.cantidad}× {item.nombre}
                          {item.sabor ? (
                            <span className="text-zinc-500"> · {item.sabor}</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold tracking-widest text-zinc-500 uppercase">
                      Entrega y pago
                    </p>
                    <p className="mt-1 text-zinc-300">
                      {pedido.metodo_entrega === "envio"
                        ? `Envío: ${pedido.direccion ?? ""}${
                            pedido.localidad ? `, ${pedido.localidad}` : ""
                          }`
                        : `Retiro: ${pedido.punto_entrega ?? "Reconquista"}`}
                    </p>
                    <p className="text-zinc-400">
                      {PAGO[pedido.metodo_pago] ?? pedido.metodo_pago}
                      {pedido.mp_status ? ` · MP: ${pedido.mp_status}` : ""}
                    </p>
                    {pedido.notas ? (
                      <p className="mt-1 text-xs text-zinc-500">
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
                      className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 outline-none transition focus:border-zinc-500"
                    >
                      {Object.entries(ESTADOS_PEDIDO).map(([valor, info]) => (
                        <option key={valor} value={valor}>
                          {info.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
                    >
                      Guardar estado
                    </button>
                  </form>

                  <div className="flex items-center gap-3">
                    {pedido.email ? (
                      <a
                        href={`mailto:${pedido.email}`}
                        className="text-xs text-zinc-500 transition hover:text-zinc-300"
                      >
                        {pedido.email}
                      </a>
                    ) : null}
                    <Link
                      href={`/suplementos/pedido/${pedido.id}`}
                      className="text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
                    >
                      Ver detalle →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
