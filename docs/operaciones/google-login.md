# Ingreso y registro con Google

Los clientes y alumnos pueden entrar o crear su cuenta con Google desde
`/login` y `/register`. El botón figura arriba del formulario de email.

## Qué ya está hecho en el código

- Botón **Continuar con Google** en `/login` y **Registrarte con Google** en
  `/register` (`components/auth/google-auth-button.tsx`). Si el cliente venía
  del carrito, el parámetro `redirect=/suplementos/checkout` se conserva y
  después de entrar con Google vuelve directo al checkout.
- Callback en `/auth/callback` (`app/auth/callback/route.ts`): intercambia el
  código por sesión, completa `nombre` y `apellido` del perfil con los datos
  de Google si estaban vacíos y redirige:
  - a la ruta interna de `redirect` si existía (solo se aceptan rutas que
    empiezan con `/`, nunca URLs externas);
  - si no, a `/entrenador` para administradores y a `/alumno` para el resto.
- Si el usuario cancela o falla el ingreso, vuelve a `/login` con un mensaje
  claro.
- Mientras el proveedor no esté activado en Supabase, el botón muestra
  "El ingreso con Google todavía no está activado. Probá con tu email." en
  vez de romper.

No hace falta cargar el Client ID ni el Client Secret en Vercel: los usa
Supabase Auth del lado del servidor.

## Configuración (una sola vez)

### 1. Google Cloud Console

1. Entrar a <https://console.cloud.google.com/> y crear (o elegir) un
   proyecto, por ejemplo `ATLETIX Web`.
2. Ir a **APIs y servicios → Pantalla de consentimiento de OAuth**
   (en la consola nueva: **Google Auth Platform → Branding / Getting started**).
   - Tipo de usuario: **Externo**.
   - Nombre de la app: `ATLETIX`.
   - Email de asistencia y email del desarrollador: el del coach.
   - Guardar. En **Audience / Testing**: si la app queda en modo *Testing*,
     solo los emails agregados como test users pueden entrar. Para que
     cualquier cliente entre con Google, publicar la app (**Publish app**).
   - Ámbitos: alcanzan los básicos `openid`, `email`, `profile`.
3. Ir a **APIs y servicios → Credenciales → Crear credenciales → ID de
   cliente de OAuth → Aplicación web**.
   - Nombre: `ATLETIX Web`.
   - **Orígenes de JavaScript autorizados**:
     - `https://www.atletix.online`
     - `http://localhost:3000` (solo si se prueba en local)
   - **URI de redireccionamiento autorizados**:
     - `https://gbjlznngxihkclylbckb.supabase.co/auth/v1/callback`
   - Crear y copiar **Client ID** y **Client Secret**.

### 2. Supabase

1. Entrar al proyecto `gbjlznngxihkclylbckb` → **Authentication → Providers**
   (o *Sign In / Providers*) → **Google** → activar **Enable**.
2. Pegar **Client ID** y **Client Secret** de Google y guardar.
3. Ir a **Authentication → URL Configuration**:
   - **Site URL**: `https://www.atletix.online`
   - **Redirect URLs**: agregar
     - `https://www.atletix.online/auth/callback`
     - `http://localhost:3000/auth/callback` (para pruebas locales)
     - `https://*.vercel.app/auth/callback` (opcional, si se prueba en previews)

## Cómo probar

1. Abrir <https://www.atletix.online/login> y tocar **Continuar con Google**.
2. Elegir una cuenta de Google.
3. Resultado esperado:
   - Si es un cliente nuevo: entra a `/alumno` (se crea su perfil y su
     `athlete` automáticamente) o a `/suplementos/checkout` si venía del
     carrito.
   - Si ya tenía cuenta con el mismo email: Supabase vincula la identidad de
     Google a la cuenta existente (el email ya viene verificado por Google).
   - Si es administrador: cae en `/entrenador`.

## Si algo falla

- **"redirect_uri_mismatch"** en la pantalla de Google: revisar que el URI
  autorizado sea exactamente
  `https://gbjlznngxihkclylbckb.supabase.co/auth/v1/callback`.
- **"El ingreso con Google todavía no está activado"**: falta activar el
  proveedor en Supabase (paso 2.1).
- **Google muestra "Acceso bloqueado: esta app no completó el proceso de
  verificación"**: la app de Google Cloud sigue en modo *Testing*; publicarla
  o agregar el email como test user.
- **Vuelve a `/login?error=oauth`**: revisar que la Redirect URL
  `https://www.atletix.online/auth/callback` esté en Supabase → URL
  Configuration.
