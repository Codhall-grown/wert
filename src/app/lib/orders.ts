// ============================================================================
// PoloCraft — Fase 4: capa de acceso a pedidos
// ----------------------------------------------------------------------------
// Crea pedidos reales en Supabase a partir del carrito, los lista para el
// cliente y para el admin, permite cambiar el estado (admin) y leer el
// historial de estados. NO procesa pagos: solo guarda el método elegido.
// ============================================================================
import { supabase, isSupabaseConfigured } from './supabase';
import type { CartItem } from '../Root';

export type OrderStatus =
  | 'recibido'
  | 'en_produccion'
  | 'listo'
  | 'en_reparto'
  | 'entregado'
  | 'cancelado';

export type PaymentMethod = 'yape' | 'plin' | 'transfer' | 'cod' | 'card';

export type PaymentStatus = 'pendiente' | 'pagado' | 'rechazado' | 'reembolsado';

export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; color: string; bg: string }> = {
  pendiente:   { label: 'Pago pendiente', color: '#B45309', bg: '#FEF3C7' },
  pagado:      { label: 'Pagado',         color: '#16A34A', bg: '#DCFCE7' },
  rechazado:   { label: 'Pago rechazado', color: '#DC2626', bg: '#FEE2E2' },
  reembolsado: { label: 'Reembolsado',    color: '#6B7280', bg: '#F3F4F6' },
};

export function paymentMeta(status: string) {
  return PAYMENT_STATUS_META[(status as PaymentStatus)] ?? PAYMENT_STATUS_META.pendiente;
}

// Orden y metadatos de los estados (para la UI y para avanzar el pedido).
export const ORDER_STATUSES: { key: OrderStatus; label: string; color: string; bg: string }[] = [
  { key: 'recibido',      label: 'Recibido',      color: '#6B7280', bg: '#F3F4F6' },
  { key: 'en_produccion', label: 'En producción', color: '#CA8A04', bg: '#FEF9C3' },
  { key: 'listo',         label: 'Listo',         color: '#0891B2', bg: '#CFFAFE' },
  { key: 'en_reparto',    label: 'En reparto',    color: '#2563EB', bg: '#DBEAFE' },
  { key: 'entregado',     label: 'Entregado',     color: '#16A34A', bg: '#DCFCE7' },
  { key: 'cancelado',     label: 'Cancelado',     color: '#DC2626', bg: '#FEE2E2' },
];

export function statusMeta(status: string) {
  return ORDER_STATUSES.find((s) => s.key === status) ?? ORDER_STATUSES[0];
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  design_id: string | null;
  product_id: string | null;
  variant_id: string | null;
  model_name: string;
  type: string | null;
  material: string | null;
  color: string | null;
  color_hex: string | null;
  size: string | null;
  qty: number;
  unit_price: number;
  line_total: number;
  custom_text: string | null;
  preview_url: string | null;
  custom_design: boolean;
}

export interface OrderRow {
  id: string;
  order_number: string;
  user_id: string;
  status: OrderStatus;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  district: string | null;
  address: string | null;
  reference: string | null;
  notes: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  transaction_id: string | null;
  payment_reference: string | null;
  paid_at: string | null;
  subtotal: number;
  volume_discount: number;
  coupon_code: string | null;
  coupon_discount: number;
  delivery_cost: number;
  cod_surcharge: number;
  total: number;
  created_at: string;
  updated_at: string;
  order_items?: OrderItemRow[];
}

export interface OrderStatusHistoryRow {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  changed_by: string | null;
  created_at: string;
}

export interface CreateOrderInput {
  userId: string;
  delivery: {
    name: string;
    email?: string;
    phone?: string;
    district?: string;
    address?: string;
    reference?: string;
    notes?: string;
  };
  paymentMethod: PaymentMethod;
  totals: {
    subtotal: number;
    volumeDiscount: number;
    couponCode?: string | null;
    couponDiscount?: number;
    deliveryCost: number;
    codSurcharge?: number;
    total: number;
  };
  items: CartItem[];
  // Mapeo opcional para el cliente del carrito a las variantes/silueta
  silhouetteOf?: (item: CartItem) => string | null;
}

function ensureConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase no está configurado. Copia .env.example a .env y añade tus credenciales.');
  }
}

// ── Crear pedido ─────────────────────────────────────────────────────────────
export async function createOrder(input: CreateOrderInput): Promise<OrderRow> {
  ensureConfigured();
  const { userId, delivery, paymentMethod, totals, items } = input;

  // 1) Cabecera del pedido (el número PC-##### lo asigna un trigger).
  const { data: orderData, error: orderErr } = await supabase
    .from('orders')
    .insert({
      user_id: userId,
      customer_name: delivery.name,
      customer_email: delivery.email ?? null,
      customer_phone: delivery.phone ?? null,
      district: delivery.district ?? null,
      address: delivery.address ?? null,
      reference: delivery.reference ?? null,
      notes: delivery.notes ?? null,
      payment_method: paymentMethod,
      subtotal: totals.subtotal,
      volume_discount: totals.volumeDiscount,
      coupon_code: totals.couponCode ?? null,
      coupon_discount: totals.couponDiscount ?? 0,
      delivery_cost: totals.deliveryCost,
      cod_surcharge: totals.codSurcharge ?? 0,
      total: totals.total,
      status: 'recibido',
    })
    .select('*')
    .single();

  if (orderErr) throw new Error(`No se pudo crear el pedido: ${orderErr.message}`);
  const order = orderData as OrderRow;

  // 2) Items del pedido (conserva designId y previewUrl).
  const itemsPayload = items.map((it) => ({
    order_id: order.id,
    design_id: it.designId ?? null,
    model_name: it.modelName,
    type: it.type,
    material: it.material,
    color: it.color,
    color_hex: it.colorHex,
    size: it.size,
    qty: it.qty,
    unit_price: it.price,
    line_total: it.price * it.qty,
    custom_text: it.customText ?? null,
    preview_url: it.previewUrl ?? null,
    custom_design: Boolean(it.customDesign),
  }));

  const { error: itemsErr } = await supabase.from('order_items').insert(itemsPayload);
  if (itemsErr) {
    // Limpieza: si fallan los items, elimina el pedido para no dejarlo huérfano.
    await supabase.from('orders').delete().eq('id', order.id);
    throw new Error(`No se pudieron guardar los productos del pedido: ${itemsErr.message}`);
  }

  // 3) Dirección de entrega (libreta) — best-effort, no bloquea el pedido.
  try {
    if (delivery.address) {
      await supabase.from('customer_addresses').insert({
        user_id: userId,
        label: 'Entrega',
        name: delivery.name,
        phone: delivery.phone ?? null,
        district: delivery.district ?? null,
        address: delivery.address,
        reference: delivery.reference ?? null,
      });
    }
  } catch {
    /* la libreta de direcciones es accesoria */
  }

  return order;
}

// ── Cliente: mis pedidos ─────────────────────────────────────────────────────
export async function getMyOrders(): Promise<OrderRow[]> {
  ensureConfigured();
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`No se pudieron cargar tus pedidos: ${error.message}`);
  return (data ?? []) as OrderRow[];
}

// ── Un pedido por id (con items) ─────────────────────────────────────────────
export async function getOrder(id: string): Promise<OrderRow | null> {
  ensureConfigured();
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar el pedido: ${error.message}`);
  return (data as OrderRow) ?? null;
}

// ── Admin: todos los pedidos ─────────────────────────────────────────────────
export async function getAllOrders(): Promise<OrderRow[]> {
  ensureConfigured();
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`No se pudieron cargar los pedidos: ${error.message}`);
  return (data ?? []) as OrderRow[];
}

// ── Admin: cambiar estado ────────────────────────────────────────────────────
export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  ensureConfigured();
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
  if (error) throw new Error(`No se pudo actualizar el estado: ${error.message}`);
}

// ── Historial de estados de un pedido ────────────────────────────────────────
export async function getOrderHistory(orderId: string): Promise<OrderStatusHistoryRow[]> {
  ensureConfigured();
  const { data, error } = await supabase
    .from('order_status_history')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(`No se pudo cargar el historial: ${error.message}`);
  return (data ?? []) as OrderStatusHistoryRow[];
}
