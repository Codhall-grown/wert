# PoloCraft — Fase 5A: Pagos Perú (Culqi)

El checkout procesa **pagos reales** con **Culqi**: **Visa**, **Mastercard** y **Yape**
(vía Culqi). **Transferencia bancaria** y **contra entrega** se mantienen como métodos
alternativos (pedido registrado como *pago pendiente*). La **llave secreta nunca está en
el frontend**: la tokenización se hace con Culqi.js (llave pública) y el **cobro real** lo
ejecuta una **Supabase Edge Function** con la llave secreta.

No se implementa SUNAT, facturación electrónica, OSE, WhatsApp, correos ni tracking.

---

## 1. Arquitectura del pago

1. El cliente confirma el pedido → se crea en `orders` con `payment_status = 'pendiente'`.
2. Para **tarjeta/Yape**: el frontend abre **Culqi.js v4** (llave pública) y obtiene un
   **token**.
3. El token se envía a la Edge Function **`culqi-charge`**, que con la **llave secreta**
   crea el cargo en Culqi, **valida el monto** contra el pedido y:
   - Si **aprueba**: `orders.payment_status='pagado'`, `orders.status='recibido'`,
     guarda `transaction_id` y `payment_reference`, e inserta una fila en
     `payment_transactions` (`pagado`).
   - Si **falla**: el pedido queda `pendiente` y se registra la transacción como
     `rechazado` (con el mensaje de error).
4. **Transferencia / contra entrega**: el pedido queda `pendiente` (sin pasar por Culqi).

---

## 2. Requisitos previos

- Fases 1–4 ya ejecutadas en Supabase, en orden:
  `supabase_setup.sql`, `supabase_fase2.sql`, `supabase_fase3.sql`, `supabase_fase4.sql`.
- Cuenta de Culqi (modo prueba) con sus llaves `pk_test_...` y `sk_test_...`.
- Supabase CLI instalado para desplegar la Edge Function.

---

## 3. SQL de la Fase 5A

Supabase → **SQL Editor** → pega **todo** `supabase_fase5a.sql` → **Run**. Es idempotente
y añade a `orders` las columnas de pago (`payment_status`, `transaction_id`,
`payment_reference`, `paid_at`) y crea **`payment_transactions`** (historial de
transacciones) con su RLS (cliente ve las suyas; admin todas).

---

## 4. Variables de entorno

**Frontend** (`.env`):
```
VITE_CULQI_PUBLIC_KEY=pk_test_xxxxxxxx
```
La **llave secreta nunca** va en el frontend.

**Edge Function** (secretos del servidor):
```
supabase secrets set CULQI_SECRET_KEY=sk_test_xxxxxxxx
```
`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` los inyecta Supabase automáticamente.

---

## 5. Desplegar la Edge Function

La función está en `supabase/functions/culqi-charge/index.ts`.

```bash
# desde la raíz del proyecto, con el CLI de Supabase autenticado
supabase functions deploy culqi-charge
supabase secrets set CULQI_SECRET_KEY=sk_test_xxxxxxxx
```

La app la invoca en `${VITE_SUPABASE_URL}/functions/v1/culqi-charge`.

---

## 6. Instalar y correr

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

---

## 7. Cómo probar (paso a paso)

1. Configura `VITE_CULQI_PUBLIC_KEY` en `.env`, despliega la función y setea
   `CULQI_SECRET_KEY`.
2. Inicia sesión, agrega productos al carrito y ve a **Checkout**.
3. Completa envío → elige método:
   - **Visa / Mastercard**: elige *Tarjeta*, confirma → se abre el modal de Culqi.
     Usa una **tarjeta de prueba de Culqi** (p. ej. Visa `4111 1111 1111 1111`,
     cualquier fecha futura, CVV `123`). Al aprobar, verás **Pagado** y el N° de pedido.
   - **Yape**: elige *Yape*, confirma → flujo Yape de Culqi en modo prueba.
   - **Transferencia / Contra entrega**: confirma → pedido **pendiente** de pago.
4. Verifica:
   - **Dashboard cliente** (`/dashboard → Mis pedidos`): el pedido muestra su estado y el
     **badge de pago** (Pagado / Pago pendiente / Rechazado).
   - **Admin** (`/admin → Pedidos`): el pedido aparece con su estado de pago, referencia de
     Culqi y el historial; el admin puede cambiar el estado del pedido.
   - En Supabase: `select payment_status, transaction_id from orders;` y
     `select method, status, culqi_charge_id from payment_transactions;`.

> Montos: Culqi exige un mínimo de **S/ 3.00**. La función valida el monto contra el total
> del pedido antes de cobrar.

---

## 8. Archivos de la Fase 5A

**Nuevos**
- `supabase_fase5a.sql` — columnas de pago en `orders` + `payment_transactions` + RLS.
- `supabase/functions/culqi-charge/index.ts` — Edge Function de cobro (llave secreta).
- `src/app/lib/payments.ts` — Culqi.js v4 (tokenización) + llamada al backend.
- `FASE5A_README.md` — este documento.

**Modificados**
- `src/app/lib/orders.ts` — tipos/estado de pago, campos en `OrderRow`, `getOrder()`.
- `src/app/components/CheckoutPage.tsx` — crea el pedido, procesa el pago con Culqi
  (tarjeta/Yape), mantiene transferencia/contra entrega y muestra el estado del pago.
- `src/app/components/DashboardPage.tsx` — badge de estado de pago en los pedidos.
- `src/app/components/AdminPage.tsx` — estado de pago y referencia de Culqi en pedidos.
- `.env.example` — `VITE_CULQI_PUBLIC_KEY` y notas de los secretos del backend.

---

## 9. Notas

- **Seguridad**: ninguna llave secreta vive en el frontend; el cobro ocurre en la Edge
  Function. El monto se valida en el servidor contra el total real del pedido.
- **Sin configurar Culqi**: si falta `VITE_CULQI_PUBLIC_KEY`, el checkout sigue creando el
  pedido como *pendiente* sin romperse (Fases 0–4 intactas).
- **No se procesan**: SUNAT, facturación, OSE, WhatsApp, correos ni tracking (fase posterior).
