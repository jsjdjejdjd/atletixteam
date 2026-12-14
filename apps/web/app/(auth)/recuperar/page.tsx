"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  AuthAlert,
  AuthField,
  AuthHeading,
  AuthSubmitButton,
  authInputClass,
  authLinkClass,
} from "@/components/auth/auth-ui";

export default function RecuperarPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(false);
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setError(
        "No se pudo enviar el email. Revisá el correo y volvé a intentar.",
      );
      setLoading(false);
      return;
    }

    setOk(true);
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AuthHeading
        title="Recuperá tu contraseña"
        subtitle="Escribí tu email y te mandamos un link para crear una contraseña nueva."
      />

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

      {error ? <AuthAlert>{error}</AuthAlert> : null}

      {ok ? (
        <AuthAlert tone="success">
          Si ese email tiene una cuenta en ATLETIX, ya te llegó el link para
          resetear la contraseña. Revisá también la carpeta de spam.
        </AuthAlert>
      ) : null}

      <AuthSubmitButton
        loading={loading}
        label="Enviar link"
        loadingLabel="Enviando…"
      />

      <p className="text-center text-sm text-zinc-400">
        <Link href="/login" className={authLinkClass}>
          Volver al ingreso
        </Link>
      </p>
    </form>
  );
}
