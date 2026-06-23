# PoloCraft — CHECKLIST_DEPLOY

Lista ordenada para dejar PoloCraft desplegado y operativo. Marca cada paso.

## A. Preparación local
- [ ] `node -v` ≥ 18.
- [ ] `cp .env.example .env` y completar `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`,
      `VITE_CULQI_PUBLIC_KEY`.
- [ ] `npm install` sin errores.
- [ ] `npm run build` genera `dist/` sin errores.

## B. Supabase — base de datos (orden EXACTO)
Ejecutar en **SQL Editor**, uno por uno:
- [ ] 1) `supabase_setup.sql`  (profiles, roles, RLS).
- [ ] 2) `supabase_fase2.sql`  (catálogo + seed).
- [ ] 3) `supabase_fase3.sql`  (designs + Storage `designs`).
- [ ] 4) `supabase_fase4.sql`  (orders, order_items, order_status_history, addresses).
- [ ] 5) `supabase_fase5a.sql` (payment_transactions + columnas de pago).
- [ ] Verificar: `select count(*) from public.products;` → 9.

## C. Supabase — Storage
- [ ] Existe el bucket `designs` y está **Public**.
- [ ] Políticas de `storage.objects` aplicadas (las crea `supabase_fase3.sql`).

## D. Supabase — Edge Function (Culqi)
- [ ] `supabase login`
- [ ] `supabase link --project-ref TU_PROJECT_REF`
- [ ] `supabase functions deploy culqi-charge`
- [ ] `supabase secrets set CULQI_SECRET_KEY=sk_test_xxxxx`
- [ ] Confirmar que la función responde en
      `${VITE_SUPABASE_URL}/functions/v1/culqi-charge` (POST).

## E. Culqi (modo test)
- [ ] Llave pública `pk_test_...` en `VITE_CULQI_PUBLIC_KEY`.
- [ ] Llave secreta `sk_test_...` SOLO en `supabase secrets` (no en el frontend).

## F. Rol admin
- [ ] Registrarse en la app con el correo del administrador.
- [ ] `update public.profiles set role='admin' where email='tu@correo.com';`
- [ ] Iniciar sesión y acceder a `/admin`.

## G. Vercel
- [ ] Repo subido (sin `.env`, sin `node_modules`, sin `dist`).
- [ ] Proyecto importado en Vercel (framework Vite detectado, `vercel.json` presente).
- [ ] Variables de entorno en Vercel (Production + Preview):
  - [ ] `VITE_SUPABASE_URL`
  - [ ] `VITE_SUPABASE_ANON_KEY`
  - [ ] `VITE_CULQI_PUBLIC_KEY`
- [ ] NO agregar la llave secreta de Culqi en Vercel.
- [ ] Deploy exitoso.

## H. Verificación post-deploy
- [ ] Abrir la URL; ir a `/catalog` y **recargar** → no 404 (rewrites SPA OK).
- [ ] Registro + login funcionan.
- [ ] Catálogo carga productos reales.
- [ ] Crear y guardar un diseño (logo sube a Storage).
- [ ] Checkout con tarjeta de prueba Culqi → pedido **Pagado**.
- [ ] Pedido visible en dashboard cliente y en `/admin`.
- [ ] Cambiar estado del pedido desde `/admin` → historial actualizado.

## I. Seguridad (confirmación final)
- [ ] No hay llaves `sk_` ni `service_role` en el frontend.
- [ ] `.env` no está en el repositorio ni en el ZIP.
- [ ] Solo variables `VITE_*` están en Vercel.
