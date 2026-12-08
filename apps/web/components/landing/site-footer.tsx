import Link from "next/link";
import { LogoMark } from "./site-header";

export function SiteFooter() {
  return (
    <footer id="contacto" className="border-t border-zinc-900 py-12 pb-24 sm:pb-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-6 text-center">
        <div className="flex items-center gap-2.5">
          <LogoMark />
          <span className="font-extrabold tracking-widest">ATLETIX</span>
        </div>
        <p className="max-w-md text-sm text-zinc-500">
          Donde los fuertes se crean. Asesoramiento online de calistenia y
          street workout.
        </p>
        <div className="flex flex-col items-center gap-2 text-sm text-zinc-400">
          <p className="text-zinc-600">
            ¿Querés tu propia web con ATLETIX? Consultá por tu plan.
          </p>
        </div>
        <p className="text-xs text-zinc-700">
          © {new Date().getFullYear()} ATLETIX · Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
