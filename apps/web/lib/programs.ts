import { siteConfig } from "@/config/site";

/**
 * Contenido público de los programas.
 *
 * Es la única fuente para la home y para /programas: así los textos, niveles y
 * links de contacto no se contradicen entre páginas.
 *
 * Regla: no agregar precios, certificaciones ni métricas que no estén
 * confirmadas. Los precios quedan vacíos hasta tener el dato real.
 */

export type Programa = {
  slug: string;
  nombre: string;
  kicker: string;
  imagen: string;
  imagenAlt: string;
  /** Descripción larga para la página de programas. */
  desc: string;
  /** Resumen corto para las tarjetas de la home. */
  resumen: string;
  niveles: string[];
  disciplinas?: string[];
  puntos: string[];
  cta: string;
  /** Link específico de WhatsApp (si no, se arma con el nombre). */
  whatsapp?: string;
  /** Vacío hasta confirmar el precio real. */
  precio: string;
};

export const NIVELES_BASE = [
  "Principiante (desde cero)",
  "Intermedio",
  "Avanzado",
  "Élite",
];

export const PROGRAMAS: Programa[] = [
  {
    slug: "calistenia-desde-cero",
    nombre: "Arrancá desde cero",
    kicker: "Calistenia",
    imagen: "/programas/calistenia-desde-cero.jpg",
    imagenAlt: "Persona entrenando calistenia al aire libre",
    desc: "El primer paso es el más importante. Nosotros te lo hacemos fácil. ¿Hace años que no entrenás, o nunca lo hiciste? Perfecto, este plan es para vos. Empezamos de a poco, sin presión y a tu ritmo. Primero construimos el hábito; la fuerza viene sola.",
    resumen:
      "Para volver a moverte o empezar de cero. Sin equipo, sin experiencia y a tu ritmo.",
    niveles: NIVELES_BASE,
    puntos: [
      "Rutinas cortas que realmente vas a cumplir",
      "Sin equipamiento ni experiencia: entrenás en casa, hoy mismo",
      "Arrancás desde tu nivel real, no desde el de otro",
    ],
    cta: "Quiero empezar ahora →",
    precio: "",
  },
  {
    slug: "rendimiento",
    nombre: "Rendimiento",
    kicker: "Calistenia",
    imagen: "/programas/rendimiento-calistenia.jpg",
    imagenAlt: "Atleta entrenando calistenia",
    desc: "Dejá de adivinar. Empezá a progresar. Planes serios para quienes quieren más fuerza y verla reflejada en los números, semana a semana.",
    resumen:
      "Más fuerza y progreso medible, con planificación, cargas y ajustes semana a semana.",
    niveles: NIVELES_BASE,
    puntos: [
      "Fuerza con tu peso corporal y con cargas",
      "RIR, descargas y seguimiento para que nunca te estanques",
    ],
    cta: "Quiero mejorar mi rendimiento →",
    precio: "",
  },
  {
    slug: "nivel-competitivo",
    nombre: "Nivel competitivo",
    kicker: "Calistenia y fuerza",
    imagen: "/programas/nivel-competitivo.jpg",
    imagenAlt: "Atleta en competencia de calistenia",
    desc: "Entrená como un atleta. Competí como uno. Elegí tu disciplina y te armamos la ruta para llegar a la competencia en tu mejor forma.",
    resumen:
      "Preparación específica para competir en tu disciplina, con bloques, picos y descargas.",
    niveles: NIVELES_BASE,
    disciplinas: ["Powerlifting", "Power Free", "Básicos"],
    puntos: [
      "Planificación específica para tu disciplina",
      "Bloques, picos y descargas para llegar en el punto justo",
      "Seguimiento constante y ajustes según tu evolución",
    ],
    cta: "Quiero competir, ¿me ayudás? →",
    precio: "",
  },
  {
    slug: "musculacion-gimnasio",
    nombre: "Musculación / Gimnasio",
    kicker: "Gimnasio",
    imagen: "/programas/musculacion-gimnasio.jpg",
    imagenAlt: "Persona entrenando en el gimnasio",
    desc: "Ir al gimnasio no alcanza. Hay que ir con un plan. ¿Entrenás pero sentís que no avanzás? Te armamos una planificación a tu medida para que cada semana sume de verdad, sin perder tiempo ni energía.",
    resumen:
      "Fuerza y volumen con un plan claro, para dejar de entrenar a ciegas en el gimnasio.",
    niveles: NIVELES_BASE,
    puntos: [
      "Rutinas según tu objetivo: fuerza, volumen o ambas",
      "Cargas, series y RIR planificados especialmente para vos",
      "Seguimiento y ajustes según cómo evolucionás",
    ],
    cta: "Quiero mi planificación →",
    precio: "",
  },
  {
    slug: "gap-funcional",
    nombre: "GAP Funcional",
    kicker: "Para mujeres · Gimnasio y casa",
    imagen: "/programas/gap-funcional.jpg",
    imagenAlt: "Mujer entrenando glúteos, abdomen y piernas",
    desc: "Fuerza, tono y energía. Entrená con un plan, no a ciegas. Un programa pensado para trabajar glúteos, abdomen y piernas con ejercicios funcionales, progresivos y adaptados a tu nivel. Sin extremos, sin mil horas: entrenás mejor y ves cambios reales.",
    resumen:
      "Glúteos, abdomen y piernas con progresión real. En gimnasio o en casa.",
    niveles: ["Principiante (desde cero)", "Intermedio", "Avanzado"],
    puntos: [
      "Rutinas de 3 o 4 días por semana, de 1 hora o menos",
      "Podés entrenar en el gimnasio o en casa, con poco equipamiento",
      "Fuerza + movilidad + core, no solo estética",
      "Progresión semanal y ajustes según tu evolución",
      "Seguimiento personalizado por WhatsApp",
    ],
    cta: "Quiero mi plan GAP →",
    whatsapp:
      "https://wa.me/5493482651550?text=Hola!%20Quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20el%20programa%20GAP%20Funcional.",
    precio: "",
  },
];

/** Link de WhatsApp con el nombre del programa ya cargado. */
export function linkProgramaWhatsApp(nombre: string): string {
  const texto = `Hola! Quiero más información sobre el programa ${nombre}.`;
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(texto)}`;
}
