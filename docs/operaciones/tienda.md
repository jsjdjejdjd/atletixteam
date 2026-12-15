# Tienda de suplementos — cómo activarla y operarla

## 1. Base de datos (una sola vez)

En Supabase → **SQL Editor** → New query, pegar y ejecutar en este orden:

1. `supabase/migrations/0080_tienda.sql` (crea `coupons`, `orders`, `order_items`, secuencia de números de pedido y RLS).
2. `supabase/migrations/0081_tienda_datos_comprador.sql` (agrega columnas extra del comprador; si ya corriste el 0080 actualizado, no hace nada).

Antes de tocar la base, confirmar backup/PITR en Supabase.

## 2. Datos bancarios para transferencias

Editar `apps/web/lib/tienda.ts` → `INFO_TRANSFERENCIA`:

```ts
export const INFO_TRANSFERENCIA = {
  titular: "Gonzalo Nahuel Casalis",
  alias: "gc.suplementos",
  aliasBanco: "Personal Pay",
  cbu: "5547300028197906",
  cbuBanco: "MercadoPago",
  cuit: "20-45762567-6",
};
```

Mientras `alias` y `cbu` estén vacíos, la web dice "escribinos por WhatsApp y te pasamos los datos".
Cuando estén cargados, se muestran en el checkout y en la pantalla del pedido, junto con el botón
**Enviar comprobante por WhatsApp**.

## 3. Precios, envío y puntos de retiro

- Precios y productos: `apps/web/lib/supplements.ts` → `PRODUCTOS`. `precio: null` = "consultar por WhatsApp" (no se puede comprar online).
- Costo de envío (texto): `COSTO_ENVIO_TEXTO` en `apps/web/lib/tienda.ts`.
- Puntos de retiro: `PUNTOS_ENTREGA` en `apps/web/lib/tienda.ts`.

## 4. Flujo de compra (sin MercadoPago)

1. El alumno (con sesión iniciada) arma el carrito en `/suplementos` y va a `/suplementos/checkout`.
2. Completa: nombre y apellido, DNI, teléfono/WhatsApp, email, cómo nos conoció (opcional), entrega
   (retiro o envío con dirección, barrio, localidad, provincia y CP) y pago (transferencia o efectivo al retirar).
3. Al confirmar, el pedido queda guardado como **Pendiente de pago** y se abre `/suplementos/pedido/[id]` con:
   - Total a transferir y datos bancarios (si están cargados),
   - Botón **Enviar comprobante por WhatsApp** con el mensaje ya armado (número de pedido, nombre y total).
4. El comprador transfiere y manda el comprobante por WhatsApp (foto o PDF).
5. El entrenador entra a `/entrenador/pedidos`, ve todos los datos del comprador, revisa la transferencia
   y cambia el estado a **Pago aprobado** (o Preparando / Enviado / Entregado / Cancelado).
6. El comprador ve el estado actualizado en `/suplementos/pedido/[id]` y en `/alumno/compras`.

Los cupones se crean y administran desde `/entrenador/cupones`.

## 5. MercadoPago (no usado por ahora)

El código de MercadoPago sigue en el repo (`lib/mercadopago.ts`, webhook y rama `mercadopago` en `crearPedido`),
pero el checkout no lo ofrece. Para reactivarlo en el futuro: cargar `MERCADOPAGO_ACCESS_TOKEN` y
`MERCADOPAGO_WEBHOOK_SECRET` en Vercel, volver a mostrar la opción en `checkout-form.tsx` y configurar
el webhook a `https://www.atletix.online/api/mercadopago/webhook`.
