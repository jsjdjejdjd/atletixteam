"use client";

import { useState } from "react";
import { AuthAlert } from "@/components/auth/auth-ui";
import { createClient } from "@/lib/supabase/client";

type Props = {
  /** Ruta interna a la que volver después de entrar (ej: /suplementos/checkout). */
  redirect?: string | null;
  label: string;
  loadingLabel?: string;
};

const buttonClass =
  "inline-flex w-full items-center justify-center gap-3 rounded-full border border-zinc-700 bg-zinc-950/60 px-6 py-3.5 text-sm font-bold text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Botón de ingreso/registro con Google (OAuth vía Supabase).
 * Sirve tanto para iniciar sesión como para crear cuenta: si el email de
 * Google no tiene cuenta, Supabase la crea y el trigger de perfiles la arma.
 */
export function GoogleAuthButton({
  redirect,
  label,
  loadingLabel = "Abriendo Google…",
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setError(null);
    setLoading(true);

    try {
      // Si el proveedor todavía no está activado en Supabase, mostramos un
      // aviso claro en vez de mandar al usuario a una pantalla de error.
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && anon) {
        const res = await fetch(`${url}/auth/v1/settings`, {
          headers: { apikey: anon },
        });
        if (res.ok) {
          const settings = (await res.json()) as {
            external?: { google?: boolean };
          };
          if (!settings.external?.google) {
            setError(
              "El ingreso con Google todavía no está activado. Probá con tu email.",
            );
            setLoading(false);
            return;
          }
        }
      }

      const supabase = createClient();
      const callback = new URL("/auth/callback", window.location.origin);
      const next =
        redirect && redirect.startsWith("/") && !redirect.startsWith("//")
          ? redirect
          : null;
      if (next) callback.searchParams.set("next", next);

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callback.toString(),
          queryParams: { prompt: "select_account" },
        },
      });

      if (oauthError) {
        setError(
          "No se pudo abrir el ingreso con Google. Probá de nuevo o usá tu email.",
        );
        setLoading(false);
      }
    } catch {
      setError(
        "No se pudo abrir el ingreso con Google. Revisá tu conexión y probá de nuevo.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={buttonClass}
      >
        <GoogleLogo />
        {loading ? loadingLabel : label}
      </button>
      {error && <AuthAlert>{error}</AuthAlert>}
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.1 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.3a7.2 7.2 0 0 1 0-4.6V6.61H1.28a12 12 0 0 0 0 10.78l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l3.99 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}
