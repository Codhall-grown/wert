-- ============================================================================
-- PoloCraft — FASE 3: Sistema de diseños personalizados
-- ----------------------------------------------------------------------------
-- Requisitos previos:
--   1) Haber ejecutado  supabase_setup.sql  (Fase 1: profiles + auth).
--   2) Haber ejecutado  supabase_fase2.sql  (Fase 2: catálogo dinámico).
--
-- Este script crea:
--   • Tabla  public.designs        (configuración completa del diseño)
--   • Tabla  public.design_assets  (logos / previews subidos — opcional)
--   • Políticas RLS  (cada usuario solo ve y edita SUS diseños)
--   • Bucket de Storage  "designs"  (lectura pública de logos y previews)
--   • Políticas de Storage  (cada usuario gestiona solo su carpeta)
--
-- Es idempotente: puedes ejecutarlo varias veces sin error.
-- Ejecútalo completo en  Supabase → SQL Editor → New query → Run.
-- ============================================================================

create extension if not exists pgcrypto;

-- ────────────────────────────────────────────────────────────────────────────
-- 1) TABLA: designs
--    Guarda el diseño completo. `config` (jsonb) contiene toda la configuración
--    visual (producto, variante, color, talla, material, vista, texto, posición
--    /escala/rotación de logo y texto, etc.). `logo_url` y `preview_url` se
--    mantienen también como columnas para consultarlas fácilmente.
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.designs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null default 'Diseño sin título',
  product_id  uuid references public.products(id)         on delete set null,
  variant_id  uuid references public.product_variants(id) on delete set null,
  config      jsonb not null default '{}'::jsonb,
  logo_url    text,
  preview_url text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists designs_user_id_idx    on public.designs(user_id);
create index if not exists designs_updated_at_idx  on public.designs(updated_at desc);
create index if not exists designs_product_id_idx  on public.designs(product_id);

-- updated_at automático en cada UPDATE
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists designs_set_updated_at on public.designs;
create trigger designs_set_updated_at
  before update on public.designs
  for each row execute function public.set_updated_at();

-- ────────────────────────────────────────────────────────────────────────────
-- 2) TABLA: design_assets  (opcional)
--    Registro de cada archivo subido (logo / preview) asociado a un diseño.
--    Útil para un futuro panel admin o limpieza de Storage.
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.design_assets (
  id           uuid primary key default gen_random_uuid(),
  design_id    uuid not null references public.designs(id) on delete cascade,
  user_id      uuid not null references auth.users(id)     on delete cascade,
  kind         text not null default 'logo' check (kind in ('logo','preview','image')),
  url          text not null,
  storage_path text,
  created_at   timestamptz not null default now()
);

create index if not exists design_assets_design_idx on public.design_assets(design_id);
create index if not exists design_assets_user_idx   on public.design_assets(user_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 3) RLS — cada usuario solo accede a sus propios diseños y assets
-- ────────────────────────────────────────────────────────────────────────────
alter table public.designs       enable row level security;
alter table public.design_assets enable row level security;

-- designs
drop policy if exists "designs_select_own" on public.designs;
create policy "designs_select_own" on public.designs
  for select using (auth.uid() = user_id);

drop policy if exists "designs_insert_own" on public.designs;
create policy "designs_insert_own" on public.designs
  for insert with check (auth.uid() = user_id);

drop policy if exists "designs_update_own" on public.designs;
create policy "designs_update_own" on public.designs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "designs_delete_own" on public.designs;
create policy "designs_delete_own" on public.designs
  for delete using (auth.uid() = user_id);

-- design_assets
drop policy if exists "assets_select_own" on public.design_assets;
create policy "assets_select_own" on public.design_assets
  for select using (auth.uid() = user_id);

drop policy if exists "assets_insert_own" on public.design_assets;
create policy "assets_insert_own" on public.design_assets
  for insert with check (auth.uid() = user_id);

drop policy if exists "assets_delete_own" on public.design_assets;
create policy "assets_delete_own" on public.design_assets
  for delete using (auth.uid() = user_id);

-- ============================================================================
-- 4) STORAGE — bucket "designs"
-- ----------------------------------------------------------------------------
-- Estructura de carpetas usada por la app:
--   designs/<user_id>/logos/<uuid>.<ext>
--   designs/<user_id>/previews/<uuid>.png
--
-- El bucket es PÚBLICO en lectura para que los previews y logos puedan
-- mostrarse en el carrito y el dashboard mediante una URL pública.
-- La escritura/edición/borrado queda restringida a la carpeta del propio
-- usuario (el primer segmento de la ruta debe ser su auth.uid()).
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('designs', 'designs', true)
on conflict (id) do update set public = excluded.public;

-- Lectura pública de cualquier objeto del bucket
drop policy if exists "designs_storage_read" on storage.objects;
create policy "designs_storage_read" on storage.objects
  for select
  using ( bucket_id = 'designs' );

-- Subir solo a la carpeta propia (designs/<uid>/...)
drop policy if exists "designs_storage_insert" on storage.objects;
create policy "designs_storage_insert" on storage.objects
  for insert
  with check (
    bucket_id = 'designs'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Actualizar (upsert) solo en la carpeta propia
drop policy if exists "designs_storage_update" on storage.objects;
create policy "designs_storage_update" on storage.objects
  for update
  using (
    bucket_id = 'designs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Borrar solo en la carpeta propia
drop policy if exists "designs_storage_delete" on storage.objects;
create policy "designs_storage_delete" on storage.objects
  for delete
  using (
    bucket_id = 'designs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- Verificación rápida (opcional):
--   select * from public.designs;                  -- vacío al inicio
--   select id, public from storage.buckets where id = 'designs';  -- public = true
-- ============================================================================
