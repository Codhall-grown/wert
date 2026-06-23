-- ============================================================
-- PoloCraft — Fase 2 — Catálogo dinámico (Supabase)
-- Ejecuta TODO este script en: Supabase Dashboard -> SQL Editor -> New query
-- Requiere haber ejecutado antes supabase_setup.sql (Fase 1).
-- Es idempotente: puedes volver a ejecutarlo sin duplicar datos.
-- ============================================================

-- ── Extensiones (gen_random_uuid) ───────────────────────────
create extension if not exists pgcrypto;

-- ============================================================
-- 1) TABLAS
-- ============================================================

-- Categorías: deportivo / casual / corporativo
create table if not exists public.categories (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  name         text not null,
  accent_bg    text,
  accent_color text,
  sort_order   int  not null default 0,
  created_at   timestamptz not null default now()
);

-- Materiales (los 7 del proyecto). El slug coincide con MaterialType del frontend.
create table if not exists public.materials (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        text not null,
  description text,
  tag         text,
  tag_color   text,
  tag_bg      text,
  features    text[] not null default '{}',
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

-- Productos (modelos vendibles). features/benefits/specs en JSONB.
create table if not exists public.products (
  id                 uuid primary key default gen_random_uuid(),
  slug               text unique not null,
  name               text not null,
  category_id        uuid references public.categories (id) on delete restrict,
  material_id        uuid references public.materials (id) on delete restrict,
  silhouette         text not null,                 -- athletic / polo / corporate
  description        text,
  base_price         numeric(10,2) not null,
  badge              text,
  default_color_hex  text,
  default_color_name text,
  fit                text,                           -- Slim Fit, Regular Fit, ...
  collar             text,                           -- Cuello redondo, Cuello polo, ...
  features           jsonb not null default '[]',    -- [{icon,title,desc}]
  benefits           jsonb not null default '[]',    -- ["...","..."]
  specs              jsonb not null default '[]',    -- [{label,value}]
  rating             numeric(2,1) not null default 4.9,
  reviews            int not null default 248,
  is_active          boolean not null default true,
  sort_order         int not null default 0,
  created_at         timestamptz not null default now()
);

-- Variantes reales: por talla y color (con material, precio y stock opcional).
create table if not exists public.product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  material_id uuid references public.materials (id) on delete set null,
  size        text not null,
  color_name  text not null,
  color_hex   text not null,
  price       numeric(10,2) not null,
  stock       int,                                  -- opcional (nullable)
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (product_id, size, color_hex)
);

-- Imágenes / datos visuales. Los mockups son procedurales (PoloMockup) a partir de
-- silueta + color + material, por lo que aquí guardamos los datos visuales mínimos.
create table if not exists public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  view        text not null default 'front',        -- front / back / left / right
  color_hex   text,
  alt         text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_material on public.products (material_id);
create index if not exists idx_variants_product  on public.product_variants (product_id);
create index if not exists idx_images_product    on public.product_images (product_id);

-- ============================================================
-- 2) RLS — Lectura pública del catálogo (básico)
-- ============================================================
alter table public.categories       enable row level security;
alter table public.materials         enable row level security;
alter table public.products          enable row level security;
alter table public.product_variants  enable row level security;
alter table public.product_images    enable row level security;

-- El catálogo es público: cualquiera (anon o autenticado) puede LEER.
-- No se otorgan permisos de escritura (eso llegará en una fase de administración).
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select using (true);

drop policy if exists "materials_public_read" on public.materials;
create policy "materials_public_read" on public.materials
  for select using (true);

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (true);

drop policy if exists "variants_public_read" on public.product_variants;
create policy "variants_public_read" on public.product_variants
  for select using (true);

drop policy if exists "images_public_read" on public.product_images;
create policy "images_public_read" on public.product_images
  for select using (true);

-- ============================================================
-- 3) SEED — Datos actuales del proyecto
-- ============================================================

-- 3.1 Categorías ---------------------------------------------
insert into public.categories (slug, name, accent_bg, accent_color, sort_order) values
  ('deportivo',   'Deportivo',   '#DBEAFE', '#1D4ED8', 1),
  ('casual',      'Casual',      '#DCFCE7', '#166534', 2),
  ('corporativo', 'Corporativo', '#F3F4F6', '#374151', 3)
on conflict (slug) do update set
  name = excluded.name, accent_bg = excluded.accent_bg,
  accent_color = excluded.accent_color, sort_order = excluded.sort_order;

-- 3.2 Materiales ---------------------------------------------
insert into public.materials (slug, name, description, tag, tag_color, tag_bg, features, sort_order) values
  ('dryfit',     'Dry Fit',         'Transpirable, secado ultra rápido. Ideal para deportes intensos y calor extremo.', 'Performance',  '#1D4ED8', '#DBEAFE', '{Transpirable,"Secado rápido",Anti-olor}', 1),
  ('microfibra', 'Microfibra',      'Ultra suave al tacto, antiestático. Ligero como una segunda piel.',                'Ultra Ligero', '#7C3AED', '#EDE9FE', '{"Ultra suave",Antiestático,Ligero}', 2),
  ('polydep',    'Poliéster Dep.',  'Wicking activo, resistente al sudor. Fabricado para alta intensidad.',             'Wicking',      '#0891B2', '#CFFAFE', '{"Wicking activo",Resistente,Deportivo}', 3),
  ('cotton',     'Algodón',         'Suave, natural y transpirable. Comodidad todo el día sin complicaciones.',          'Natural',      '#15803D', '#DCFCE7', '{Natural,Suave,Transpirable}', 4),
  ('peinado',    'Algodón Peinado', 'Fibra compacta, acabado fino. Menos pelusa, más elegancia casual.',                'Fino',         '#166534', '#BBF7D0', '{Compacto,"Sin pelusa",Fino}', 5),
  ('jersey',     'Jersey',          'Elástico y resistente a arrugas. El favorito para outfits casuales urbanos.',      'Elástico',     '#B45309', '#FEF3C7', '{Elástico,"Sin arrugas",Cómodo}', 6),
  ('pique',      'Piqué Premium',   'Trama waffle característica. Formal, estructurado y resistente a la deformación.',  'Premium',      '#374151', '#F3F4F6', '{"Trama waffle",Formal,Resistente}', 7)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, tag = excluded.tag,
  tag_color = excluded.tag_color, tag_bg = excluded.tag_bg,
  features = excluded.features, sort_order = excluded.sort_order;

-- 3.3 Productos ----------------------------------------------
-- Se insertan los 9 modelos del catálogo, cada uno con su ficha real.
-- category_id y material_id se resuelven por slug con subconsultas.
insert into public.products
  (slug, name, category_id, material_id, silhouette, description, base_price, badge,
   default_color_hex, default_color_name, fit, collar, features, benefits, specs,
   rating, reviews, sort_order)
values
  ('athletic-pro',
   'Athletic Pro',
   (select id from public.categories where slug='deportivo'),
   (select id from public.materials  where slug='dryfit'),
   'athletic',
   'El polo deportivo de alto rendimiento para quienes no se detienen. Confeccionado en Dry Fit transpirable con corte atlético slim fit, diseñado para el movimiento libre y el trabajo bajo el sol de Iquitos.',
   89, 'Más vendido', '#1E40AF', 'Azul Royal', 'Slim Fit', 'Cuello redondo',
   '[{"icon":"wind","title":"Ultra transpirable","desc":"Tejido con microporos que permiten la circulación del aire"},{"icon":"droplets","title":"Secado rápido","desc":"La humedad se evapora 4x más rápido que el algodón"},{"icon":"zap","title":"Corte atlético","desc":"Ergonómico, sin restricciones, máximo movimiento"}]'::jsonb,
   '["Resistente a la decoloración por lavados frecuentes","Ideal para clima cálido y húmedo de Iquitos","Impresión de logotipos y números resistente","Disponible desde talla XS hasta 4XL"]'::jsonb,
   '[{"label":"Material","value":"100% Poliéster Dry Fit"},{"label":"Peso","value":"130 g/m²"},{"label":"Cuello","value":"Cuello redondo con ribete"},{"label":"Corte","value":"Slim fit atlético"},{"label":"Mangas","value":"Manga corta raglan"},{"label":"Lavado","value":"Máquina, 30°C, no planchar estampado"}]'::jsonb,
   4.9, 248, 1),

  ('speed-runner',
   'Speed Runner',
   (select id from public.categories where slug='deportivo'),
   (select id from public.materials  where slug='microfibra'),
   'athletic',
   'Velocidad y estilo en un solo polo. La Microfibra de alta calidad proporciona un acabado deportivo brillante con excelente gestión de la humedad, perfecto para actividades de alto impacto.',
   95, null, '#DC2626', 'Rojo Fuego', 'Ultra Slim', 'Cuello V',
   '[{"icon":"wind","title":"Microfibra técnica","desc":"Fibras ultrafinas para máxima ligereza y rendimiento"},{"icon":"droplets","title":"Gestión de humedad","desc":"Sistema wicking avanzado, mantiene el cuerpo seco"},{"icon":"zap","title":"Alta durabilidad","desc":"Resistente a la abrasión y deformación"}]'::jsonb,
   '["Acabado deportivo con brillo sutil","Perfecto para equipos de fútbol, vóley y atletismo","Sublimación de colores sin límites de diseño","Disponible desde talla XS hasta 4XL"]'::jsonb,
   '[{"label":"Material","value":"100% Poliéster Microfibra"},{"label":"Peso","value":"110 g/m²"},{"label":"Cuello","value":"Cuello redondo con ribete"},{"label":"Corte","value":"Slim fit atlético"},{"label":"Mangas","value":"Manga corta ergonómica"},{"label":"Lavado","value":"Máquina, 30°C, sin secadora"}]'::jsonb,
   4.9, 248, 2),

  ('poly-sport-x',
   'Poly Sport X',
   (select id from public.categories where slug='deportivo'),
   (select id from public.materials  where slug='polydep'),
   'athletic',
   'Rendimiento puro para alta intensidad. El Poliéster Deportivo ofrece wicking activo y gran resistencia al desgaste, manteniéndote seco en cada entrenamiento bajo el calor de la selva.',
   85, null, '#0891B2', 'Azul Agua', 'Regular Fit', 'Cuello redondo',
   '[{"icon":"wind","title":"Poliéster deportivo","desc":"Tejido ligero con gran resistencia al desgaste"},{"icon":"droplets","title":"Wicking activo","desc":"Aleja el sudor de la piel para mantenerte seco"},{"icon":"zap","title":"Resistente","desc":"Soporta el uso intenso y los lavados frecuentes"}]'::jsonb,
   '["Resistente a la decoloración por lavados frecuentes","Ideal para clima cálido y húmedo de Iquitos","Impresión de logotipos y números resistente","Disponible desde talla XS hasta 4XL"]'::jsonb,
   '[{"label":"Material","value":"100% Poliéster Deportivo"},{"label":"Peso","value":"140 g/m²"},{"label":"Cuello","value":"Cuello redondo con ribete"},{"label":"Corte","value":"Regular fit"},{"label":"Mangas","value":"Manga corta"},{"label":"Lavado","value":"Máquina, 30°C, sin secadora"}]'::jsonb,
   4.8, 192, 3),

  ('urban-classic',
   'Urban Classic',
   (select id from public.categories where slug='casual'),
   (select id from public.materials  where slug='peinado'),
   'polo',
   'El polo casual perfecto para el día a día. Confeccionado en Algodón Peinado de alta calidad, suave al tacto y con un corte relajado que sienta bien en cualquier ocasión.',
   79, 'Nuevo', '#166534', 'Verde Selva', 'Regular Fit', 'Cuello polo',
   '[{"icon":"award","title":"Algodón peinado","desc":"Fibras más largas y finas para mayor suavidad y durabilidad"},{"icon":"check-circle","title":"Tacto premium","desc":"Sensación suave y agradable todo el día"},{"icon":"rotate-ccw","title":"No se deforma","desc":"Conserva su forma y color después de múltiples lavados"}]'::jsonb,
   '["Perfecto para uso diario y eventos casuales","Compatible con cualquier técnica de personalización","Cuello polo clásico con 2 botones","Disponible desde talla XS hasta 3XL"]'::jsonb,
   '[{"label":"Material","value":"100% Algodón Peinado"},{"label":"Peso","value":"180 g/m²"},{"label":"Cuello","value":"Cuello polo clásico con placket"},{"label":"Corte","value":"Regular fit, relajado"},{"label":"Botones","value":"2 botones de nácar"},{"label":"Lavado","value":"Máquina, 40°C, plancha suave"}]'::jsonb,
   4.9, 248, 4),

  ('daily-comfort',
   'Daily Comfort',
   (select id from public.categories where slug='casual'),
   (select id from public.materials  where slug='cotton'),
   'polo',
   'Comodidad natural sin complicaciones. El Algodón 100% transpirable hace de este polo el clásico de siempre: suave, fresco y perfecto para el uso diario en cualquier momento.',
   69, null, '#854D0E', 'Café Tierra', 'Relaxed Fit', 'Cuello polo',
   '[{"icon":"award","title":"Algodón natural","desc":"Fibra 100% natural, suave y transpirable"},{"icon":"check-circle","title":"Frescura diaria","desc":"Cómodo y fresco durante todo el día"},{"icon":"rotate-ccw","title":"Clásico atemporal","desc":"Conserva su forma lavado tras lavado"}]'::jsonb,
   '["Perfecto para uso diario y eventos casuales","Compatible con cualquier técnica de personalización","Cuello polo clásico con 2 botones","Disponible desde talla XS hasta 3XL"]'::jsonb,
   '[{"label":"Material","value":"100% Algodón"},{"label":"Peso","value":"170 g/m²"},{"label":"Cuello","value":"Cuello polo clásico"},{"label":"Corte","value":"Relaxed fit"},{"label":"Botones","value":"2 botones"},{"label":"Lavado","value":"Máquina, 40°C, plancha suave"}]'::jsonb,
   4.8, 176, 5),

  ('jersey-flex',
   'Jersey Flex',
   (select id from public.categories where slug='casual'),
   (select id from public.materials  where slug='jersey'),
   'polo',
   'Estilo urbano con libertad de movimiento. El tejido Jersey elástico y resistente a las arrugas es el favorito para outfits casuales modernos que no sacrifican la comodidad.',
   72, null, '#4B5563', 'Gris Urbano', 'Boxy Fit', 'Cuello polo',
   '[{"icon":"award","title":"Tejido jersey","desc":"Elástico y con excelente caída para un look urbano"},{"icon":"check-circle","title":"Sin arrugas","desc":"Listo para usar, resistente a las arrugas"},{"icon":"rotate-ccw","title":"Cómodo y flexible","desc":"Se adapta al movimiento sin perder forma"}]'::jsonb,
   '["Perfecto para uso diario y eventos casuales","Compatible con cualquier técnica de personalización","Cuello polo clásico con 2 botones","Disponible desde talla XS hasta 3XL"]'::jsonb,
   '[{"label":"Material","value":"Tejido Jersey de algodón"},{"label":"Peso","value":"175 g/m²"},{"label":"Cuello","value":"Cuello polo clásico"},{"label":"Corte","value":"Boxy fit moderno"},{"label":"Botones","value":"2 botones"},{"label":"Lavado","value":"Máquina, 40°C, plancha suave"}]'::jsonb,
   4.8, 164, 6),

  ('executive-elite',
   'Executive Elite',
   (select id from public.categories where slug='corporativo'),
   (select id from public.materials  where slug='pique'),
   'corporate',
   'La presencia ejecutiva que tu empresa merece. El Executive Elite está confeccionado en Piqué Premium con cuello estructurado de spread collar, brindando una imagen profesional y sofisticada.',
   109, 'Premium', '#1E293B', 'Azul Navy', 'Straight Fit', 'Cuello polo',
   '[{"icon":"award","title":"Piqué Premium","desc":"Tejido de punto con relieve que aporta textura y elegancia"},{"icon":"check-circle","title":"Cuello estructurado","desc":"Spread collar con soporte interno, mantiene su forma todo el día"},{"icon":"shield","title":"Acabado ejecutivo","desc":"Costuras reforzadas y botones de alta calidad"}]'::jsonb,
   '["Ideal para uniformes corporativos y presentaciones","Logo bordado disponible (recomendado sobre impresión)","Placket con 4 botones y forro interior","Disponible desde talla XS hasta 4XL"]'::jsonb,
   '[{"label":"Material","value":"60% Algodón, 40% Poliéster Piqué"},{"label":"Peso","value":"220 g/m²"},{"label":"Cuello","value":"Spread collar estructurado"},{"label":"Corte","value":"Regular fit, formal"},{"label":"Botones","value":"4 botones con forro de color"},{"label":"Lavado","value":"Máquina, 30°C, plancha media"}]'::jsonb,
   4.9, 248, 7),

  ('business-pro',
   'Business Pro',
   (select id from public.categories where slug='corporativo'),
   (select id from public.materials  where slug='pique'),
   'corporate',
   'Imagen corporativa impecable en blanco. El Business Pro en Piqué Premium ofrece un acabado formal y resistente, perfecto para uniformes que proyectan profesionalismo y orden.',
   109, null, '#FFFFFF', 'Blanco', 'Straight Fit', 'Cuello polo',
   '[{"icon":"award","title":"Piqué Premium","desc":"Tejido de punto con relieve que aporta textura y elegancia"},{"icon":"check-circle","title":"Cuello estructurado","desc":"Spread collar con soporte interno, mantiene su forma todo el día"},{"icon":"shield","title":"Acabado ejecutivo","desc":"Costuras reforzadas y botones de alta calidad"}]'::jsonb,
   '["Ideal para uniformes corporativos y presentaciones","Logo bordado disponible (recomendado sobre impresión)","Placket con 4 botones y forro interior","Disponible desde talla XS hasta 4XL"]'::jsonb,
   '[{"label":"Material","value":"60% Algodón, 40% Poliéster Piqué"},{"label":"Peso","value":"220 g/m²"},{"label":"Cuello","value":"Spread collar estructurado"},{"label":"Corte","value":"Regular fit, formal"},{"label":"Botones","value":"4 botones con forro de color"},{"label":"Lavado","value":"Máquina, 30°C, plancha media"}]'::jsonb,
   4.9, 210, 8),

  ('corporate-plus',
   'Corporate Plus',
   (select id from public.categories where slug='corporativo'),
   (select id from public.materials  where slug='pique'),
   'corporate',
   'Elegancia corporativa con cuello Mao. El Corporate Plus eleva el uniforme con un acabado premium en Piqué y un cuello distintivo, ideal para equipos que buscan diferenciarse con estilo.',
   115, null, '#374151', 'Gris Carbón', 'Straight Fit', 'Cuello Mao',
   '[{"icon":"award","title":"Piqué Premium","desc":"Tejido de punto con relieve que aporta textura y elegancia"},{"icon":"check-circle","title":"Cuello Mao","desc":"Acabado distintivo y moderno que estiliza el uniforme"},{"icon":"shield","title":"Acabado ejecutivo","desc":"Costuras reforzadas y materiales de alta calidad"}]'::jsonb,
   '["Ideal para uniformes corporativos y presentaciones","Logo bordado disponible (recomendado sobre impresión)","Cuello Mao estructurado","Disponible desde talla XS hasta 4XL"]'::jsonb,
   '[{"label":"Material","value":"60% Algodón, 40% Poliéster Piqué"},{"label":"Peso","value":"225 g/m²"},{"label":"Cuello","value":"Cuello Mao estructurado"},{"label":"Corte","value":"Straight fit, formal"},{"label":"Botones","value":"Sin botones, cuello cerrado"},{"label":"Lavado","value":"Máquina, 30°C, plancha media"}]'::jsonb,
   4.9, 198, 9)
on conflict (slug) do update set
  name = excluded.name, category_id = excluded.category_id, material_id = excluded.material_id,
  silhouette = excluded.silhouette, description = excluded.description, base_price = excluded.base_price,
  badge = excluded.badge, default_color_hex = excluded.default_color_hex,
  default_color_name = excluded.default_color_name, fit = excluded.fit, collar = excluded.collar,
  features = excluded.features, benefits = excluded.benefits, specs = excluded.specs,
  rating = excluded.rating, reviews = excluded.reviews, sort_order = excluded.sort_order,
  is_active = true;

-- 3.4 Variantes (color × talla) ------------------------------
-- Limpia variantes previas de estos productos para re-sembrar sin duplicar.
delete from public.product_variants
where product_id in (select id from public.products);

-- Colores por producto (etiqueta + hex + orden).
with seed_colors (product_slug, color_name, color_hex, ord) as (
  values
    -- Athletic Pro
    ('athletic-pro','Azul Royal','#1E40AF',1),('athletic-pro','Negro','#111827',2),('athletic-pro','Rojo','#DC2626',3),('athletic-pro','Verde','#166534',4),('athletic-pro','Blanco','#FFFFFF',5),('athletic-pro','Naranja','#EA580C',6),
    -- Speed Runner
    ('speed-runner','Rojo Fuego','#DC2626',1),('speed-runner','Negro','#111827',2),('speed-runner','Azul','#2563EB',3),('speed-runner','Verde','#166534',4),('speed-runner','Amarillo','#CA8A04',5),('speed-runner','Naranja','#EA580C',6),
    -- Poly Sport X
    ('poly-sport-x','Azul Agua','#0891B2',1),('poly-sport-x','Negro','#111827',2),('poly-sport-x','Azul','#1E40AF',3),('poly-sport-x','Verde','#166534',4),('poly-sport-x','Gris','#6B7280',5),('poly-sport-x','Blanco','#FFFFFF',6),
    -- Urban Classic
    ('urban-classic','Verde Selva','#166534',1),('urban-classic','Blanco','#FFFFFF',2),('urban-classic','Negro','#111827',3),('urban-classic','Azul','#2563EB',4),('urban-classic','Celeste','#0EA5E9',5),('urban-classic','Gris','#6B7280',6),
    -- Daily Comfort
    ('daily-comfort','Café Tierra','#854D0E',1),('daily-comfort','Blanco','#FFFFFF',2),('daily-comfort','Negro','#111827',3),('daily-comfort','Azul','#2563EB',4),('daily-comfort','Verde','#166534',5),('daily-comfort','Gris','#6B7280',6),
    -- Jersey Flex
    ('jersey-flex','Gris Urbano','#4B5563',1),('jersey-flex','Negro','#111827',2),('jersey-flex','Blanco','#FFFFFF',3),('jersey-flex','Azul Navy','#1E293B',4),('jersey-flex','Verde','#166534',5),('jersey-flex','Café','#854D0E',6),
    -- Executive Elite
    ('executive-elite','Azul Navy','#1E293B',1),('executive-elite','Blanco','#FFFFFF',2),('executive-elite','Negro','#111827',3),('executive-elite','Gris oscuro','#374151',4),('executive-elite','Azul rey','#1D4ED8',5),('executive-elite','Borgoña','#881337',6),
    -- Business Pro
    ('business-pro','Blanco','#FFFFFF',1),('business-pro','Azul Navy','#1E293B',2),('business-pro','Negro','#111827',3),('business-pro','Gris oscuro','#374151',4),('business-pro','Azul rey','#1D4ED8',5),('business-pro','Celeste','#0EA5E9',6),
    -- Corporate Plus
    ('corporate-plus','Gris Carbón','#374151',1),('corporate-plus','Negro','#111827',2),('corporate-plus','Azul Navy','#1E293B',3),('corporate-plus','Blanco','#FFFFFF',4),('corporate-plus','Azul rey','#1D4ED8',5),('corporate-plus','Borgoña','#881337',6)
),
seed_sizes (size, ord) as (
  values ('XS',1),('S',2),('M',3),('L',4),('XL',5),('2XL',6),('3XL',7)
)
insert into public.product_variants (product_id, material_id, size, color_name, color_hex, price, stock)
select
  p.id,
  p.material_id,
  s.size,
  c.color_name,
  c.color_hex,
  p.base_price,
  case when s.size = '3XL' then null else 50 end   -- stock opcional (nullable)
from public.products p
join seed_colors c on c.product_slug = p.slug
cross join seed_sizes s
order by p.sort_order, c.ord, s.ord;

-- 3.5 Imágenes / datos visuales ------------------------------
-- Una entrada "front" por producto con su color representativo (mockup procedural).
delete from public.product_images where product_id in (select id from public.products);
insert into public.product_images (product_id, view, color_hex, alt, sort_order)
select p.id, 'front', p.default_color_hex, p.name || ' — vista frontal', 0
from public.products p;

-- ============================================================
-- LISTO. Verificación rápida:
--   select count(*) from public.products;          -- 9
--   select count(*) from public.product_variants;  -- 378 (9 x 6 colores x 7 tallas)
--   select count(*) from public.materials;         -- 7
--   select count(*) from public.categories;        -- 3
-- ============================================================
