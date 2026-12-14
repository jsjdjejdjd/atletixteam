import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import {
  PanelEmptyState,
  PanelPageHeader,
  panelPrimaryButtonClass,
} from "@/components/dashboard/panel-ui";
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
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Tienda"
        title="Mis compras"
        description="Historial de pedidos de suplementos y su estado de pago."
      />

      {pedidos.length === 0 ? (
        <div className="flex flex-col gap-4">
          <PanelEmptyState
            title="Todavía no hiciste pedidos"
            description="Cuando compres suplementos van a aparecer acá."
          />
          <div>
            <Link href="/suplementos" className={panelPrimaryButtonClass}>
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
                className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 transition hover:border-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-bold">Pedido #{pedido.numero}</p>
                    <p className="mt-0.5 text-xs text-zinc-400">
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
