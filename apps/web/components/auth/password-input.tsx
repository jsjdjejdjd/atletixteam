"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { authInputClass } from "@/components/auth/auth-ui";

type PasswordInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & { id: string };

/** Input de contraseña con botón para mostrar/ocultar. */
export function PasswordInput({ id, className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        id={id}
        type={visible ? "text" : "password"}
        className={cn(authInputClass, "pr-24", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-pressed={visible}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg px-3 py-2 text-xs font-bold text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
      >
        {visible ? "Ocultar" : "Mostrar"}
      </button>
    </div>
  );
}
