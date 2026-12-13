import { CarritoProvider } from "@/components/shop/cart-provider";

/**
 * La tienda comparte el carrito entre el catálogo, el carrito y el checkout.
 * El resto del sitio (landing, programas) no carga este JavaScript.
 */
export default function SuplementosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CarritoProvider>{children}</CarritoProvider>;
}
