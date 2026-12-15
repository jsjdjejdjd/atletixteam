"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  AuthAlert,
  AuthField,
  AuthHeading,
  AuthSubmitButton,
  authInputClass,
  authLinkClass,
  authMutedLinkClass,
} from "@/components/auth/auth-ui";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { PasswordInput } from "@/components/auth/password-input";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [urlState, setUrlState] = useState<{
    redirect: string | null;
    error: string | null;
  }>({ redirect: null, error: null });

  useEffect(() => {
    // Sincroniza con la URL, que no existe durante el SSR.
    const params = new URLSearchParams(window.location.search);
    const r = params.get("redirect");
    const redirectParam =
      r && r.startsWith("/") && !r.startsWith("//") ? r : null;
    const e = params.get("error");
    const errorParam =
      e === "oauth"
        ? "No se pudo completar el ingreso con Google. Probá de nuevo o usá tu email."
        : e === "google_cancelado"
          ? "Cancelaste el ingreso con Google."
          : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lectura única del query string del navegador
    setUrlState({ redirect: redirectParam, error: errorParam });
  }, []);

  const redirect = urlState.redirect;
  const urlError = urlState.error;

  const registerHref = redirect
    ? `/register?redirect=${encodeURIComponent(redirect)}`
    : "/register";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(translateError(error.message));
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("rol")
      .eq("id", (await supabase.auth.getUser()).data.user?.id ?? "")
      .single();

    router.push(destinoSeguro(profile?.rol));
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AuthHeading
        title="Ingresá a tu cuenta"
        subtitle="Volvé a tu plan, tus registros y tu progreso."
      />

      {urlError && <AuthAlert>{urlError}</AuthAlert>}

      <GoogleAuthButton
        redirect={redirect}
        label="Continuar con Google"
        loadingLabel="Abriendo Google…"
      />

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-zinc-800" />
        <span className="text-xs font-medium text-zinc-400">
          o ingresá con tu email
        </span>
        <span className="h-px flex-1 bg-zinc-800" />
      </div>

      <AuthField id="email" label="Email">
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={authInputClass}
          placeholder="tu@email.com"
        />
      </AuthField>

      <AuthField
        id="password"
        label="Contraseña"
        aside={
          <Link href="/recuperar" className={`text-xs ${authMutedLinkClass}`}>
            ¿Olvidaste tu contraseña?
          </Link>
        }
      >
        <PasswordInput
          id="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </AuthField>

      {error && <AuthAlert>{error}</AuthAlert>}

      <AuthSubmitButton
        loading={loading}
        label="Ingresar"
        loadingLabel="Ingresando…"
      />

      <p className="text-center text-sm text-zinc-400">
        ¿No tenés cuenta?{" "}
        <Link href={registerHref} prefetch={false} className={authLinkClass}>
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}

function translateError(message: string): string {
  if (message.includes("Invalid login credentials"))
    return "Email o contraseña incorrectos.";
  if (message.includes("Email not confirmed"))
    return "Todavía no confirmaste tu email. Revisá tu casilla de correo.";
  if (message.includes("rate limit"))
    return "Demasiados intentos. Esperá unos minutos y volvé a intentar.";
  return "No se pudo ingresar. Verificá tus datos.";
}

function destinoSeguro(rol: string | null | undefined): string {
  if (typeof window !== "undefined") {
    const redirect = new URLSearchParams(window.location.search).get("redirect");
    if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
      return redirect;
    }
  }
  return rol === "admin" ? "/entrenador" : "/alumno";
}
