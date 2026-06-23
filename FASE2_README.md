# PoloCraft — Fase 2: Catálogo dinámico

El catálogo dejó de depender de arreglos *hardcodeados* dentro de los componentes.
Ahora **categorías, materiales, productos y variantes vienen de Supabase**. El diseño
visual, los filtros, la búsqueda, los precios por volumen, el carrito y la
autenticación de la Fase 1 se mantienen intactos.

---

## 1. Requisitos previos

- Node.js 18+
- Haber ejecutado ya **`supabase_setup.sql`** (Fase 1: tabla `profiles`, auth).
- Un proyecto de Supabase con su **URL** y **anon key**.

---

## 2. Configurar variables de entorno

Copia el ejemplo y completa tus credenciales:

```bash
cp .env.example .env
```

`.env`:

```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_ANON_KEY
```

> Si no configuras Supabase, la app **no se rompe**: el catálogo muestra un mensaje
> de error controlado con botón **Reintentar** (ver sección *Fallback*).

---

## 3. Ejecutar el SQL en Supabase

1. Entra a tu proyecto en **app.supabase.com**.
2. Menú lateral → **SQL Editor** → **New query**.
3. Abre el archivo **`supabase_fase2.sql`** de este proyecto, copia **todo** su
   contenido y pégalo en el editor.
4. Presiona **Run**.

El script es **idempotente**: puedes ejecutarlo varias veces sin duplicar datos
(usa `on conflict` y regenera las variantes de forma controlada).

Crea las tablas `categories`, `materials`, `products`, `product_variants`,
`product_images`, sus relaciones (claves foráneas), las **políticas RLS** de
lectura pública y el **seed** con los 9 productos actuales.

### Verificación rápida (opcional)

En el mismo SQL Editor:

```sql
select count(*) from public.categories;        -- 3
select count(*) from public.materials;          -- 7
select count(*) from public.products;           -- 9
select count(*) from public.product_variants;   -- 378  (9 productos x 6 colores x 7 tallas)
select count(*) from public.product_images;     -- 9
```

---

## 4. Instalar y correr el proyecto

```bash
npm install      # instala dependencias
npm run dev      # entorno de desarrollo (http://localhost:5173)
npm run build    # build de producción (genera dist/)
```

---

## 5. Cómo probar

### Catálogo (`/catalog`)
- Debe mostrar **9 tarjetas** cargadas desde Supabase.
- **Filtro por categoría**: pestañas *Todos / Deportivo / Casual / Corporativo*.
- **Filtro por material**: píldoras (Dry Fit, Microfibra, etc.). Se combinan con la categoría.
- **Búsqueda**: escribe en *“Buscar polo o material…”* (por nombre o material).
- Botón **Limpiar** para resetear filtros.

### Página de producto (`/product/:slug`)
- Entra desde cualquier tarjeta (p. ej. `/product/athletic-pro`).
- Carga el **producto real**: descripción, características, beneficios, especificaciones,
  colores (variantes), tallas y productos relacionados (misma categoría).
- Selector de **color** y **talla**, vistas del mockup, y **precios por volumen**
  (1–4 / 5–14 / 15+) al cambiar la cantidad.
- **Agregar al carrito** lleva el ítem al carrito (persiste en `localStorage`).

### Configurador (`/configurator`)
- Desde la ficha, botón **“Personalizar este polo”** abre el configurador con
  `?product=<slug>&color=<hex>` y **precarga** tipo, material y color del producto real.
- También funciona directo en `/configurator` con sus valores por defecto.

### Fallback (resiliencia)
- **Sin Supabase configurado** o **con error de red** → mensaje de error controlado + *Reintentar*.
- **Tablas vacías** (SQL no ejecutado) → estado vacío (“Aún no hay productos…”).
- **Cargando** → spinner con texto.

### Autenticación (Fase 1, sin cambios)
- `/login` (registro/inicio/recuperación), rutas protegidas `/dashboard` y `/admin`
  siguen funcionando igual.

---

## 6. Archivos de la Fase 2

**Nuevos**
- `supabase_fase2.sql` — esquema + RLS + seed del catálogo.
- `src/app/lib/catalog.ts` — capa de acceso a datos (categorías, materiales, productos, detalle).
- `src/app/components/CatalogStates.tsx` — estados de carga / vacío / error.
- `FASE2_README.md` — este documento.

**Modificados**
- `src/app/components/CatalogPage.tsx` — carga el catálogo desde Supabase; filtros y búsqueda en memoria.
- `src/app/components/ProductPage.tsx` — carga el producto real por *slug* (variantes, colores, tallas, relacionados).
- `src/app/components/ConfiguratorPage.tsx` — acepta `?product=<slug>` y precarga el producto real.
- `src/app/components/HomePage.tsx` — los destacados enlazan a los *slugs* reales.

---

## 7. Modelo de datos (resumen)

- **categories** `(slug, name, accent_bg, accent_color, sort_order)`
- **materials** `(slug, name, description, tag, tag_color, tag_bg, features[], sort_order)`
- **products** `(slug, name, category_id→categories, material_id→materials, silhouette,
  description, base_price, badge, default_color_*, fit, collar, features/benefits/specs jsonb,
  rating, reviews, is_active, sort_order)`
- **product_variants** `(product_id→products, material_id→materials, size, color_name,
  color_hex, price, stock?, is_active)` — *stock es opcional (nullable)*.
- **product_images** `(product_id→products, view, color_hex, alt, sort_order)` — datos
  visuales mínimos; los mockups se generan de forma procedural en el cliente (`PoloMockup`).

**RLS:** lectura pública (`select`) en las 5 tablas; sin permisos de escritura (la
administración del catálogo será de una fase posterior).
