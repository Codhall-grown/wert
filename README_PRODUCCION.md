# PoloCraft — README de Producción

Guía única para configurar, validar y desplegar **PoloCraft** (Fases 0 → 5A) en un
entorno real: **Supabase** (base de datos + auth + storage + edge functions),
**Culqi** (pagos en modo test) y **Vercel** (hosting del frontend).

> Stack: Vite + React + react-router + Tailwind v4 + Supabase + Culqi.
> El frontend solo usa **llaves públicas**. La **llave secreta de Culqi** vive
> exclusivamente en la Edge Function (backend).

---

## 1. Resumen de la arquitectura

- **Frontend (Vercel)**: SPA en React. Variables `VITE_*` (públicas).
- **Supabase**: Postgres con RLS, Auth, Storage (bucket `designs`) y una Edge Function
  `culqi-charge` para el cobro real.
- **Culqi**: tokenización en el navegador (llave pública) + cargo en el backend
  (llave secreta).

---

## 2. Requisitos

- Node.js 18+ y npm.
- Cuenta de Supabase (proyecto creado).
- Cuenta de Culqi (modo test) con `pk_test_...` y `sk_test_...`.
- Supabase CLI (`npm i -g supabase`) para desplegar la Edge Function.
- Cuenta de Vercel.

---

## 3. Variables de entorno

### Frontend (`.env` — copiar de `.env.example`)
```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_ANON_KEY_PUBLICA
VITE_CULQI_PUBLIC_KEY=pk_test_TU_LLAVE_PUBLICA
```
Las tres son **públicas** (seguras para el navegador). El `.env` **no se sube** al repo.

### Backend (Edge Function — secretos del servidor)
```
CULQI_SECRET_KEY=sk_test_TU_LLAVE_SECRETA
```
`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` los inyecta Supabase automáticamente en la
función; **no** se ponen a mano y **no** van en el frontend.

---

## 4. Instalación local

```bash
npm install      # instala dependencias
npm run dev      # desarrollo en http://localhost:5173
npm run build    # build de producción (genera dist/)
```

---

## 5. Configurar Supabase (orden EXACTO de los SQL)

En **Supabase → SQL Editor**, ejecuta en este orden (cada script es idempotente):

1. `supabase_setup.sql`  — Fase 1: `profiles`, roles, trigger de alta, RLS.
2. `supabase_fase2.sql`  — Fase 2: catálogo (`categories`, `materials`, `products`,
   `product_variants`, `product_images`) + seed.
3. `supabase_fase3.sql`  — Fase 3: `designs`, `design_assets`, RLS y **bucket Storage `designs`**.
4. `supabase_fase4.sql`  — Fase 4: `orders`, `order_items`, `order_status_history`,
   `customer_addresses`, numeración `PC-#####`, triggers e historial.
5. `supabase_fase5a.sql` — Fase 5A: columnas de pago en `orders` + `payment_transactions`.

### Crear el primer administrador
Tras registrarte en la app con tu correo:
```sql
update public.profiles set role = 'admin' where email = 'tu@correo.com';
```

---

## 6. Configurar Supabase Storage

- El bucket **`designs`** se crea con `supabase_fase3.sql` (público en lectura).
- Verifica en **Storage → Buckets** que existe `designs` y está **Public**.
- Las políticas (lectura pública; escritura solo en la carpeta del usuario) ya las aplica
  el SQL sobre `storage.objects`.

Rutas usadas por la app:
```
designs/<user_id>/logos/<uuid>.<ext>
designs/<user_id>/previews/<uuid>.png
```

---

## 7. Desplegar la Edge Function de Culqi

La función está en `supabase/functions/culqi-charge/index.ts`.

```bash
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase functions deploy culqi-charge
supabase secrets set CULQI_SECRET_KEY=sk_test_TU_LLAVE_SECRETA
```

La app la llama en `${VITE_SUPABASE_URL}/functions/v1/culqi-charge`.

---

## 8. Desplegar en Vercel

1. Sube el repositorio a GitHub/GitLab/Bitbucket (el `.gitignore` ya excluye `.env`,
   `node_modules` y `dist`).
2. En **Vercel → New Project**, importa el repo. Detecta **Vite** automáticamente;
   el `vercel.json` incluido fija:
   - Build: `npm run build`
   - Output: `dist`
   - **Rewrites SPA** (todas las rutas → `index.html`) para que el enrutado del cliente
     funcione al recargar o entrar por enlace directo.
3. En **Settings → Environment Variables**, agrega (Production y Preview):
   ```
   VITE_SUPABASE_URL
   VITE_SUPABASE_ANON_KEY
   VITE_CULQI_PUBLIC_KEY
   ```
4. **Deploy**. Vercel construye y publica.

> Importante: en Vercel **solo** van las variables `VITE_*` (públicas). La llave secreta
> de Culqi **nunca** se agrega en Vercel; vive en los secretos de la Edge Function.

---

## 9. Validación post-deploy (rápida)

- Abre la URL de Vercel; navega a `/catalog`, recarga la página → **no** debe dar 404
  (gracias a los rewrites).
- Regístrate, inicia sesión, crea un diseño, agrégalo al carrito y completa un checkout
  con tarjeta de prueba de Culqi.
- Revisa el pedido en el **dashboard del cliente** y en **/admin** (con tu usuario admin);
  cambia el estado y confirma que el historial se actualiza.

Detalle paso a paso en **CHECKLIST_PRUEBAS.md** y el orden de despliegue en
**CHECKLIST_DEPLOY.md**.

---

## 10. Seguridad

- El frontend solo expone **llaves públicas** (`anon`, `pk_test`).
- La **llave secreta** de Culqi y el **service_role** solo existen en el backend
  (Edge Function / Supabase), nunca en el bundle del cliente.
- RLS activa en todas las tablas: cada usuario accede solo a lo suyo; el admin gestiona
  pedidos.
- El monto del pago se **valida en el servidor** contra el total real del pedido.

---

## 11. Fuera de alcance (fase posterior)

SUNAT, facturación electrónica, OSE, WhatsApp, correos automáticos y seguimiento de
delivery **no** están implementados en esta fase.
