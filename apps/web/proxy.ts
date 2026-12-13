import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SB_COOKIE_PREFIX = `sb-${SUPABASE_URL.split("//")[1].split(".")[0]}`;
const AUTH_COOKIE = `${SB_COOKIE_PREFIX}-auth-token`;

/** ¿Hay una cookie de sesión de Supabase en el request? */
function hasAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((c) => c.name === AUTH_COOKIE || c.name.startsWith(`${AUTH_COOKIE}.`));
}

/** No hay sesión: limpiamos cualquier resto de cookies de Supabase. */
function clearSupabaseCookies(request: NextRequest, response: NextResponse) {
  request.cookies
    .getAll()
    .filter((c) => c.name.startsWith(SB_COOKIE_PREFIX))
    .forEach((c) => response.cookies.set({ name: c.name, value: "", maxAge: 0 }));
}

/** Redirige conservando las cookies que Supabase haya renovado en la respuesta. */
function redirectWithCookies(
  request: NextRequest,
  pathname: string,
  response: NextResponse,
  withRedirectedFlag = false
): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  if (withRedirectedFlag) url.searchParams.set("redirected", "true");

  const redirect = NextResponse.redirect(url);
  for (const cookie of response.headers.getSetCookie()) {
    redirect.headers.append("set-cookie", cookie);
  }
  return redirect;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAuthPage =
    pathname.startsWith("/login") || pathname.startsWith("/register");
  const isProtected =
    pathname.startsWith("/alumno") || pathname.startsWith("/entrenador");

  // Camino rápido: sin cookie de sesión no hay nada que renovar ni verificar.
  // Evitamos crear el cliente de Supabase (y su viaje a la red) en cada visita.
  if (!hasAuthCookie(request)) {
    if (isProtected) {
      const response = NextResponse.next({ request });
      clearSupabaseCookies(request, response);
      return redirectWithCookies(request, "/login", response, true);
    }
    const response = NextResponse.next({ request });
    clearSupabaseCookies(request, response);
    return response;
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // getClaims() verifica el JWT localmente (sin ir al servidor de Auth) cuando
  // el proyecto usa claves asimétricas. Es mucho más rápido que getUser() y
  // sigue validando la firma del token.
  const {
    data: claimsData,
    error: claimsError,
  } = await supabase.auth.getClaims();
  const user = !claimsError && claimsData?.claims.sub
    ? { id: claimsData.claims.sub }
    : null;

  // Self-heal: limpiar cookies de Supabase viejas/rotas cuando no hay sesión válida
  if (!user) {
    clearSupabaseCookies(request, response);
  }

  // Sin sesión → no puede entrar a áreas privadas
  if (!user && isProtected) {
    return redirectWithCookies(request, "/login", response, true);
  }

  // Con sesión → redirigir al dashboard de su rol (no a landing)
  if (user && isAuthPage) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("rol")
      .eq("id", user.id)
      .single();
    return redirectWithCookies(
      request,
      profile?.rol === "admin" ? "/entrenador" : "/alumno",
      response
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/alumno/:path*",
    "/entrenador/:path*",
    "/login",
    "/register",
  ],
};
