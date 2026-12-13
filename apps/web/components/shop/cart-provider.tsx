"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CARRITO_KEY,
  calcularResumen,
  type CuponAplicado,
  type LineaCarrito,
} from "@/lib/tienda";

type CarritoContexto = {
  lineas: LineaCarrito[];
  cupon: CuponAplicado | null;
  /** true cuando ya se leyó el localStorage (evita parpadeos en el SSR). */
  listo: boolean;
  resumen: ReturnType<typeof calcularResumen>;
  agregar: (productoId: string, sabor?: string | null) => void;
  quitar: (productoId: string, sabor: string | null) => void;
  cambiarCantidad: (
    productoId: string,
    sabor: string | null,
    cantidad: number,
  ) => void;
  vaciar: () => void;
  aplicarCupon: (cupon: CuponAplicado | null) => void;
};

const CarritoContext = createContext<CarritoContexto | null>(null);

function mismaLinea(
  linea: LineaCarrito,
  productoId: string,
  sabor: string | null,
) {
  return linea.productoId === productoId && (linea.sabor ?? null) === sabor;
}

function normalizarLineas(value: unknown): LineaCarrito[] {
  if (!Array.isArray(value)) return [];
  const salida: LineaCarrito[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    if (typeof raw.productoId !== "string") continue;
    const cantidad = Number(raw.cantidad);
    if (!Number.isFinite(cantidad) || cantidad <= 0) continue;
    salida.push({
      productoId: raw.productoId,
      cantidad: Math.min(20, Math.max(1, Math.trunc(cantidad))),
      sabor: typeof raw.sabor === "string" && raw.sabor ? raw.sabor : null,
    });
  }
  return salida;
}

function normalizarCupon(value: unknown): CuponAplicado | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.codigo !== "string" || !raw.codigo) return null;
  if (raw.tipo !== "porcentaje" && raw.tipo !== "monto") return null;
  const valor = Number(raw.valor);
  if (!Number.isFinite(valor) || valor <= 0) return null;
  const minimo = Number(raw.minimoSubtotal);
  return {
    codigo: raw.codigo,
    tipo: raw.tipo,
    valor,
    minimoSubtotal: Number.isFinite(minimo) ? minimo : 0,
  };
}

export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [lineas, setLineas] = useState<LineaCarrito[]>([]);
  const [cupon, setCupon] = useState<CuponAplicado | null>(null);
  const [listo, setListo] = useState(false);

  // Leer una sola vez del localStorage.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CARRITO_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          lineas?: unknown;
          cupon?: unknown;
        };
        /* eslint-disable react-hooks/set-state-in-effect -- hidratación única desde localStorage, no disponible en SSR */
        setLineas(normalizarLineas(parsed?.lineas));
        setCupon(normalizarCupon(parsed?.cupon));
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {
      // localStorage roto o bloqueado: arrancamos con carrito vacío.
    } finally {
      setListo(true);
    }
  }, []);

  // Guardar cada cambio.
  useEffect(() => {
    if (!listo) return;
    try {
      localStorage.setItem(CARRITO_KEY, JSON.stringify({ lineas, cupon }));
    } catch {
      // sin persistencia: el carrito sigue funcionando en memoria.
    }
  }, [lineas, cupon, listo]);

  const agregar = useCallback((productoId: string, sabor?: string | null) => {
    const variante = sabor ?? null;
    setLineas((prev) => {
      const idx = prev.findIndex((l) => mismaLinea(l, productoId, variante));
      if (idx === -1) {
        return [...prev, { productoId, cantidad: 1, sabor: variante }];
      }
      const copia = [...prev];
      copia[idx] = {
        ...copia[idx],
        cantidad: Math.min(20, copia[idx].cantidad + 1),
      };
      return copia;
    });
  }, []);

  const quitar = useCallback((productoId: string, sabor: string | null) => {
    setLineas((prev) =>
      prev.filter((l) => !mismaLinea(l, productoId, sabor)),
    );
  }, []);

  const cambiarCantidad = useCallback(
    (productoId: string, sabor: string | null, cantidad: number) => {
      const nueva = Math.max(1, Math.min(20, Math.trunc(cantidad)));
      setLineas((prev) =>
        prev.map((l) =>
          mismaLinea(l, productoId, sabor) ? { ...l, cantidad: nueva } : l,
        ),
      );
    },
    [],
  );

  const vaciar = useCallback(() => {
    setLineas([]);
    setCupon(null);
  }, []);

  const aplicarCupon = useCallback((nuevo: CuponAplicado | null) => {
    setCupon(nuevo);
  }, []);

  const resumen = useMemo(
    () => calcularResumen(lineas, cupon),
    [lineas, cupon],
  );

  const valor = useMemo<CarritoContexto>(
    () => ({
      lineas,
      cupon,
      listo,
      resumen,
      agregar,
      quitar,
      cambiarCantidad,
      vaciar,
      aplicarCupon,
    }),
    [
      lineas,
      cupon,
      listo,
      resumen,
      agregar,
      quitar,
      cambiarCantidad,
      vaciar,
      aplicarCupon,
    ],
  );

  return (
    <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
  );
}

export function useCarrito(): CarritoContexto {
  const ctx = useContext(CarritoContext);
  if (!ctx) {
    throw new Error("useCarrito debe usarse dentro de <CarritoProvider>.");
  }
  return ctx;
}
