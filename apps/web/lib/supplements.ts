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
    nombre: "Proteína 1kg",
    descripcion: "Whey protein para recuperación y masa muscular.",
    precio: 85000,
    imagen: "/suplementos/proteina-1kg.webp",
  },
  {
    id: "creatina-300g",
    marca: "Star Nutrition",
    nombre: "Creatina 300g",
    descripcion: "Monohidratada. Fuerza, potencia y volumen.",
    precio: 29000,
    imagen: "/suplementos/creatina-300g.webp",
  },
  {
    id: "citrato-magnesio-60",
    marca: "Star Nutrition",
    nombre: "Citrato de Magnesio 60 cápsulas",
    descripcion: "Alta absorción. Mejor contracción muscular y descanso.",
    precio: 20000,
    imagen: "/suplementos/citrato-magnesio-60.webp",
  },
  {
    id: "multivitaminico-all-in-one",
    marca: "Star Nutrition",
    nombre: "Multivitamínico All in One 60 comprimidos",
    descripcion: "Vitaminas y minerales para cubrir lo que el entrenamiento exige.",
    precio: 20000,
    imagen: "/suplementos/multivitaminico-star.webp",
  },
  {
    id: "combo-proteina-creatina",
    marca: "Star Nutrition",
    nombre: "Combo Proteína 1kg + Creatina",
    descripcion: "Proteína (gusto a elección / stock) + creatina 300g.",
    etiqueta: "Combo",
    precio: null,
    ahorro: "", // COMPLETAR ej: "$8.000" -> mostrará "Ahorrás $8.000"
    imagen: "/suplementos/combo.webp",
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