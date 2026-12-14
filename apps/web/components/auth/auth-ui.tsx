import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Piezas visuales compartidas por las pantallas de acceso. */

export const authInputClass =
  "w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-base text-zinc-100 placeholder:text-zinc-400 outline-none transition focus:border-[#ff5a1f] focus-visible:ring-2 focus-visible:ring-[#ff5a1f]/50 sm:text-sm";

export const authLinkClass =
  "rounded font-semibold text-white underline-offset-2 transition hover:text-zinc-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]";

export const authMutedLinkClass =
  "rounded text-zinc-300 underline-offset-2 transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]";

export const authPrimaryButtonClass =
  "inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-60";

export function AuthHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-black tracking-tight text-balance sm:text-[1.7rem]">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{subtitle}</p>
      ) : null}
    </div>
  );
}

export function AuthField({
  id,
  label,
  hint,
  aside,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-zinc-200">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-zinc-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AuthAlert({
  tone = "error",
  children,
}: {
  tone?: "error" | "success";
  children: ReactNode;
}) {
  const isError = tone === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-4 py-3 text-sm leading-relaxed",
        isError
          ? "border-red-900/60 bg-red-950/40 text-red-200"
          : "border-emerald-900/60 bg-emerald-950/40 text-emerald-200",
      )}
    >
      {children}
    </p>
  );
}

export function AuthSubmitButton({
  loading,
  label,
  loadingLabel,
}: {
  loading: boolean;
  label: string;
  loadingLabel: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={cn(authPrimaryButtonClass, "mt-1")}
    >
      {loading ? loadingLabel : label}
    </button>
  );
}
