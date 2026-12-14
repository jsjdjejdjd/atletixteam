import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { getAuthContext } from "@/lib/auth";
import { privateMetadata } from "@/lib/metadata";
import { CheckoutForm } from "./checkout-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = privateMetadata(
  "Finalizar compra | ATLETIX",
  "Elegí el método de pago y la forma de entrega de tu pedido.",
);

export default async function CheckoutPage() {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login?redirect=%2Fsuplementos%2Fcheckout");

  const { data: perfil } = await ctx.supabase
    .from("profiles")
    .select("telefono")
    .eq("id", ctx.user.id)
    .maybeSingle<{ telefono: string | null }>();

  const nombre = [ctx.profile.nombre, ctx.profile.apellido]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-5xl px-6">
            <p className="text-sm font-bold tracking-[0.3em] text-zinc-400 uppercase">
              Tienda
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Finalizar compra
            </h1>
            <p className="mt-2 text-zinc-400">
              Completá tus datos, elegí cómo pagar y cómo recibir el pedido.
            </p>

            <div className="mt-10">
              <CheckoutForm
                nombreInicial={nombre}
                emailInicial={ctx.profile.email ?? ""}
                telefonoInicial={perfil?.telefono ?? ""}
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
