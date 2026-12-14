import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/landing/legal-page";

export const metadata: Metadata = pageMetadata({
  title: "Política de privacidad | ATLETIX",
  description:
    "Qué datos guarda ATLETIX, para qué los usa, con quién los comparte y cómo podés ejercer tus derechos.",
  path: "/privacidad",
});

export default function PrivacidadPage() {
  return (
    <LegalPage title="Política de privacidad" updated="diciembre de 2026">
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">1. Responsable</h2>
        <p>
          ATLETIX, con base en {siteConfig.city}, {siteConfig.region}, Argentina,
          es responsable de los datos personales que se cargan en este sitio y en
          su aplicación. Podés contactarnos por WhatsApp al{" "}
          {siteConfig.whatsappDisplay}.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. Qué datos guardamos</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Datos de cuenta: nombre, apellido y email.</li>
          <li>
            Datos de entrenamiento: programas elegidos, sesiones, series, cargas,
            RIR, comentarios, progreso y videos que decidas subir.
          </li>
          <li>
            Datos de compras: nombre, contacto, dirección o localidad de entrega,
            productos y estado del pedido.
          </li>
          <li>Mensajes que nos enviás por la plataforma o por WhatsApp.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. Para qué los usamos</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Crear y administrar tu cuenta.</li>
          <li>Asignarte programas y darte seguimiento.</li>
          <li>Gestionar pedidos, pagos y entregas.</li>
          <li>Responder consultas y mejorar el servicio.</li>
          <li>Cumplir obligaciones legales cuando corresponda.</li>
        </ul>
        <p>
          No vendemos tus datos ni los usamos para publicidad de terceros. No
          enviamos newsletters sin tu consentimiento.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">4. Con quién los compartimos</h2>
        <p>
          Usamos proveedores de infraestructura para que el servicio funcione
          (por ejemplo, Supabase para la base de datos y autenticación, y Vercel
          para el hosting). También usamos MercadoPago cuando elegís pagar con
          esa plataforma.
        </p>
        <p>
          Estos proveedores tratan los datos necesarios para prestar el servicio.
          No compartimos información con terceros para fines publicitarios.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">5. Cookies y almacenamiento local</h2>
        <p>
          Usamos cookies o almacenamiento del navegador para mantener tu sesión
          iniciada y para guardar el carrito de suplementos. No usamos cookies
          publicitarias ni herramientas de analítica de terceros.
        </p>
        <p>
          Podés borrar estos datos desde la configuración de tu navegador. Si
          borrás la sesión, vas a tener que iniciar sesión nuevamente.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">6. Cuánto tiempo los guardamos</h2>
        <p>
          Conservamos los datos mientras tu cuenta esté activa o mientras sean
          necesarios para el servicio y para cumplir obligaciones legales. Si
          pedís la eliminación de tu cuenta, borramos o anonimizamos los datos que
          no estemos obligados a conservar.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">7. Tus derechos</h2>
        <p>
          Podés pedir acceso, rectificación, actualización o eliminación de tus
          datos, y oponerte a determinados usos. Escribinos por WhatsApp al{" "}
          {siteConfig.whatsappDisplay} y te respondemos.
        </p>
        <p>
          También podés presentar un reclamo ante la autoridad de protección de
          datos personales de Argentina.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">8. Seguridad y cambios</h2>
        <p>
          Aplicamos medidas razonables para proteger la información, pero ningún
          sistema es infalible. Si detectamos un incidente relevante, te vamos a
          informar según corresponda.
        </p>
        <p>
          Podemos actualizar esta política. La versión vigente es la publicada en
          esta página.
        </p>
      </section>
    </LegalPage>
  );
}
