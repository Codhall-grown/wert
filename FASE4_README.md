# PoloCraft — Fase 4: Pedidos reales

El checkout deja de ser visual: al confirmar, se crea un **pedido real en Supabase**
con sus productos (incluidos los diseños personalizados con `designId` y `previewUrl`),
datos de entrega, método de pago elegido, resumen económico y **estado inicial
"recibido"**. El cliente ve sus pedidos en su panel y el **admin** los gestiona y
**cambia el estado** (con historial). **No se procesan pagos** (Culqi/Mercado Pago/
Izipay/tarjeta no se integran): solo se guarda el método seleccionado.

Las Fases 0, 1, 2 y 3 siguen funcionando sin cambios.

---

## 1. Requisitos previos

- Node.js 18+.
- Ejecutar antes en Supabase → SQL Editor, en orden:
  1. `supabase_setup.sql` (Fase 1)
  2. `supabase_fase2.sql` (Fase 2)
  3. `supabase_fase3.sql` (Fase 3)
- `.env` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (`cp .env.example .env`).

---

## 2. Ejecutar el SQL de la Fase 4

1. Supabase → **SQL Editor** → **New query**.
2. Pega **todo** `supabase_fase4.sql` y pulsa **Run**.

Es **idempotente** y crea:

- **`orders`** — cabecera del pedido: datos de entrega (nombre, teléfono, distrito,
  dirección, referencia, notas), `payment_method` (yape/plin/transfer/cod/card),
  resumen económico (subtotal, `volume_discount`, `coupon_discount`, `delivery_cost`,
  `cod_surcharge`, `total`), y `status` con estado inicial **recibido**.
  El **número legible `PC-#####`** se asigna solo (secuencia + trigger).
- **`order_items`** — un registro por ítem del carrito, con `design_id`, `preview_url`,
  `custom_design`, `product_id`/`variant_id` y el detalle (modelo, color, talla, precios).
- **`order_status_history`** — historial de estados; se llena por **triggers**.
- **`customer_addresses`** — libreta de direcciones del cliente.
- **RLS**: el **cliente** ve/crea sus pedidos; el **admin** (`profiles.role='admin'`)
  ve todos y **cambia el estado**. Helper `public.is_admin()` (SECURITY DEFINER).
- **Triggers**: numeración del pedido, `updated_at`, historial inicial ("Pedido recibido")
  e historial automático en cada cambio de estado.

> Para tener un admin: `update public.profiles set role='admin' where email='tu@correo';`

Estados del pedido: **recibido → en_produccion → listo → en_reparto → entregado**
(y **cancelado**).

---

## 3. Instalar y correr

```bash
npm install      # dependencias
npm run dev      # desarrollo (http://localhost:5173)
npm run build    # producción (genera dist/)
```

---

## 4. Cómo probar

### Crear un pedido (cliente)
1. Inicia sesión (Fase 1) y agrega productos/diseños al carrito.
2. Ve a `/cart` → **Continuar al pago** → completa **envío** (incluye *notas*) → elige
   **método de pago** → **Confirmar pedido**.
3. Si no hay sesión, el checkout **redirige a login** antes de confirmar.
4. Al confirmar: se crea el pedido, el **carrito se vacía** y se muestra el
   **número real** (p. ej. `PC-01001`).

### Ver pedidos (cliente)
- `/dashboard` → **Mis pedidos**: lista real con estado, total y *Ver detalle*
  (productos, línea de tiempo de estado y dirección).

### Ver y gestionar (admin)
- `/admin` → **Pedidos**: tabla con todos los pedidos reales, filtros por estado.
- Abre un pedido (**Ver**): verás productos, datos del cliente, pago, **línea de tiempo**
  e **historial de estados**.
- **Cambiar estado**: usa el selector *Cambiar estado*; el cambio se guarda y se
  registra automáticamente en el historial.

---

## 5. Archivos de la Fase 4

**Nuevos**
- `supabase_fase4.sql` — orders, order_items, order_status_history, customer_addresses,
  RLS cliente/admin, numeración y triggers (idempotente).
- `src/app/lib/orders.ts` — capa de datos: crear pedido, listar (cliente/admin),
  cambiar estado, historial.
- `FASE4_README.md` — este documento.

**Modificados**
- `src/app/components/CheckoutPage.tsx` — crea el pedido real, valida sesión, guarda
  entrega/pago/totales, vacía el carrito y muestra el número de pedido. Campo *notas*.
- `src/app/components/DashboardPage.tsx` — **Mis pedidos** con datos reales y estados.
- `src/app/components/AdminPage.tsx` — sección **Pedidos** con datos reales, cambio de
  estado e historial.

---

## 6. Notas técnicas

- **Sin pagos reales**: solo se guarda `payment_method`. No hay Culqi/Mercado Pago/
  Izipay ni procesamiento de tarjeta; tampoco WhatsApp automático.
- **Diseños en el pedido**: cada `order_item` conserva `design_id` y `preview_url`,
  por lo que el preview del diseño viaja del carrito al pedido (y al admin).
- **Historial sin código extra**: lo generan triggers `SECURITY DEFINER`, evitando
  problemas de RLS al registrar los cambios.
- No se rediseñó la interfaz: se reutilizaron las pantallas y estilos existentes.
