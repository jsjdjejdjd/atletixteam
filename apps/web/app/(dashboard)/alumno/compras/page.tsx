import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { EmptyState } from "@/components/ui";
import { estadoPedido, formatearPrecio } from "@/lib/tienda";

export const dynamic = "force-dynamic";

type PedidoRow = {
  id: string;
  numero: number;
  estado: string;
  total: number;
  metodo_pago: string;
  metodo_entrega: string;
  created_at: string;
};

const PAGO: Record<string, string> = {
  mercadopago: "MercadoPago",
  transferencia: "Transferencia",
  efectivo: "Efectivo",
};

export default async function MisComprasPage() {
  const { supabase, user } = await requireProfile();

  const { data } = await supabase
    .from("orders")
    .select("id, numero, estado, total, metodo_pago, metodo_entrega, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const pedidos = (data ?? []) as PedidoRow[];

  return (
    <div className="flex flex-col gap-8">
      <section>
        <p className="text-sm font-medium text-zinc-500">Tienda</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Mis compras</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Historial de pedidos de suplementos y su estado de pago.
        </p>
      </section>

      {pedidos.length === 0 ? (
        <div className="flex flex-col gap-4">
          <EmptyState
            title="Todavía no hiciste pedidos"
            description="Cuando compres suplementos van a aparecer acá."
          />
          <div>
            <Link
              href="/suplementos"
              className="inline-flex rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              Ver suplementos
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {pedidos.map((pedido) => {
            const estado = estadoPedido(pedido.estado);
            return (
              <Link
                key={pedido.id}
                href={`/suplementos/pedido/${pedido.id}`}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 transition hover:border-zinc-600"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-bold">Pedido #{pedido.numero}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {new Date(pedido.created_at).toLocaleDateString("es-AR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {PAGO[pedido.metodo_pago] ?? pedido.metodo_pago} ·{" "}
                      {pedido.metodo_entrega === "envio" ? "Envío" : "Retiro"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${estado.clase}`}
                    >
                      {estado.label}
                    </span>
                    <span className="text-lg font-black">
                      {formatearPrecio(Number(pedido.total))}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
