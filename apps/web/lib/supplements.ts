export type Producto = {
  id: string;
  marca: string;
  nombre: string;
  descripcion: string;
  precio: number | null;
  imagen: string;
  etiqueta?: string;
  /** Texto opcional de ahorro para combos/promos. Ej: "$8.000". Solo se muestra si está completo. */
  ahorro?: string;
  detalles?: string[];
  sabores?: string[];
  nota?: string;
  /** Imagen con fondo claro: se mezcla con la tarjeta oscura para disimularlo. */
  fondoClaro?: boolean;
};

// ============================================================
// NÚMERO DE WHATSAPP (configurable)
// ============================================================
export const WHATSAPP_NUMERO = "5493482651550";

const WHATSAPP_MENSAJE_BASE = "Hola Gonzalo! Quiero consultar por";

// ============================================================
// PRODUCTOS — cambiá los precios DIRECTAMENTE acá ($65.000 = 65000)
// ============================================================
export const PRODUCTOS: Producto[] = [
  {
    id: "proteina-1kg",
    marca: "Star Nutrition",
    nombre: "Whey Protein 1 kg",
    descripcion: "Proteína de suero de leche para complementar tu alimentación, recuperar mejor y desarrollar masa muscular.",
    precio: 85000,
    imagen: "/suplementos/proteina-1kg.webp",
    sabores: ["Chocolate", "Vainilla", "Frutilla"],
    detalles: [
      "La Whey Protein de Star Nutrition es un suplemento de proteína de suero de leche diseñado para complementar la alimentación diaria y facilitar el aporte de proteínas que el cuerpo necesita para recuperarse y desarrollar masa muscular.",
      "Las proteínas cumplen un papel fundamental en la reparación y construcción de los tejidos musculares, especialmente después de entrenamientos de fuerza, calistenia, musculación o actividades de alta intensidad.",
      "Beneficios principales: contribuye al mantenimiento y desarrollo de la masa muscular; favorece la recuperación muscular después del entrenamiento; ayuda a completar el aporte diario de proteínas; es una alternativa práctica para complementar comidas o colaciones; puede incorporarse tanto en etapas de volumen muscular como de pérdida de grasa, según las necesidades nutricionales.",
      "¿Para quién está recomendada? Ideal para personas que entrenan regularmente y necesitan complementar su alimentación con proteínas de calidad, especialmente quienes buscan ganar masa muscular, mejorar su composición corporal o tienen dificultades para alcanzar sus requerimientos diarios únicamente con alimentos.",
      "¿Cómo consumirla? Puede mezclarse con agua o leche y consumirse después del entrenamiento o en cualquier momento del día en el que resulte conveniente completar el aporte de proteínas. La cantidad diaria debe ajustarse según la alimentación, el peso corporal y los objetivos de cada persona.",
    ],
    nota: "Los sabores están sujetos a disponibilidad de stock.",
  },
  {
    id: "creatina-300g",
    marca: "Star Nutrition",
    nombre: "Creatina Monohidratada 300 g",
    descripcion: "Uno de los suplementos más estudiados para mejorar fuerza, potencia y rendimiento en esfuerzos intensos.",
    precio: 29000,
    imagen: "/suplementos/creatina-300g.webp",
    detalles: [
      "La creatina monohidratada de Star Nutrition es uno de los suplementos deportivos más estudiados y utilizados para mejorar el rendimiento en actividades físicas de alta intensidad y corta duración.",
      "La creatina participa en la regeneración de ATP, una de las principales fuentes de energía que utiliza el músculo durante esfuerzos explosivos, como dominadas lastradas, fondos, ejercicios de fuerza, sprints y movimientos de potencia.",
      "Beneficios principales: favorece el rendimiento en ejercicios de fuerza y potencia; puede contribuir a mejorar la capacidad de trabajo en series intensas; ayuda a potenciar las adaptaciones al entrenamiento de fuerza; puede favorecer el aumento de masa muscular junto con entrenamiento y nutrición adecuados; contribuye a una mayor disponibilidad de energía rápida durante esfuerzos intensos.",
      "¿Para quién está recomendada? Ideal para atletas de calistenia, street workout, street lifting, musculación y deportes que requieren fuerza, potencia y esfuerzos repetidos de alta intensidad. Es especialmente útil para quienes buscan progresar en ejercicios como dominadas lastradas, fondos, planche, front lever y otros movimientos que demandan un elevado nivel de fuerza.",
      "¿Cómo consumirla? Una dosis habitual de creatina monohidratada es de 3 a 5 gramos diarios, de manera constante. Puede consumirse antes o después de entrenar, o en cualquier momento del día. Lo más importante es mantener una ingesta regular. No es necesario realizar una fase de carga para obtener beneficios. La creatina puede aumentar el contenido de agua dentro del músculo, por lo que es posible observar un incremento inicial del peso corporal.",
      "Presentación: 300 g de creatina monohidratada.",
    ],
  },
  {
    id: "citrato-magnesio-60",
    marca: "Star Nutrition",
    nombre: "Citrato de Magnesio 60 cápsulas",
    descripcion: "Magnesio esencial para el funcionamiento muscular, la energía y el sistema nervioso.",
    precio: 20000,
    imagen: "/suplementos/citrato-magnesio-60.webp",
    detalles: [
      "El citrato de magnesio de Star Nutrition es un suplemento que aporta magnesio, un mineral esencial que participa en numerosas funciones del organismo relacionadas con el metabolismo energético, el funcionamiento muscular y el sistema nervioso.",
      "El magnesio interviene en procesos fundamentales para la contracción y relajación muscular, la producción de energía y el funcionamiento normal de los músculos. Mantener un aporte adecuado de este mineral es importante para las personas físicamente activas, especialmente cuando realizan entrenamientos frecuentes o tienen una alimentación que no cubre sus necesidades nutricionales.",
      "Beneficios principales: contribuye al funcionamiento muscular normal; participa en el metabolismo energético; ayuda al funcionamiento normal del sistema nervioso; contribuye al mantenimiento de huesos y dientes; puede ayudar a cubrir las necesidades de magnesio cuando la alimentación resulta insuficiente.",
      "¿Para quién está recomendado? Ideal para personas que buscan complementar su alimentación con magnesio, especialmente deportistas y personas físicamente activas que desean mantener una adecuada ingesta de minerales.",
      "¿Cómo consumirlo? Se recomienda seguir las indicaciones de consumo que figuran en el envase y respetar la cantidad diaria indicada por el fabricante. La dosis debe tener en cuenta la cantidad de magnesio elemental que aporta cada cápsula. El citrato de magnesio puede producir molestias gastrointestinales o efecto laxante en algunas personas.",
      "Presentación: 60 cápsulas.",
    ],
  },
  {
    id: "multivitaminico-all-in-one",
    marca: "Star Nutrition",
    nombre: "Multivitamínico All in One 60 comprimidos",
    descripcion: "Vitaminas y minerales para cubrir lo que el entrenamiento exige.",
    precio: 20000,
    imagen: "/suplementos/multivitaminico-star.webp",
    fondoClaro: true,
    detalles: [
      "Multivitamínico de Star Nutrition pensado para complementar la alimentación diaria con vitaminas y minerales clave para personas activas.",
      "Ayuda a cubrir micronutrientes que pueden faltar en la dieta y acompaña el rendimiento y la recuperación general.",
      "¿Cómo consumirlo? Seguí las indicaciones del envase y la recomendación diaria del fabricante.",
      "Presentación: 60 comprimidos.",
    ],
    nota: "Consultá disponibilidad por WhatsApp.",
  },
  {
    id: "combo-proteina-creatina",
    marca: "Star Nutrition",
    nombre: "Combo Whey Protein 1 kg + Creatina 300 g",
    descripcion: "La combinación práctica para fuerza, recuperación y desarrollo muscular: proteína + creatina Star Nutrition.",
    etiqueta: "Combo",
    precio: null,
    ahorro: "", // COMPLETAR ej: "$8.000" -> mostrará "Ahorrás $8.000"
    imagen: "/suplementos/combo.webp",
    sabores: ["Chocolate", "Vainilla", "Frutilla (sabor de proteína a elección según stock)"],
    detalles: [
      "El combo ATLETIX de proteína y creatina reúne dos suplementos deportivos ampliamente utilizados para acompañar los objetivos de fuerza, recuperación y desarrollo muscular.",
      "Incluye una Whey Protein de 1 kg de Star Nutrition y una Creatina Monohidratada de 300 g, ofreciendo una combinación práctica para quienes buscan complementar su alimentación y optimizar su preparación física.",
      "La proteína ayuda a cubrir los requerimientos diarios necesarios para la recuperación y el desarrollo muscular, mientras que la creatina contribuye a mejorar el rendimiento en esfuerzos intensos y repetidos.",
      "¿Qué incluye? 1 Whey Protein Star Nutrition de 1 kg + 1 Creatina Monohidratada Star Nutrition de 300 g. Sabor de proteína a elección según disponibilidad de stock.",
      "Beneficios principales: complementa el aporte diario de proteínas; favorece la recuperación y el desarrollo muscular; ayuda a mejorar el rendimiento en ejercicios de fuerza y potencia; es una opción práctica para acompañar entrenamientos de calistenia y musculación; permite adquirir dos suplementos esenciales para objetivos de rendimiento y composición corporal.",
      "¿Para quién está recomendado? Ideal para personas que buscan ganar masa muscular, mejorar su fuerza, progresar en calistenia o street lifting y complementar su alimentación con suplementos deportivos.",
      "¿Cómo utilizarlo? La proteína puede consumirse cuando sea conveniente para completar los requerimientos diarios de proteínas. La creatina puede consumirse diariamente en una dosis habitual de 3 a 5 gramos, independientemente de si ese día se entrena o se descansa.",
      "Consultá el precio especial del combo y los sabores disponibles por WhatsApp.",
    ],
    nota: "ATLETIX — Donde los fuertes se crean.",
  },
];

// ============================================================
// Utilidades (NO editar)
// ============================================================
export function formatearPrecio(precio: number): string {
  return "$" + precio.toLocaleString("es-AR");
}

export function linkWhatsApp(nombreProducto?: string): string {
  const texto = nombreProducto
    ? `${WHATSAPP_MENSAJE_BASE} ${nombreProducto}`
    : "Hola Gonzalo! Quiero asesorarme sobre suplementos";
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}
