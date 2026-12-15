-- ============================================================
-- ATLETIX - Tienda de suplementos
-- Carrito, pedidos, cupones y pagos con MercadoPago.
-- Ejecutar UNA sola vez en: Supabase -> SQL Editor -> Run
-- ============================================================

-- ============================================================
-- TABLA: coupons (cupones de descuento)
-- ============================================================
create table if not exists public.coupons (
  id                uuid primary key default gen_random_uuid(),
  codigo            text not null unique,
  tipo              text not null check (tipo in ('porcentaje', 'monto')),
  valor             numeric(12,2) not null check (valor > 0),
  activo            boolean not null default true,
  minimo_subtotal   numeric(12,2) not null default 0 check (minimo_subtotal >= 0),
  usos_maximos      integer check (usos_maximos is null or usos_maximos > 0),
  usos              integer not null default 0 check (usos >= 0),
  expira_at         timestamptz,
  created_at        timestamptz not null default now()
);

create index if not exists idx_coupons_codigo on public.coupons (upper(codigo));

-- ============================================================
-- TABLA: orders (pedidos)
-- ============================================================
create sequence if not exists public.orders_numero_seq start with 1001;

create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  numero            bigint not null unique default nextval('public.orders_numero_seq'),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  estado            text not null default 'pendiente_pago'
                    check (estado in ('pendiente_pago', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado')),
  metodo_pago       text not null default 'mercadopago'
                    check (metodo_pago in ('mercadopago', 'transferencia', 'efectivo')),
  metodo_entrega    text not null default 'retiro'
                    check (metodo_entrega in ('retiro', 'envio')),
  punto_entrega     text,
  subtotal          numeric(12,2) not null check (subtotal >= 0),
  descuento         numeric(12,2) not null default 0 check (descuento >= 0),
  total             numeric(12,2) not null check (total >= 0),
  cupon_id          uuid references public.coupons (id) on delete set null,
  cupon_codigo      text,
  nombre_contacto   text not null,
  telefono          text not null,
  email             text,
  dni               text,
  direccion         text,
  barrio            text,
  localidad         text,
  provincia         text,
  codigo_postal     text,
  como_nos_conocio  text,
  notas             text,
  mp_preference_id  text,
  mp_init_point     text,
  mp_payment_id     text,
  mp_status         text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_orders_user_created
  on public.orders (user_id, created_at desc);
create index if not exists idx_orders_estado
  on public.orders (estado, created_at desc);

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
  before update on public.orders
  for each row execute procedure moddatetime(updated_at);

-- ============================================================
-- TABLA: order_items (detalle del pedido)
-- ============================================================
create table if not exists public.order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references public.orders (id) on delete cascade,
  producto_id       text not null,
  nombre            text not null,
  sabor             text,
  precio_unitario   numeric(12,2) not null check (precio_unitario >= 0),
  cantidad          integer not null check (cantidad > 0),
  subtotal          numeric(12,2) not null check (subtotal >= 0),
  created_at        timestamptz not null default now()
);

create index if not exists idx_order_items_order
  on public.order_items (order_id);

-- ============================================================
-- SEGURIDAD RLS
-- Las escrituras de pedidos se hacen desde el servidor con la
-- service_role (que ignora RLS). El cliente solo puede LEER lo suyo.
-- ============================================================
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "coupons_admin" on public.coupons;
create policy "coupons_admin"
  on public.coupons for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders_update_admin" on public.orders;
create policy "orders_update_admin"
  on public.orders for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- ============================================================
-- Verificación
-- ============================================================
select 'TIENDA OK' as estado,
       (select count(*) from pg_policies where tablename = 'orders') as pol_orders,
       (select count(*) from pg_policies where tablename = 'order_items') as pol_items,
       (select count(*) from pg_policies where tablename = 'coupons') as pol_coupons;
