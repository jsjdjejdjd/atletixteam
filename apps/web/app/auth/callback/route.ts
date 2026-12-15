import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Solo permitimos rutas internas ("/algo"); nada de "//", "/\\" ni URLs absolutas. */
function rutaSegura(valor: string | null): string | null {
  if (!valor) return null;
  if (!valor.startsWith("/") || valor.startsWith("//") || valor.startsWith("/\\")) {
    return null;
  }
  return valor;
}

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/** Nombre y apellido a partir de los datos que manda Google (o del registro por email). */
function nombresDesdeMetadata(meta: Record<string, unknown> | undefined): {
  nombre: string;
  apellido: string;
} {
  const completo = texto(meta?.full_name) || texto(meta?.name);
  const partes = completo.split(/\s+/).filter(Boolean);
  const nombre =
    texto(meta?.nombre) ||
    texto(meta?.given_name) ||
    partes[0] ||
    "";
  const apellido =
    texto(meta?.apellido) ||
    texto(meta?.family_name) ||
    partes.slice(1).join(" ");
  return { nombre, apellido };
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = rutaSegura(searchParams.get("next"));
  const errorParam = searchParams.get("error");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const nombres = nombresDesdeMetadata(user.user_metadata);

        const { data: perfil } = await supabase
          .from("profiles")
          .select("rol, nombre, apellido")
          .eq("id", user.id)
          .maybeSingle<{
            rol: string | null;
            nombre: string | null;
            apellido: string | null;
          }>();

        if (perfil) {
          // Al entrar con Google el trigger crea el perfil con nombre vacío
          // (solo lee "nombre"/"apellido"). Lo completamos una sola vez.
          const cambios: { nombre?: string; apellido?: string } = {};
          if (!perfil.nombre?.trim() && nombres.nombre) cambios.nombre = nombres.nombre;
          if (!perfil.apellido?.trim() && nombres.apellido) cambios.apellido = nombres.apellido;
          if (Object.keys(cambios).length > 0) {
            await supabase.from("profiles").update(cambios).eq("id", user.id);
          }
        } else {
          // Salvavidas por si el trigger no llegó a crear el perfil.
          try {
            const admin = createAdminClient();
            await admin.from("profiles").upsert(
              {
                id: user.id,
                email: user.email ?? null,
                nombre: nombres.nombre,
                apellido: nombres.apellido,
              },
              { onConflict: "id" },
            );
          } catch {
            // Si no se puede crear, el dashboard pedirá login de nuevo.
          }
        }

        const rol = perfil?.rol ?? "alumno";
        const destino = next ?? (rol === "admin" ? "/entrenador" : "/alumno");
        return NextResponse.redirect(`${origin}${destino}`);
      }
    }
  }

  if (errorParam === "access_denied") {
    return NextResponse.redirect(`${origin}/login?error=google_cancelado`);
  }

  return NextResponse.redirect(`${origin}/login?error=oauth`);
}
