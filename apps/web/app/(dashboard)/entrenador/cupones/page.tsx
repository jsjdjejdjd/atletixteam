import { requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatearPrecio } from "@/lib/tienda";
import { alternarCupon, borrarCupon, crearCupon } from "./actions";

export const dynamic = "force-dynamic";

type CuponRow = {
  id: string;
  codigo: string;
  tipo: "porcentaje" | "monto";
  valor: number;
  activo: boolean;
  minimo_subtotal: number;
  usos_maximos: number | null;
  usos: number;
  expira_at: string | null;
  created_at: string;
};

const campo =
  "rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-zinc-500";

export default async function CuponesPage() {
  const { profile } = await requireProfile();
  if (profile.rol !== "admin") {
    return <p className="text-zinc-500">No tenés permiso para ver esta página.</p>;
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("coupons")
    .select(
      "id, codigo, tipo, valor, activo, minimo_subtotal, usos_maximos, usos, expira_at, created_at",
    )
    .order("created_at", { ascending: false });

  const cupones = (data ?? []) as CuponRow[];

  return (
    <div className="flex flex-col gap-8">
      <section>
        <p className="text-sm font-medium text-zinc-500">Tienda</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Cupones</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Creá códigos de descuento para tus clientes. Se aplican en el carrito.
        </p>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
        <h2 className="text-lg font-bold">Nuevo cupón</h2>
        <form
          action={crearCupon}
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
          <label className="col-span-2 flex flex-col gap-1 text-xs font-semibold text-zinc-400 sm:col-span-1">
            Código
            <input
              name="codigo"
              required
              pattern="[A-Za-z0-9_-]{3,24}"
              placeholder="ATLETIX10"
              autoComplete="off"
              className={`${campo} uppercase`}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-400">
            Tipo
            <select name="tipo" defaultValue="porcentaje" className={campo}>
              <option value="porcentaje">Porcentaje</option>
              <option value="monto">Monto fijo</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-400">
            Valor
            <input
              name="valor"
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="10"
              className={campo}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-400">
            Mínimo ($)
            <input
              name="minimo"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              className={campo}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-400">
            Usos máx.
            <input
              name="usos_maximos"
              type="number"
              min="1"
              step="1"
              placeholder="Sin límite"
              className={campo}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-400">
            Vence
            <input name="expira" type="date" className={campo} />
          </label>

          <button
            type="submit"
            className="col-span-2 self-end rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 sm:col-span-1"
          >
            Crear cupón
          </button>
        </form>
      </section>

      {cupones.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-12 text-center text-sm text-zinc-500">
          Todavía no creaste cupones.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {cupones.map((cupon) => {
            const valor =
              cupon.tipo === "porcentaje"
                ? `${Number(cupon.valor)}%`
                : formatearPrecio(Number(cupon.valor));
            const vencido =
              cupon.expira_at != null &&
              new Date(cupon.expira_at).getTime() < new Date().getTime();
            const agotado =
              cupon.usos_maximos != null && cupon.usos >= cupon.usos_maximos;

            return (
              <article
                key={cupon.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-black tracking-wide">
                      {cupon.codigo}
                    </h2>
                    <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-[11px] font-bold text-zinc-300">
                      {valor} de descuento
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        cupon.activo && !vencido && !agotado
                          ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                          : "border-zinc-700 bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {!cupon.activo
                        ? "Inactivo"
                        : vencido
                          ? "Vencido"
                          : agotado
                            ? "Agotado"
                            : "Activo"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-500">
                    Mínimo {formatearPrecio(Number(cupon.minimo_subtotal))} ·{" "}
                    {cupon.usos} usos
                    {cupon.usos_maximos != null
                      ? ` de ${cupon.usos_maximos}`
                      : " (sin límite)"}
                    {cupon.expira_at
                      ? ` · vence ${new Date(cupon.expira_at).toLocaleDateString(
                          "es-AR",
                        )}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <form action={alternarCupon}>
                    <input type="hidden" name="id" value={cupon.id} />
                    <input
                      type="hidden"
                      name="activo"
                      value={String(cupon.activo)}
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-white"
                    >
                      {cupon.activo ? "Desactivar" : "Activar"}
                    </button>
                  </form>

                  <form action={borrarCupon}>
                    <input type="hidden" name="id" value={cupon.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-red-900/70 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-950/40"
                    >
                      Eliminar
                    </button>
                  </form>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
