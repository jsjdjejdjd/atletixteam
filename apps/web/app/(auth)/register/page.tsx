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

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [redirect, setRedirect] = useState<string | null>(null);

  useEffect(() => {
    // Sincroniza con la URL, que no existe durante el SSR.
    const r = new URLSearchParams(window.location.search).get("redirect");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lectura única del query string del navegador
    if (r && r.startsWith("/") && !r.startsWith("//")) setRedirect(r);
  }, []);

  const loginHref = redirect
    ? `/login?redirect=${encodeURIComponent(redirect)}`
    : "/login";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre, apellido } },
    });

    if (error) {
      setError(translateError(error.message));
      setLoading(false);
      return;
    }

    if (!data.session) {
      setMessage(
        "Cuenta creada. Revisá tu email para confirmarla y después iniciá sesión.",
      );
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("rol")
      .eq("id", data.user?.id ?? "")
      .single();

    router.push(destinoSeguro(profile?.rol));
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AuthHeading
        title="Creá tu cuenta"
        subtitle="Entrená con un plan a tu medida, desde donde estés."
      />

      <GoogleAuthButton
        redirect={redirect}
        label="Registrarte con Google"
        loadingLabel="Abriendo Google…"
      />

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-zinc-800" />
        <span className="text-xs font-medium text-zinc-400">
          o creá tu cuenta con tu email
        </span>
        <span className="h-px flex-1 bg-zinc-800" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthField id="nombre" label="Nombre">
          <input
            id="nombre"
            type="text"
            required
            autoComplete="given-name"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className={authInputClass}
            placeholder="Juan"
          />
        </AuthField>
        <AuthField id="apellido" label="Apellido">
          <input
            id="apellido"
            type="text"
            required
            autoComplete="family-name"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            className={authInputClass}
            placeholder="Pérez"
          />
        </AuthField>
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

      <AuthField id="password" label="Contraseña" hint="Mínimo 6 caracteres.">
        <PasswordInput
          id="password"
          required
          minLength={6}
          autoComplete="new-password"
          aria-describedby="password-hint"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </AuthField>

      {error && <AuthAlert>{error}</AuthAlert>}

      {message && <AuthAlert tone="success">{message}</AuthAlert>}

      <AuthSubmitButton
        loading={loading}
        label="Crear mi cuenta"
        loadingLabel="Creando cuenta…"
      />

      <p className="text-center text-sm text-zinc-400">
        ¿Ya tenés cuenta?{" "}
        <Link href={loginHref} prefetch={false} className={authLinkClass}>
          Ingresar
        </Link>
      </p>

      <p className="text-center text-xs leading-relaxed text-zinc-400">
        Al crear tu cuenta aceptás los{" "}
        <Link
          href="/terminos"
          className={`underline underline-offset-2 ${authMutedLinkClass}`}
        >
          términos de uso
        </Link>{" "}
        y la{" "}
        <Link
          href="/privacidad"
          className={`underline underline-offset-2 ${authMutedLinkClass}`}
        >
          política de privacidad
        </Link>
        . Entrenar implica riesgos: consultá el{" "}
        <Link
          href="/aviso-de-salud"
          className={`underline underline-offset-2 ${authMutedLinkClass}`}
        >
          aviso de salud
        </Link>
        .
      </p>
    </form>
  );
}

function translateError(message: string): string {
  if (message.includes("already registered"))
    return "Ese email ya tiene una cuenta. Probá iniciar sesión.";
  if (message.includes("password"))
    return "La contraseña debe tener al menos 6 caracteres.";
  if (message.includes("rate") || message.includes("limit"))
    return "Hay muchos registros en poco tiempo. Esperá unos minutos y probá de nuevo.";
  return "No se pudo crear la cuenta. Verificá los datos.";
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
