export type Faq = {
  q: string;
  a: string;
};

/** Preguntas frecuentes públicas. Única fuente para home y /como-funciona. */
export const FAQS: Faq[] = [
  {
    q: "¿Necesito equipo?",
    a: "No. La base son los ejercicios con tu propio peso: dominadas, fondos y progresiones. Una barra fija alcanza para empezar.",
  },
  {
    q: "¿Sirve para arrancar de cero?",
    a: "Sí. Cada programa comienza por el nivel que te corresponde y las progresiones van subiendo de a poco, sin saltarte pasos.",
  },
  {
    q: "¿Puedo cambiar de programa cuando quiera?",
    a: "Por supuesto. Elegí el programa en el catálogo y empezá cuando quieras; podés cambiarlo en cualquier momento.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: "Depende del programa y del tipo de seguimiento. Escribime por WhatsApp y te paso la opción que mejor se adapta a tu objetivo (primera consulta sin compromiso).",
  },
  {
    q: "¿Cómo es el seguimiento?",
    a: "Recibís tu planificación, registrás tus entrenamientos y te doy ajustes según tu evolución. También podés consultarme por WhatsApp cuando lo necesites.",
  },
  {
    q: "¿Sirve para mujeres?",
    a: "Sí. Hay programas para todos los niveles y también GAP Funcional, pensado para mujeres que quieren entrenar glúteos, abdomen y piernas en gimnasio o en casa.",
  },
  {
    q: "¿Puedo entrenar en el gimnasio?",
    a: "Sí. Tengo programas para calistenia, para gimnasio/musculación y opciones que se adaptan según el equipamiento que tengas.",
  },
  {
    q: "¿Cuánto tarda en verse el progreso?",
    a: "Depende de tu punto de partida y tu constancia, pero en las primeras semanas ya vas a notar más orden, mejor técnica y mejores sensaciones. El progreso real se construye semana a semana.",
  },
];
