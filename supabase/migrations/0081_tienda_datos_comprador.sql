-- ============================================================
-- ATLETIX - Tienda: más datos del comprador
-- Ejecutar después de 0080_tienda.sql. Es idempotente: si las
-- columnas ya existen (porque se corrió el 0080 actualizado),
-- no hace nada.
-- ============================================================

alter table public.orders add column if not exists dni text;
alter table public.orders add column if not exists barrio text;
alter table public.orders add column if not exists provincia text;
alter table public.orders add column if not exists codigo_postal text;
alter table public.orders add column if not exists como_nos_conocio text;

select 'TIENDA DATOS OK' as estado;
