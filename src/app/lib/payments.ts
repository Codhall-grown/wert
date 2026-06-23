// ============================================================================
// PoloCraft — Fase 5A: integración de pagos (Culqi) en el frontend
// ----------------------------------------------------------------------------
// El frontend SOLO usa la LLAVE PÚBLICA de Culqi para tokenizar (tarjeta/Yape)
// con Culqi.js v4. El cobro real se hace en la Edge Function `culqi-charge`,
// que usa la llave secreta. Aquí no hay ninguna llave secreta.
//
// Variables de entorno (frontend):
//   VITE_CULQI_PUBLIC_KEY   (pk_test_xxx / pk_live_xxx)
//   VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY  (ya existentes)
// ============================================================================
import { supabase } from './supabase';

const CULQI_JS = 'https://checkout.culqi.com/js/v4';
const PUBLIC_KEY = import.meta.env.VITE_CULQI_PUBLIC_KEY as string | undefined;

export function isCulqiConfigured(): boolean {
  return Boolean(PUBLIC_KEY);
}

export function culqiAmountCents(total: number): number {
  return Math.round(total * 100);
}

// Carga Culqi.js v4 una sola vez.
let culqiLoading: Promise<void> | null = null;
function loadCulqi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Sin navegador.'));
  if ((window as any).Culqi) return Promise.resolve();
  if (culqiLoading) return culqiLoading;
  culqiLoading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CULQI_JS;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('No se pudo cargar Culqi.'));
    document.head.appendChild(script);
  });
  return culqiLoading;
}

export interface CulqiCheckoutInput {
  amountCents: number;
  title: string;
  description: string;
  email: string;
  method: 'card' | 'yape';
}

// Abre el checkout de Culqi y resuelve con el token (tkn_...) generado.
// Rechaza con Error('cancelado') si el usuario cierra sin pagar.
export async function openCulqiCheckout(input: CulqiCheckoutInput): Promise<string> {
  if (!PUBLIC_KEY) throw new Error('Culqi no está configurado (falta VITE_CULQI_PUBLIC_KEY).');
  await loadCulqi();
  const Culqi = (window as any).Culqi;
  if (!Culqi) throw new Error('Culqi no está disponible.');

  return new Promise<string>((resolve, reject) => {
    try {
      Culqi.publicKey = PUBLIC_KEY;
      Culqi.settings({
        title: input.title,
        currency: 'PEN',
        description: input.description,
        amount: input.amountCents,
      });
      Culqi.options({
        lang: 'es',
        installments: false,
        paymentMethods: {
          tarjeta: input.method === 'card',
          yape: input.method === 'yape',
          bancaMovil: false,
          agente: false,
          billetera: false,
          cuotealo: false,
        },
        style: { buttonBackground: '#2563EB', logo: undefined },
      });

      // Culqi v4 invoca la función global `culqi` al terminar.
      (window as any).culqi = function () {
        try {
          if (Culqi.token && Culqi.token.id) {
            const id = Culqi.token.id as string;
            (window as any).culqi = undefined;
            resolve(id);
          } else if (Culqi.error) {
            const msg = Culqi.error.user_message || 'No se pudo procesar la tarjeta.';
            reject(new Error(msg));
          } else {
            // Cerrado sin token.
            reject(new Error('cancelado'));
          }
        } catch (e) {
          reject(e instanceof Error ? e : new Error('Error en Culqi.'));
        }
      };

      Culqi.open();
    } catch (e) {
      reject(e instanceof Error ? e : new Error('No se pudo abrir Culqi.'));
    }
  });
}

export interface ChargeResult {
  status: 'pagado' | 'rechazado' | 'pendiente';
  transactionId?: string | null;
  reference?: string | null;
  error?: string;
  alreadyPaid?: boolean;
}

// Envía el token al backend (Edge Function) que crea el cargo real.
export async function chargeOrder(params: {
  token: string;
  orderId: string;
  email: string;
  method: 'card' | 'yape';
}): Promise<ChargeResult> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!baseUrl || !anon) throw new Error('Supabase no está configurado.');

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token ?? anon;

  const res = await fetch(`${baseUrl}/functions/v1/culqi-charge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anon,
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(params),
  });

  let data: any = null;
  try { data = await res.json(); } catch { /* sin cuerpo */ }

  if (!res.ok) {
    return {
      status: 'rechazado',
      error: data?.error || `El pago no pudo procesarse (HTTP ${res.status}).`,
    };
  }
  return {
    status: (data?.status as ChargeResult['status']) ?? 'pendiente',
    transactionId: data?.transactionId ?? null,
    reference: data?.reference ?? null,
    alreadyPaid: data?.alreadyPaid ?? false,
  };
}
