# PoloCraft — Fase 3: Sistema de diseños personalizados

El configurador deja de ser solo visual y pasa a ser un **sistema real de diseños**:
el usuario sube un logo, escribe texto, **mueve / escala / rota** ambos sobre el polo,
**guarda** el diseño en Supabase (con su **logo** y un **preview PNG** en Storage),
lo **recupera y edita** desde su panel, y lo lleva al **carrito** mostrando su preview.

Las Fases 0, 1 y 2 (persistencia local, autenticación y catálogo dinámico) siguen
funcionando sin cambios.

---

## 1. Requisitos previos

- Node.js 18+.
- Haber ejecutado antes, en el SQL Editor de Supabase y en este orden:
  1. **`supabase_setup.sql`** (Fase 1: `profiles` + auth).
  2. **`supabase_fase2.sql`** (Fase 2: catálogo dinámico).
- Un proyecto de Supabase con su **URL** y **anon key** en `.env`
  (`cp .env.example .env` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`).

---

## 2. Ejecutar el SQL de la Fase 3

1. Supabase → **SQL Editor** → **New query**.
2. Pega **todo** el contenido de **`supabase_fase3.sql`** y pulsa **Run**.

El script es **idempotente** (puedes correrlo varias veces) y crea:

- Tabla **`public.designs`** — diseño completo. La columna `config` (jsonb) guarda
  toda la configuración: producto, variante, color, talla, material, vista, texto,
  color del texto, y la **posición / escala / rotación** del logo y del texto.
  Además, `logo_url` y `preview_url` se guardan como columnas para consultarlas fácil.
- Tabla **`public.design_assets`** — registro de cada archivo subido (logo / preview).
- **Relaciones**: `user_id → auth.users`, `product_id → products`,
  `variant_id → product_variants` (el perfil del usuario vive en `profiles`, ligado a
  `auth.users`).
- **Políticas RLS**: cada usuario solo puede ver y editar **sus propios** diseños.
- **Bucket de Storage `designs`** (público en lectura) + **políticas de Storage**:
  cada usuario solo escribe en su carpeta `designs/<su_id>/...`.

---

## 3. Configurar Supabase Storage

El bucket `designs` se crea automáticamente con el SQL anterior
(`insert into storage.buckets ...`). Si prefieres verificarlo o crearlo a mano:

1. Supabase → **Storage** → **Buckets**.
2. Comprueba que existe un bucket llamado **`designs`** y que está marcado como **Public**.
   - Si no existe: **New bucket** → nombre `designs` → activa **Public bucket** → crear.
3. Las **políticas de acceso** ya las aplica `supabase_fase3.sql` sobre `storage.objects`
   (lectura pública; escritura/edición/borrado restringidas a la carpeta del usuario).

Estructura de archivos que usa la app:

```
designs/<user_id>/logos/<uuid>.<ext>      ← logo subido por el usuario
designs/<user_id>/previews/<uuid>.png     ← preview PNG generado del diseño
```

> El bucket es público **en lectura** para que el preview y el logo puedan mostrarse
> en el carrito y en el dashboard mediante una URL. La **escritura** siempre requiere
> sesión y queda limitada a la carpeta del propio usuario.

---

## 4. Instalar y correr

```bash
npm install      # instala dependencias
npm run dev      # desarrollo (http://localhost:5173)
npm run build    # build de producción (genera dist/)
```

---

## 5. Cómo probar (paso a paso)

Inicia sesión (Fase 1) antes de guardar diseños — guardar requiere usuario autenticado.

### En el configurador (`/configurator`)
1. **Subir logo**: panel derecho → *Logo e imagen* → **Subir logo** (PNG/JPG/SVG).
2. **Mover logo**: arrástralo con el mouse/dedo directamente sobre el polo.
3. **Escalar logo**: selecciónalo (clic sobre él o botón *Logo* en *Herramientas*) y usa
   el deslizador **Escala**.
4. **Rotar logo**: con el logo seleccionado, usa el deslizador **Rotación**.
5. **Texto**: escribe en *Texto personalizado*; cámbiale el **color**; muévelo, escálalo
   y rótalo igual que el logo (selecciónalo y usa los deslizadores).
6. **Eliminar**: botón **Eliminar** (en *Herramientas* o en cada panel) quita logo o texto.
7. **Guardar diseño**: ponle un **nombre** y pulsa **Guardar diseño**. Esto:
   - sube el **logo** a Storage,
   - genera el **preview PNG** y lo sube a Storage,
   - guarda la fila en `public.designs`.
   El botón pasa a **Actualizar diseño** (vuelve a guardar sobre el mismo registro).

### Recuperar y editar (`/dashboard` → *Diseños guardados*)
- Verás tus diseños reales con su **preview PNG**, nombre y fecha.
- **Editar** abre `/configurator?design=<id>` con todo precargado (incluido el logo).
- **Ordenar** agrega el diseño al carrito y te lleva a `/cart`.
- **Eliminar** (icono papelera) borra el diseño.

### Preview en el carrito (`/cart`)
- Los ítems con diseño muestran el **preview PNG** del polo personalizado.
- **Editar** en el carrito reabre el diseño en el configurador.
- El carrito sigue **persistiendo** en `localStorage` (Fase 0).

### Fallback (resiliencia)
- Sin Supabase configurado o ante un error, el dashboard muestra un **estado de error**
  con botón **Reintentar**, y nunca rompe la app.

---

## 6. Archivos de la Fase 3

**Nuevos**
- `supabase_fase3.sql` — tablas `designs` y `design_assets`, RLS, bucket y políticas de Storage.
- `src/app/lib/designs.ts` — capa de datos + Storage (subir logo/preview, guardar/recuperar/borrar, mapear a carrito).
- `FASE3_README.md` — este documento.

**Modificados**
- `src/app/Root.tsx` — el tipo `CartItem` incluye `previewUrl`, `designId` y `customDesign`.
- `src/app/components/ConfiguratorPage.tsx` — editor visual (mover/escalar/rotar/eliminar
  logo y texto), guardado real, generación de preview PNG, y carga de diseños por `?design=<id>`.
- `src/app/components/CartPage.tsx` — muestra el preview PNG del diseño; *Editar* reabre el diseño.
- `src/app/components/DashboardPage.tsx` — lista los diseños reales del usuario con
  editar / ordenar / eliminar y estados de carga / vacío / error.

---

## 7. Notas técnicas

- **Editor**: se mantiene el motor **`PoloMockup` (SVG)** intacto. El logo y el texto se
  dibujan en una **capa SVG superpuesta** con el mismo `viewBox` (`0 0 380 520`), de modo
  que las posiciones se guardan en las coordenadas del propio mockup. No se rehízo la UI.
- **Preview PNG**: se compone el mockup + la capa de logo/texto en un `<canvas>` y se exporta
  a PNG. El logo se maneja como *data URL* (incluso al recuperar uno guardado, vía
  `urlToDataUrl`) para evitar el *tainting* del canvas y poder exportar sin problemas de CORS.
- **Seguridad**: gracias a RLS y a las políticas de Storage, cada usuario solo accede a sus
  propios diseños y solo escribe en su carpeta `designs/<su_id>/`.
- El bloque de **Storage** del SQL usa el esquema `storage` propio de Supabase; ejecútalo en
  tu proyecto de Supabase (no en una Postgres genérica).
