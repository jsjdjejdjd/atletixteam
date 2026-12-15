"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  normalizarCodigo,
  sumarUsoCupon,
  validarCuponParaSubtotal,
} from "@/lib/cupones";
import { crearPreferenciaMP, mpConfigurado } from "@/lib/mercadopago";
import {
  buscarProducto,
  calcularResumen,
  type CrearPedidoInput,
  type CrearPedidoResultado,
  type MetodoPago,
  type ValidarCuponResultado,
} from "@/lib/tienda";

function limpiar(valor: unknown, max: number): string {
  return String(valor ?? "").trim().slice(0, max);
}

export async function validarCupon(
  codigo: string,
  subtotal: number,
): Promise<ValidarCuponResultado> {
  const codigoLimpio = normalizarCodigo(String(codigo ?? ""));
  if (!codigoLimpio) return { ok: false, error: "Ingresá un código." };

  const sub = Math.max(0, Math.round(Number(subtotal) || 0));
  const resultado = await validarCuponParaSubtotal(codigoLimpio, sub);

  if (!resultado.ok) return { ok: false, error: resultado.error };
  return { ok: true, cupon: resultado.cupon };
}

export async function crearPedido(
  input: CrearPedidoInput,
): Promise<CrearPedidoResultado> {
  try {
    const ctx = await getAuthContext();
    if (!ctx) {
      return { ok: false, error: "Necesitás iniciar sesión para comprar." };
    }

    const items = Array.isArray(input?.items) ? input.items.slice(0, 30) : [];
    if (items.length === 0) {
      return { ok: false, error: "El carrito está vacío." };
    }

    // Nunca confiamos en precios del cliente: se recalculan desde el catálogo.
    const lineas = [];
    for (const item of items) {
      const producto = buscarProducto(String(item?.productoId ?? ""));
      if (!producto || producto.precio == null) {
        return {
          ok: false,
          error: "Uno de los productos ya no está disponible online.",
        };
      }
      const cantidad = Math.trunc(Number(item?.cantidad));
      if (!Number.isFinite(cantidad) || cantidad < 1 || cantidad > 20) {
        return { ok: false, error: "Cantidad inválida en el carrito." };
      }
      lineas.push({
        productoId: producto.id,
        cantidad,
        sabor: item?.sabor ? limpiar(item.sabor, 80) : null,
      });
    }

    const { detalle, subtotal } = calcularResumen(lineas);
    if (detalle.length === 0 || subtotal <= 0) {
      return { ok: false, error: "El carrito está vacío." };
    }

    const nombre = limpiar(input.nombre, 120);
    const telefono = limpiar(input.telefono, 40);
    const email = limpiar(input.email, 160) || ctx.profile.email || "";
    const dni = limpiar(input.dni, 20).replace(/\D/g, "");
    const metodoEntrega =
      input.metodoEntrega === "envio" ? "envio" : "retiro";
    const metodoPago: MetodoPago =
      input.metodoPago === "transferencia"
        ? "transferencia"
        : input.metodoPago === "efectivo"
          ? "efectivo"
          : "mercadopago";
    const puntoEntrega =
      metodoEntrega === "retiro"
        ? limpiar(input.puntoEntrega, 120) || "Reconquista"
        : null;
    const direccion =
      metodoEntrega === "envio" ? limpiar(input.direccion, 200) || null : null;
    const barrio =
      metodoEntrega === "envio" ? limpiar(input.barrio, 120) || null : null;
    const localidad =
      metodoEntrega === "envio" ? limpiar(input.localidad, 120) || null : null;
    const provincia =
      metodoEntrega === "envio" ? limpiar(input.provincia, 80) || null : null;
    const codigoPostalRaw =
      metodoEntrega === "envio" ? limpiar(input.codigoPostal, 12) : "";
    const codigoPostal = codigoPostalRaw.replace(/\D/g, "") || null;
    const comoNosConocio = limpiar(input.comoNosConocio, 80) || null;
    const notas = limpiar(input.notas, 500) || null;

    if (nombre.length < 3) {
      return { ok: false, error: "Ingresá tu nombre y apellido." };
    }
    if (!/^\d{6,9}$/.test(dni)) {
      return {
        ok: false,
        error: "Ingresá un DNI válido (solo números, sin puntos).",
      };
    }
    if (telefono.replace(/\D/g, "").length < 6) {
      return { ok: false, error: "Ingresá un teléfono de contacto." };
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: "Ingresá un email válido." };
    }
    if (metodoEntrega === "envio") {
      if (!direccion || !localidad || !provincia) {
        return {
          ok: false,
          error:
            "Para envío a domicilio necesitamos dirección, localidad y provincia.",
        };
      }
      if (!codigoPostal || !/^\d{4,8}$/.test(codigoPostal)) {
        return {
          ok: false,
          error: "Ingresá un código postal válido (solo números).",
        };
      }
    }

    let cuponId: string | null = null;
    let cuponCodigo: string | null = null;
    let descuento = 0;

    const codigoCupon = normalizarCodigo(String(input.cuponCodigo ?? ""));
    if (codigoCupon) {
      const validacion = await validarCuponParaSubtotal(codigoCupon, subtotal);
      if (!validacion.ok) return { ok: false, error: validacion.error };
      cuponId = validacion.cuponId;
      cuponCodigo = validacion.cupon.codigo;
      descuento = validacion.descuento;
    }

    const total = Math.max(0, subtotal - descuento);
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error("crearPedido: falta SUPABASE_SERVICE_ROLE_KEY en el entorno");
      return {
        ok: false,
        error:
          "La tienda no puede registrar pedidos en este momento. Escribinos por WhatsApp y lo coordinamos.",
      };
    }
    const admin = createAdminClient();

    const { data: pedido, error } = await admin
      .from("orders")
      .insert({
        user_id: ctx.user.id,
        estado: "pendiente_pago",
        metodo_pago: metodoPago,
        metodo_entrega: metodoEntrega,
        punto_entrega: puntoEntrega,
        subtotal,
        descuento,
        total,
        cupon_id: cuponId,
        cupon_codigo: cuponCodigo,
        nombre_contacto: nombre,
        telefono,
        email: email || null,
        dni,
        direccion,
        barrio,
        localidad,
        provincia,
        codigo_postal: codigoPostal,
        como_nos_conocio: comoNosConocio,
        notas,
      })
      .select("id, numero")
      .single<{ id: string; numero: number }>();

    if (error || !pedido) {
      console.error("orders insert error", error);
      return {
        ok: false,
        error: "No pudimos registrar el pedido. Probá de nuevo.",
      };
    }

    const { error: itemsError } = await admin.from("order_items").insert(
      detalle.map((l) => ({
        order_id: pedido.id,
        producto_id: l.productoId,
        nombre: l.producto.nombre,
        sabor: l.sabor,
        precio_unitario: l.precioUnitario,
        cantidad: l.cantidad,
        subtotal: l.subtotal,
      })),
    );

    if (itemsError) {
      console.error("order_items insert error", itemsError);
      await admin.from("orders").delete().eq("id", pedido.id);
      return {
        ok: false,
        error: "No pudimos guardar el detalle del pedido. Probá de nuevo.",
      };
    }

    if (cuponId) await sumarUsoCupon(cuponId);

    revalidatePath("/alumno/compras");
    revalidatePath("/entrenador/pedidos");

    let redirectUrl: string | null = null;
    let aviso: string | null = null;

    if (metodoPago === "mercadopago") {
      if (mpConfigurado()) {
        try {
          const preferencia = await crearPreferenciaMP({
            orderId: pedido.id,
            numero: pedido.numero,
            titulo: `ATLETIX - Pedido #${pedido.numero}`,
            descripcion: detalle
              .map(
                (l) =>
                  `${l.cantidad}x ${l.producto.nombre}${
                    l.sabor ? ` (${l.sabor})` : ""
                  }`,
              )
              .join(" · "),
            total,
            nombre,
            email: email || null,
          });

          redirectUrl = preferencia.init_point;
          await admin
            .from("orders")
            .update({
              mp_preference_id: preferencia.id,
              mp_init_point: preferencia.init_point,
            })
            .eq("id", pedido.id);
        } catch (e) {
          console.error("MercadoPago preference error", e);
          aviso =
            "El pedido quedó registrado, pero no pudimos abrir el pago online. Te contactamos por WhatsApp para coordinarlo.";
        }
      } else {
        aviso =
          "El pedido quedó registrado. El pago online se habilita al configurar MercadoPago; mientras tanto lo coordinamos por WhatsApp.";
      }
    }

    return {
      ok: true,
      orderId: pedido.id,
      numero: Number(pedido.numero),
      redirectUrl,
      aviso,
    };
  } catch (e) {
    console.error(
      "crearPedido error",
      e instanceof Error ? `${e.name}: ${e.message}` : String(e),
    );
    return {
      ok: false,
      error: "Ocurrió un error al crear el pedido. Probá de nuevo.",
    };
  }
}
