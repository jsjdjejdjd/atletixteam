import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/landing/legal-page";

export const metadata: Metadata = pageMetadata({
  title: "Aviso de salud | ATLETIX",
  description:
    "ATLETIX ofrece información y programas de entrenamiento con fines educativos. No reemplaza la consulta médica.",
  path: "/aviso-de-salud",
});

export default function AvisoDeSaludPage() {
  return (
    <LegalPage title="Aviso de salud" updated="diciembre de 2026">
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Entrenar es saludable, pero no es un acto médico</h2>
        <p>
          Los contenidos de ATLETIX —programas, rutinas, videos, textos y
          recomendaciones— tienen fines educativos y de acondicionamiento físico.
          No constituyen diagnóstico, tratamiento ni asesoramiento médico.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Antes de empezar</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Consultá con un profesional de la salud si tenés una lesión, una
            enfermedad crónica, dolor persistente, presión alta, problemas
            cardíacos o alguna condición que pueda verse afectada por el
            ejercicio.
          </li>
          <li>
            Si estás embarazada o en posparto, buscá una evaluación y un
            acompañamiento profesional específicos.
          </li>
          <li>
            Si sos menor de edad, entrená con la autorización y supervisión de tu
            madre, padre o tutor legal.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Durante el entrenamiento</h2>
        <p>
          Frená y buscá atención si sentís dolor agudo, mareo, falta de aire
          anormal, presión en el pecho o cualquier síntoma que te preocupe. No
          entrenes a través del dolor.
        </p>
        <p>
          La técnica correcta y la progresión gradual importan más que la carga o
          la velocidad con la que avanzás. Si un ejercicio no se adapta a tu
          nivel, cambiá la variante o consultanos.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Suplementos y alimentación</h2>
        <p>
          Los suplementos no reemplazan una alimentación completa ni un
          tratamiento médico. Antes de consumirlos, consultá con un médico o
          nutricionista, especialmente si tomás medicación, tenés una condición de
          salud o estás embarazada.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Responsabilidad individual</h2>
        <p>
          Cada persona es responsable de adaptar el entrenamiento a su estado
          físico y de detenerse cuando corresponde. ATLETIX no puede garantizar
          resultados ni asumir responsabilidad por lesiones derivadas de la
          omisión de una consulta médica o del uso indebido de los contenidos.
        </p>
        <p>
          Ante una emergencia, comunicate con los servicios de emergencia de tu
          localidad.
        </p>
      </section>
    </LegalPage>
  );
}
