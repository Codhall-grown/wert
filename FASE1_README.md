# PoloCraft — Fase 1: Supabase + Autenticación real

Esta fase reemplaza la sesión simulada de la Fase 0 por **autenticación real con
Supabase** (login, registro, logout y recuperación de contraseña), añade
**protección de rutas** (`/dashboard` y `/admin`) y **mantiene intactos** el
diseño visual y la persistencia del carrito.

---

## 1. Requisitos

- Node.js 18 o superior
- Una cuenta gratuita en [supabase.com](https://supabase.com)

---

## 2. Configurar Supabase (paso a paso)

1. Entra a [app.supabase.com](https://app.supabase.com) y crea un **nuevo proyecto**
   (elige una contraseña de base de datos y una región cercana, p. ej. *São Paulo*).
2. Espera a que el proyecto termine de aprovisionarse (1–2 min).
3. Ve a **Project Settings → Data API** y copia el **Project URL**.
4. Ve a **Project Settings → API Keys** y copia la clave **anon / public**.
5. Crea las tablas y políticas: abre **SQL Editor → New query**, pega TODO el
   contenido del archivo [`supabase_setup.sql`](./supabase_setup.sql) y pulsa **Run**.
   Esto crea la tabla `profiles`, el campo `role`, las políticas RLS y el
   trigger que crea el perfil automáticamente al registrarse.
6. **(Recomendado para desarrollo)** Desactiva la confirmación por correo para
   poder iniciar sesión inmediatamente tras registrarte:
   **Authentication → Sign In / Providers → Email →** desactiva
   *"Confirm email"* y guarda. (Si lo dejas activado, el registro pedirá
   confirmar el correo antes de poder entrar; la app lo maneja con un aviso.)

---

## 3. Configurar variables de entorno

En la raíz del proyecto:

```bash
cp .env.example .env
```

Edita `.env` y completa con los valores copiados en el paso 2:

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_ANON_KEY_PUBLICA
```

> El archivo `.env` no debe subirse al repositorio.

---

## 4. Instalar y ejecutar

```bash
npm install     # instala dependencias (incluye @supabase/supabase-js)
npm run dev     # arranca el servidor de desarrollo en http://localhost:5173
npm run build   # genera el build de producción en /dist
```

---

## 5. Crear el primer usuario administrador

1. Arranca la app (`npm run dev`) y ve a `/login`.
2. Pulsa **Crear cuenta** y regístrate con tu nombre, correo y contraseña.
   Esto crea el usuario en Supabase y su fila en `profiles` con rol `cliente`.
3. En Supabase, abre **SQL Editor → New query** y ejecuta (cambia el correo):

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'tu-correo@ejemplo.com';
   ```

4. Cierra sesión y vuelve a iniciar sesión (o recarga). Ahora `/admin` te dará
   acceso al panel de administración.

---

## 6. Cómo funciona la protección de rutas

| Ruta         | Acceso                                                        |
|--------------|--------------------------------------------------------------|
| `/dashboard` | Solo usuarios autenticados. Sin sesión → redirige a `/login`. |
| `/admin`     | Solo usuarios con `role = 'admin'`. Sin sesión → `/login`; con sesión sin rol admin → `/dashboard`. |

La sesión se guarda en `localStorage` mediante Supabase y **persiste al recargar**
el navegador. El carrito sigue persistiendo igual que en la Fase 0.

---

## 7. Resumen de archivos creados / modificados

**Nuevos**
- `src/app/lib/supabase.ts` — cliente único de Supabase.
- `src/app/components/ProtectedRoute.tsx` — guardias `ProtectedRoute` y `AdminRoute`.
- `.env.example` — plantilla de variables de entorno.
- `supabase_setup.sql` — SQL de la tabla `profiles`, rol, RLS y trigger.
- `FASE1_README.md` — este documento.

**Modificados**
- `package.json` — añade `@supabase/supabase-js`.
- `src/app/Root.tsx` — sesión real (Supabase) en lugar de simulada; carrito intacto.
- `src/app/routes.tsx` — antes `routes.ts`; aplica guardias a `/dashboard` y `/admin`.
- `src/app/components/LoginPage.tsx` — login, registro y recuperación reales.
- `src/app/components/DashboardPage.tsx` — logout real.
- `src/app/components/AdminPage.tsx` — usuario real y logout real.

**Eliminado**
- `src/app/routes.ts` (reemplazado por `routes.tsx`).
