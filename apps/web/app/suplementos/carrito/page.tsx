import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { getAuthContext } from "@/lib/auth";
import { privateMetadata } from "@/lib/metadata";
import { CarritoCliente } from "./carrito-cliente";

export const dynamic = "force-dynamic";

export const metadata: Metadata = privateMetadata(
  "Carrito | ATLETIX",
  "Revisá tu pedido de suplementos y finalizá la compra.",
);

export default async function CarritoPage() {
  const ctx = await getAuthContext();
  const nombre = [ctx?.profile.nombre, ctx?.profile.apellido]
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
              Tu carrito
            </h1>
            <p className="mt-2 text-zinc-400">
              Revisá los productos, aplicá tu cupón y finalizá la compra.
            </p>

            <div className="mt-10">
              <CarritoCliente logueado={Boolean(ctx)} nombre={nombre} />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
