export type Testimonial = {
  nombre: string;
  programa: string;
  texto: string;
  foto?: string; // opcional: ruta en /public/testimonios/...
};

// PONÉ esto en true cuando cargues testimonios reales.
export const SHOW_TESTIMONIALS = false;

// EDITAR: reemplazá estos ejemplos por testimonios reales de alumnos.
// Si no querés mostrar la sección todavía, dejá SHOW_TESTIMONIALS en false.
export const TESTIMONIALS: Testimonial[] = [
  {
    nombre: "EDITAR Nombre",
    programa: "EDITAR Programa",
    texto: "EDITAR: escribí acá una frase corta y real del alumno sobre su resultado.",
    foto: "",
  },
  {
    nombre: "EDITAR Nombre",
    programa: "EDITAR Programa",
    texto: "EDITAR: escribí acá una frase corta y real del alumno sobre su resultado.",
    foto: "",
  },
  {
    nombre: "EDITAR Nombre",
    programa: "EDITAR Programa",
    texto: "EDITAR: escribí acá una frase corta y real del alumno sobre su resultado.",
    foto: "",
  },
];
