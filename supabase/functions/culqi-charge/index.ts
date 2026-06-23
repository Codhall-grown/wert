// ============================================================================
// PoloCraft — Fase 5A · Supabase Edge Function: culqi-charge
// ----------------------------------------------------------------------------
// Procesa el cobro REAL con Culqi usando la LLAVE SECRETA (nunca en el frontend).
// El frontend tokeniza la tarjeta / Yape con Culqi.js (llave pública) y envía
// aquí el token; esta función crea el cargo, valida el monto contra el pedido,
// actualiza el pedido y registra la transacción en payment_transactions.
//
// Variables de entorno (configurar con `supabase secrets set`):
//   CULQI_SECRET_KEY            (sk_test_xxx / sk_live_xxx)
//   SUPABASE_URL               (lo inyecta Supabase automáticamente)
//   SUPABASE_SERVICE_ROLE_KEY  (lo inyecta Supabase automáticamente)
//
// Deploy:
//   supabase functions deploy culqi-charge
//   supabase secrets set CULQI_SECRET_KEY=sk_test_xxxxx
// ============================================================================

const CULQI_API = 'https://api.culqi.com/v2/charges';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface ChargeBody {
  token: string;      // token de Culqi (tkn_...) generado en el frontend
  orderId: string;    // id del pedido en public.orders
  email: string;      // correo del cliente
  method?: 'card' | 'yape';
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

// Cliente REST mínimo de Supabase con service_role (omite RLS).
function db(path: string, init: RequestInit = {}) {
  const url = `${Deno.env.get('SUPABASE_URL')}/rest/v1/${path}`;
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  return fetch(url, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(init.headers ?? {}),
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);

  const secret = Deno.env.get('CULQI_SECRET_KEY');
  if (!secret) return json({ error: 'CULQI_SECRET_KEY no está configurada en el servidor.' }, 500);

  let body: ChargeBody;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Cuerpo inválido.' }, 400);
  }

  const { token, orderId, email, method = 'card' } = body;
  if (!token || !orderId || !email) {
    return json({ error: 'Faltan datos: token, orderId y email son obligatorios.' }, 400);
  }

  // 1) Cargar el pedido y validar el monto.
  const orderRes = await db(`orders?id=eq.${orderId}&select=id,user_id,total,payment_status`);
  if (!orderRes.ok) return json({ error: 'No se pudo leer el pedido.' }, 500);
  const orders = await orderRes.json();
  const order = Array.isArray(orders) ? orders[0] : null;
  if (!order) return json({ error: 'Pedido no encontrado.' }, 404);
  if (order.payment_status === 'pagado') {
    return json({ status: 'pagado', alreadyPaid: true });
  }

  // Culqi opera en céntimos (entero). Mínimo Culqi: 300 (S/ 3.00).
  const amountCents = Math.round(Number(order.total) * 100);
  if (!Number.isFinite(amountCents) || amountCents < 300) {
    return json({ error: 'Monto inválido para procesar el pago (mínimo S/ 3.00).' }, 400);
  }

  // 2) Crear el cargo en Culqi.
  let charge: any = null;
  let chargeOk = false;
  let errorMessage: string | null = null;
  try {
    const culqiRes = await fetch(CULQI_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountCents,
        currency_code: 'PEN',
        email,
        source_id: token,
        metadata: { order_id: orderId, method },
      }),
    });
    charge = await culqiRes.json();
    // Culqi responde object:'charge' cuando el cobro fue creado correctamente.
    chargeOk = culqiRes.ok && charge?.object === 'charge';
    if (!chargeOk) {
      errorMessage = charge?.user_message || charge?.merchant_message || 'El pago fue rechazado.';
    }
  } catch (e) {
    errorMessage = e instanceof Error ? e.message : 'Error de comunicación con Culqi.';
  }

  const chargeId: string | null = charge?.id ?? null;
  const reference: string | null =
    charge?.reference_code ?? charge?.id ?? null;

  // 3) Registrar la transacción (historial).
  await db('payment_transactions', {
    method: 'POST',
    body: JSON.stringify({
      order_id: orderId,
      user_id: order.user_id,
      provider: 'culqi',
      method,
      status: chargeOk ? 'pagado' : 'rechazado',
      amount: Number(order.total),
      currency: 'PEN',
      culqi_charge_id: chargeId,
      reference,
      error_message: errorMessage,
      raw: charge ?? null,
    }),
  }).catch(() => {});

  // 4) Actualizar el pedido según el resultado.
  if (chargeOk) {
    await db(`orders?id=eq.${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        payment_status: 'pagado',
        status: 'recibido',
        transaction_id: chargeId,
        payment_reference: reference,
        paid_at: new Date().toISOString(),
      }),
    }).catch(() => {});

    return json({ status: 'pagado', transactionId: chargeId, reference });
  }

  // Pago fallido: el pedido queda registrado con payment_status = pendiente.
  return json({ status: 'rechazado', error: errorMessage ?? 'Pago rechazado.' }, 402);
});
