import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/landing/legal-page";

export const metadata: Metadata = pageMetadata({
  title: "Términos de uso | ATLETIX",
  description:
    "Condiciones de uso de la web y la app de ATLETIX: cuentas, programas, compras, contenidos y responsabilidad.",
  path: "/terminos",
});

export default function TerminosPage() {
  return (
    <LegalPage title="Términos de uso" updated="diciembre de 2026">
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">1. Quiénes somos</h2>
        <p>
          ATLETIX es un proyecto de coaching deportivo con base en {siteConfig.city},{" "}
          {siteConfig.region}, Argentina. Ofrece programas de entrenamiento,
          seguimiento y una tienda de suplementos a través de este sitio y de su
          aplicación.
        </p>
        <p>
          Al crear una cuenta o usar el sitio aceptás estos términos. Si no estás
          de acuerdo, no uses el servicio.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. Tu cuenta</h2>
        <p>
          Para acceder a los programas y a tu seguimiento necesitás una cuenta.
          Sos responsable de que los datos que cargues sean verdaderos y de
          mantener tu contraseña en resguardo.
        </p>
        <p>
          Las cuentas son personales. No está permitido compartir el acceso,
          revender contenidos ni usar la plataforma para perjudicar a otras
          personas.
        </p>
        <p>
          Si sos menor de edad, necesitás la autorización y el acompañamiento de
          tu madre, padre o tutor legal.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. Programas y contenidos</h2>
        <p>
          Los programas, rutinas, videos y textos tienen fines educativos y de
          acondicionamiento físico. Están pensados para personas sanas y no
          reemplazan una evaluación médica ni un tratamiento.
        </p>
        <p>
          La respuesta al entrenamiento depende de cada persona. No garantizamos
          resultados específicos de fuerza, composición corporal o rendimiento.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">4. Compras y pagos</h2>
        <p>
          Los precios, medios de pago, costos de envío y formas de entrega se
          muestran antes de confirmar cada compra. La disponibilidad de productos
          puede variar.
        </p>
        <p>
          Los pagos con MercadoPago se procesan en la plataforma de MercadoPago.
          Las transferencias y los pagos en efectivo se coordinan por WhatsApp.
          Cuando corresponda, vas a recibir el comprobante o la confirmación del
          pedido.
        </p>
        <p>
          Las cancelaciones, cambios y devoluciones se rigen por lo informado al
          momento de la compra y por la legislación argentina de defensa del
          consumidor.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">5. Contenidos y propiedad intelectual</h2>
        <p>
          Los textos, imágenes, videos, marcas, programas y demás contenidos de
          ATLETIX pertenecen a sus autores. No podés copiarlos, publicarlos ni
          venderlos sin autorización.
        </p>
        <p>
          Cuando subís un video o comentario, nos autorizás a usarlo únicamente
          para darte feedback y para el funcionamiento del servicio.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">6. Uso responsable</h2>
        <p>
          No está permitido intentar acceder a cuentas ajenas, interferir con el
          funcionamiento del sitio, subir contenido ilegal o usar la plataforma
          para acosar a otras personas.
        </p>
        <p>
          Podemos suspender cuentas que incumplan estos términos o que pongan en
          riesgo a otros usuarios.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">7. Responsabilidad</h2>
        <p>
          Entrenar implica riesgos. Vos decidís cómo, cuándo y con qué intensidad
          entrenás. Antes de empezar, consultá con un profesional de la salud y
          leé el{" "}
          <a href="/aviso-de-salud" className="font-semibold text-white underline">
            aviso de salud
          </a>
          .
        </p>
        <p>
          En la medida permitida por la ley, ATLETIX no se responsabiliza por
          lesiones, daños o perjuicios derivados del uso indebido de los
          contenidos o de la omisión de una consulta médica.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">8. Cambios y contacto</h2>
        <p>
          Podemos actualizar estos términos para reflejar cambios en el servicio.
          La versión vigente es la publicada en esta página.
        </p>
        <p>
          Para consultas, escribinos por WhatsApp al {siteConfig.whatsappDisplay}.
        </p>
      </section>
    </LegalPage>
  );
}
