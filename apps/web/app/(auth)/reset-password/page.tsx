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
  authPrimaryButtonClass,
} from "@/components/auth/auth-ui";
import { PasswordInput } from "@/components/auth/password-input";

export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();

  const [listo, setListo] = useState(false);
  const [tieneLink, setTieneLink] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let vivo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!vivo) return;
      setTieneLink(Boolean(data.session));
      setListo(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      if (!vivo) return;
      setTieneLink(Boolean(sesion));
      setListo(true);
    });

    return () => {
      vivo = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("La contraseña tiene que tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(
        "No se pudo cambiar la contraseña. Volvé a pedir el link e intentá de nuevo.",
      );
      setLoading(false);
      return;
    }

    setOk(true);
    setLoading(false);
    setTimeout(() => {
      router.push("/login");
      router.refresh();
    }, 1500);
  }

  if (!listo) {
    return (
      <p role="status" className="py-8 text-center text-sm text-zinc-400">
        Verificando el link…
      </p>
    );
  }

  if (!tieneLink) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h1 className="text-2xl font-black tracking-tight text-balance">
          El link no es válido
        </h1>
        <p className="text-sm leading-relaxed text-zinc-400">
          Este link ya se usó o venció. Pedí uno nuevo y abrilo desde el mismo
          correo.
        </p>
        <Link
          href="/recuperar"
          className={`mx-auto mt-2 ${authPrimaryButtonClass} w-auto`}
        >
          Pedir un link nuevo
        </Link>
      </div>
    );
  }

  if (ok) {
    return (
      <AuthAlert tone="success">
        Contraseña actualizada. Te llevamos al ingreso…
      </AuthAlert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AuthHeading
        title="Creá una contraseña nueva"
        subtitle="Elegí una contraseña de al menos 6 caracteres."
      />

      <AuthField id="password" label="Contraseña nueva" hint="Mínimo 6 caracteres.">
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

      <AuthField id="confirm" label="Repetí la contraseña">
        <PasswordInput
          id="confirm"
          required
          minLength={6}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="••••••••"
        />
      </AuthField>

      {error ? <AuthAlert>{error}</AuthAlert> : null}

      <AuthSubmitButton
        loading={loading}
        label="Guardar contraseña"
        loadingLabel="Guardando…"
      />
    </form>
  );
}
