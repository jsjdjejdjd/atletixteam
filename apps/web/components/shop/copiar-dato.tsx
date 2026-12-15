"use client";

import { useState } from "react";

/** Botón chico para copiar un dato (alias, CBU) al portapapeles. */
export function CopiarDato({
  valor,
  etiqueta,
}: {
  valor: string;
  etiqueta: string;
}) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin permisos de portapapeles: el dato igual queda visible en pantalla.
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      aria-label={`Copiar ${etiqueta}`}
      className="ml-1 inline-flex shrink-0 items-center rounded-full border border-sky-400/40 px-2 py-0.5 text-[10px] font-semibold text-sky-100 transition hover:border-sky-300 hover:bg-sky-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
    >
      {copiado ? "Copiado ✓" : "Copiar"}
    </button>
  );
}
