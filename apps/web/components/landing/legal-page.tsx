import { siteConfig } from "@/config/site";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { WhatsAppFloat } from "./whatsapp-float";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <article className="mx-auto w-full max-w-3xl px-6 py-16 sm:py-20">
          <p className="text-sm font-bold tracking-[0.3em] text-zinc-400 uppercase">Legal</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">Última actualización: {updated}</p>

          <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-zinc-300">
            {children}
          </div>

          <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 text-center">
            <p className="font-bold text-zinc-100">¿Te quedó una duda?</p>
            <p className="mt-1 text-sm text-zinc-400">
              Escribime y te respondo personalmente.
            </p>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </article>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
