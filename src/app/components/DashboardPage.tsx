import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Package, Heart, MapPin, User, LogOut, ChevronRight, Clock, CheckCircle2, Truck, AlertCircle, Plus, BarChart3, ShoppingBag, Star, Pencil, Trash2, Loader2, RefreshCw } from 'lucide-react';
import { PoloMockup, MaterialType, Silhouette } from './PoloMockup';
import { useApp } from '../Root';
import { getMyDesigns, deleteDesign, designToCartItem, type DesignRow } from '../lib/designs';
import { getMyOrders, paymentMeta, type OrderRow } from '../lib/orders';

// Mapea el estado real del pedido a las claves del timeline del dashboard.
const STATUS_REAL_TO_DASH: Record<string, string> = {
  recibido: 'received',
  en_produccion: 'production',
  listo: 'ready',
  en_reparto: 'shipped',
  entregado: 'delivered',
  cancelado: 'cancelled',
};

const ADDRESSES = [
  { id: 'a1', label: 'Casa',    address: 'Jr. Próspero 345, Iquitos (Centro)',  district: 'Iquitos',         default: true },
  { id: 'a2', label: 'Oficina', address: 'Av. La Marina 220, Punchana',        district: 'Punchana',        default: false },
];

const STATUS_CONFIG = {
  received:   { label: 'Recibido',     color: '#6B7280', bg: '#F3F4F6', step: 0 },
  production: { label: 'En producción',color: '#CA8A04', bg: '#FEF9C3', step: 1 },
  ready:      { label: 'Listo',        color: '#0891B2', bg: '#CFFAFE', step: 2 },
  shipped:    { label: 'En reparto',   color: '#2563EB', bg: '#DBEAFE', step: 3 },
  delivered:  { label: 'Entregado',    color: '#16A34A', bg: '#DCFCE7', step: 4 },
  cancelled:  { label: 'Cancelado',    color: '#DC2626', bg: '#FEE2E2', step: -1 },
};

const TIMELINE_STEPS = [
  { key: 'received',   label: 'Recibido',     icon: Package },
  { key: 'production', label: 'En producción',icon: Clock },
  { key: 'ready',      label: 'Listo',        icon: CheckCircle2 },
  { key: 'shipped',    label: 'En reparto',   icon: Truck },
  { key: 'delivered',  label: 'Entregado',    icon: CheckCircle2 },
];

function OrderTimeline({ status }: { status: string }) {
  const current = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]?.step ?? 0;
  return (
    <div className="mt-4 px-1">
      <div className="relative flex items-center justify-between">
        {/* Track line */}
        <div className="absolute left-4 right-4 h-0.5" style={{ backgroundColor: 'var(--border)', top: '16px' }} />
        <div
          className="absolute left-4 h-0.5 transition-all duration-500"
          style={{
            backgroundColor: status === 'delivered' ? '#16A34A' : '#2563EB',
            top: '16px',
            width: current <= 0 ? '0%' : `${(current / 4) * (100 - 0)}%`,
          }}
        />

        {TIMELINE_STEPS.map((step, i) => {
          const done    = i <= current;
          const active  = i === current;
          const StIcon  = step.icon;
          return (
            <div key={step.key} className="relative flex flex-col items-center gap-1.5 z-10">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: done ? (status === 'delivered' ? '#16A34A' : '#2563EB') : 'var(--card)',
                  border: `2px solid ${done ? (status === 'delivered' ? '#16A34A' : '#2563EB') : 'var(--border)'}`,
                  transition: 'all 0.3s',
                }}
              >
                <StIcon size={13} color={done ? '#FFFFFF' : 'var(--muted-foreground)'} />
              </div>
              <span style={{
                fontSize: '0.6rem', fontWeight: active ? 700 : 500,
                color: active ? 'var(--foreground)' : 'var(--muted-foreground)',
                whiteSpace: 'nowrap',
              }}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type Section = 'orders' | 'designs' | 'addresses' | 'profile';

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function DashboardPage() {
  const { user, signOut, addToCart } = useApp();
  const nav = useNavigate();
  const [section, setSection]   = useState<Section>('orders');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  // ── Diseños reales desde Supabase (Fase 3) ──
  const [designs, setDesigns]             = useState<DesignRow[]>([]);
  const [designsLoading, setDesignsLoading] = useState(true);
  const [designsError, setDesignsError]   = useState<string | null>(null);

  const loadDesigns = async () => {
    setDesignsLoading(true);
    setDesignsError(null);
    try {
      const rows = await getMyDesigns();
      setDesigns(rows);
    } catch (err) {
      setDesignsError(err instanceof Error ? err.message : 'No se pudieron cargar tus diseños.');
      setDesigns([]);
    } finally {
      setDesignsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadDesigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleDeleteDesign = async (id: string) => {
    try {
      await deleteDesign(id);
      setDesigns((d) => d.filter((x) => x.id !== id));
    } catch (err) {
      setDesignsError(err instanceof Error ? err.message : 'No se pudo eliminar el diseño.');
    }
  };

  const handleOrderDesign = (row: DesignRow) => {
    addToCart(designToCartItem(row));
    nav('/cart');
  };

  // ── Pedidos reales del cliente (Fase 4) ──
  const [orders, setOrders]               = useState<OrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError]     = useState<string | null>(null);

  const loadOrders = async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      setOrders(await getMyOrders());
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'No se pudieron cargar tus pedidos.');
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ backgroundColor: 'var(--muted)' }}>
          <User size={28} style={{ color: 'var(--muted-foreground)' }} />
        </div>
        <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.6rem', color: 'var(--foreground)', marginBottom: 8 }}>
          Inicia sesión
        </h2>
        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem', marginBottom: 20 }}>
          Accede a tu cuenta para ver tus pedidos y diseños guardados.
        </p>
        <Link to="/login" className="inline-flex px-6 py-3 rounded-xl no-underline"
          style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 700 }}>
          Iniciar sesión
        </Link>
      </div>
    );
  }

  const NAV = [
    { key: 'orders',    icon: Package,  label: 'Mis pedidos',       count: orders.length },
    { key: 'designs',   icon: Heart,    label: 'Diseños guardados', count: designs.length },
    { key: 'addresses', icon: MapPin,   label: 'Mis direcciones',   count: ADDRESSES.length },
    { key: 'profile',   icon: User,     label: 'Datos personales',  count: null },
  ] as const;

  // Quick stats
  const stats = [
    { label: 'Pedidos',   value: orders.length,  icon: ShoppingBag, color: '#2563EB', bg: '#DBEAFE' },
    { label: 'Diseños',   value: designs.length, icon: Heart,      color: '#7C3AED', bg: '#EDE9FE' },
    { label: 'Entregados',value: orders.filter(o => o.status === 'entregado').length, icon: CheckCircle2, color: '#16A34A', bg: '#DCFCE7' },
  ];

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-8">
          <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--muted-foreground)', marginBottom: 4 }}>MI CUENTA</p>
          <div className="flex items-center justify-between gap-4">
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.04em', color: 'var(--foreground)' }}>
              Hola, {user.name.split(' ')[0]} 👋
            </h1>
            {/* Quick stats */}
            <div className="hidden md:flex gap-3">
              {stats.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl"
                    style={{ backgroundColor: s.bg }}>
                    <Icon size={16} style={{ color: s.color }} />
                    <div>
                      <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1rem', color: s.color, lineHeight: 1 }}>{s.value}</div>
                      <div style={{ fontSize: '0.65rem', color: s.color, opacity: 0.7 }}>{s.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-7">

          {/* ── Sidebar ── */}
          <aside>
            <div className="rounded-2xl overflow-hidden sticky top-20"
              style={{ border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
              {/* User info */}
              <div className="p-5 flex items-center gap-3" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#2563EB', color: '#FFFFFF' }}>
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.1rem' }}>
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: 'var(--foreground)' }}>{user.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
                </div>
              </div>

              <div className="p-2">
                {NAV.map(({ key, icon: Icon, label, count }) => (
                  <button key={key}
                    onClick={() => setSection(key as Section)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors"
                    style={{
                      backgroundColor: section === key ? 'var(--muted)' : 'transparent',
                      color: section === key ? 'var(--foreground)' : 'var(--muted-foreground)',
                      border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    <Icon size={16} />
                    <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: section === key ? 600 : 500 }}>{label}</span>
                    {count !== null && (
                      <span className="px-2 py-0.5 rounded-full"
                        style={{ fontSize: '0.68rem', fontWeight: 700, backgroundColor: section === key ? '#2563EB' : 'var(--border)', color: section === key ? '#FFFFFF' : 'var(--muted-foreground)' }}>
                        {count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="p-2 pt-0" style={{ borderTop: '1px solid var(--border)', marginTop: 4 }}>
                <button onClick={async () => { await signOut(); nav('/'); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{ border: 'none', cursor: 'pointer', backgroundColor: 'transparent', color: '#DC2626', fontFamily: "'Inter', sans-serif" }}>
                  <LogOut size={16} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Cerrar sesión</span>
                </button>
              </div>
            </div>
          </aside>

          {/* ── Content ── */}
          <div>

            {/* ORDERS */}
            {section === 'orders' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.3rem', color: 'var(--foreground)' }}>
                    Mis pedidos
                  </h2>
                  <button onClick={loadOrders}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl"
                    style={{ border: '1.5px solid var(--border)', backgroundColor: 'var(--card)', fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer', color: 'var(--foreground)' }}>
                    <RefreshCw size={13} /> Actualizar
                  </button>
                </div>

                {ordersLoading && (
                  <div className="flex flex-col items-center justify-center gap-3 py-16">
                    <Loader2 size={26} className="animate-spin" style={{ color: '#2563EB' }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>Cargando tus pedidos…</span>
                  </div>
                )}

                {!ordersLoading && ordersError && (
                  <div className="rounded-2xl p-6 flex flex-col items-center gap-3 text-center"
                    style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}>
                    <AlertCircle size={24} style={{ color: '#DC2626' }} />
                    <p style={{ fontSize: '0.85rem', color: '#991B1B', maxWidth: 360 }}>{ordersError}</p>
                    <button onClick={loadOrders}
                      style={{ padding: '8px 16px', borderRadius: 10, backgroundColor: '#DC2626', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}>
                      Reintentar
                    </button>
                  </div>
                )}

                {!ordersLoading && !ordersError && orders.length === 0 && (
                  <div className="rounded-2xl p-10 flex flex-col items-center gap-3 text-center"
                    style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
                    <Package size={28} style={{ color: 'var(--muted-foreground)' }} />
                    <p style={{ fontSize: '0.9rem', color: 'var(--foreground)', fontWeight: 600 }}>Aún no tienes pedidos</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>Cuando completes una compra, aquí verás su estado en tiempo real.</p>
                    <Link to="/configurator" className="mt-1 px-5 py-2.5 rounded-xl no-underline"
                      style={{ backgroundColor: '#2563EB', color: '#fff', fontWeight: 700, fontSize: '0.82rem' }}>
                      Diseñar mi polo
                    </Link>
                  </div>
                )}

                {!ordersLoading && !ordersError && orders.length > 0 && (
                  <div className="flex flex-col gap-4">
                    {orders.map((order) => {
                      const dashKey = STATUS_REAL_TO_DASH[order.status] ?? 'received';
                      const st = STATUS_CONFIG[dashKey as keyof typeof STATUS_CONFIG];
                      const isExpanded = expandedOrder === order.id;
                      const items = order.order_items ?? [];
                      const totalUnits = items.reduce((s, it) => s + (it.qty || 0), 0);
                      const first = items[0];
                      const previewUrl = items.find((it) => it.preview_url)?.preview_url || null;
                      return (
                        <div key={order.id} className="rounded-3xl overflow-hidden"
                          style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
                          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center p-5">
                            {/* Polo mini / preview */}
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden" style={{ backgroundColor: '#F3F4F8' }}>
                              {previewUrl ? (
                                <img src={previewUrl} alt={order.order_number} style={{ width: 56, height: 'auto', objectFit: 'contain' }} />
                              ) : (
                                <PoloMockup
                                  color={first?.color_hex || '#1E40AF'}
                                  material={(first?.material as MaterialType) || 'cotton'}
                                  view="front"
                                  className="w-12 h-auto"
                                />
                              )}
                            </div>

                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1rem', color: 'var(--foreground)' }}>
                                  {order.order_number}
                                </span>
                                <span className="flex items-center gap-1 px-2.5 py-1 rounded-full"
                                  style={{ backgroundColor: st.bg, color: st.color, fontSize: '0.68rem', fontWeight: 700 }}>
                                  {st.label}
                                </span>
                                <span className="px-2.5 py-1 rounded-full"
                                  style={{ backgroundColor: paymentMeta(order.payment_status).bg, color: paymentMeta(order.payment_status).color, fontSize: '0.68rem', fontWeight: 700 }}>
                                  {paymentMeta(order.payment_status).label}
                                </span>
                              </div>
                              <p style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
                                {formatDate(order.created_at)} · {totalUnits} polo{totalUnits !== 1 ? 's' : ''}
                              </p>
                            </div>

                            <div className="flex items-center gap-4 flex-shrink-0">
                              <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.05rem', color: 'var(--foreground)' }}>
                                S/ {Number(order.total).toFixed(0)}
                              </span>
                              <button
                                onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                                style={{
                                  padding: '7px 14px', borderRadius: 10,
                                  border: '1.5px solid var(--border)',
                                  backgroundColor: isExpanded ? 'var(--foreground)' : 'transparent',
                                  fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                                  color: isExpanded ? 'var(--primary-foreground)' : 'var(--foreground)',
                                }}
                              >
                                {isExpanded ? 'Cerrar' : 'Ver detalle'}
                              </button>
                            </div>
                          </div>

                          {/* ── Detalle + Timeline ── */}
                          {isExpanded && (
                            <div className="px-5 pb-5 pt-1" style={{ borderTop: '1px solid var(--border)' }}>
                              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted-foreground)', letterSpacing: '0.07em', marginBottom: 4, marginTop: 12 }}>
                                PRODUCTOS
                              </p>
                              <div className="flex flex-col gap-1.5 mb-3">
                                {items.map((it) => (
                                  <div key={it.id} className="flex items-center justify-between" style={{ fontSize: '0.78rem' }}>
                                    <span style={{ color: 'var(--foreground)' }}>
                                      {it.model_name} · Talla {it.size} · x{it.qty}
                                      {it.custom_design ? ' · personalizado' : ''}
                                    </span>
                                    <span style={{ color: 'var(--muted-foreground)', fontWeight: 600 }}>S/ {Number(it.line_total).toFixed(0)}</span>
                                  </div>
                                ))}
                              </div>
                              {order.status !== 'cancelado' && (
                                <>
                                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted-foreground)', letterSpacing: '0.07em', marginBottom: 4 }}>
                                    ESTADO DE TU PEDIDO
                                  </p>
                                  <OrderTimeline status={dashKey} />
                                </>
                              )}
                              {order.status === 'cancelado' && (
                                <div className="p-3 rounded-xl" style={{ backgroundColor: '#FEE2E2' }}>
                                  <span style={{ fontSize: '0.78rem', color: '#991B1B', fontWeight: 600 }}>Este pedido fue cancelado.</span>
                                </div>
                              )}
                              <div className="mt-5 flex items-center gap-2 p-3 rounded-xl" style={{ backgroundColor: 'var(--muted)' }}>
                                <MapPin size={13} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
                                <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                                  Entrega en <strong style={{ color: 'var(--foreground)' }}>{order.district || 'Iquitos'}</strong> · {order.address || 'Iquitos, Loreto'}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SAVED DESIGNS */}
            {section === 'designs' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.3rem', color: 'var(--foreground)' }}>
                    Diseños guardados
                  </h2>
                  <button onClick={loadDesigns}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl"
                    style={{ border: '1.5px solid var(--border)', backgroundColor: 'var(--card)', fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer', color: 'var(--foreground)' }}>
                    <RefreshCw size={13} /> Actualizar
                  </button>
                </div>

                {/* Estado: cargando */}
                {designsLoading && (
                  <div className="flex flex-col items-center justify-center gap-3 py-16">
                    <Loader2 size={26} className="animate-spin" style={{ color: '#2563EB' }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>Cargando tus diseños…</span>
                  </div>
                )}

                {/* Estado: error */}
                {!designsLoading && designsError && (
                  <div className="rounded-2xl p-6 flex flex-col items-center gap-3 text-center"
                    style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}>
                    <AlertCircle size={24} style={{ color: '#DC2626' }} />
                    <p style={{ fontSize: '0.85rem', color: '#991B1B', maxWidth: 360 }}>{designsError}</p>
                    <button onClick={loadDesigns}
                      style={{ padding: '8px 16px', borderRadius: 10, backgroundColor: '#DC2626', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}>
                      Reintentar
                    </button>
                  </div>
                )}

                {/* Lista (incluye la tarjeta "Nuevo diseño") */}
                {!designsLoading && !designsError && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {designs.map((d) => {
                      const cfg = d.config || ({} as DesignRow['config']);
                      const color = cfg.colorHex || '#1E40AF';
                      return (
                        <div key={d.id} className="rounded-3xl overflow-hidden"
                          style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
                          <div className="flex items-center justify-center py-8"
                            style={{ background: `linear-gradient(135deg, ${color}14 0%, ${color}06 100%)` }}>
                            {d.preview_url ? (
                              <img src={d.preview_url} alt={d.name} style={{ width: 112, height: 'auto', objectFit: 'contain' }} />
                            ) : (
                              <PoloMockup
                                color={color}
                                material={(cfg.material as MaterialType) || 'cotton'}
                                silhouette={(cfg.silhouette as Silhouette) || 'polo'}
                                view="front"
                                customText={cfg.text}
                                className="w-28 h-auto"
                              />
                            )}
                          </div>
                          <div className="p-4">
                            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: 'var(--foreground)', marginBottom: 2 }}>{d.name}</h3>
                            <p style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', marginBottom: 12 }}>Guardado el {formatDate(d.created_at)}</p>
                            <div className="flex gap-2">
                              <Link to={`/configurator?design=${d.id}`}
                                className="flex-1 flex items-center justify-center gap-1 py-2.5 rounded-xl no-underline"
                                style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontSize: '0.76rem', fontWeight: 700 }}>
                                <Pencil size={11} /> Editar
                              </Link>
                              <button onClick={() => handleOrderDesign(d)}
                                className="flex-1 flex items-center justify-center py-2.5 rounded-xl"
                                style={{ border: '1.5px solid var(--border)', backgroundColor: 'transparent', color: 'var(--foreground)', fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer' }}>
                                Ordenar
                              </button>
                              <button onClick={() => handleDeleteDesign(d.id)} title="Eliminar diseño"
                                className="flex items-center justify-center py-2.5 px-3 rounded-xl"
                                style={{ border: '1.5px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626', cursor: 'pointer' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <Link to="/configurator"
                      className="rounded-3xl flex flex-col items-center justify-center gap-3 no-underline py-10 transition-all"
                      style={{ border: '2px dashed var(--border)', backgroundColor: 'transparent', minHeight: 200 }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = '#2563EB')}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                    >
                      <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--muted)' }}>
                        <Plus size={22} style={{ color: 'var(--muted-foreground)' }} />
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--muted-foreground)' }}>Nuevo diseño</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* ADDRESSES */}
            {section === 'addresses' && (
              <div>
                <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.3rem', color: 'var(--foreground)', marginBottom: 16 }}>
                  Mis direcciones
                </h2>
                <div className="flex flex-col gap-4">
                  {ADDRESSES.map((a) => (
                    <div key={a.id} className="rounded-2xl p-5 flex items-start justify-between gap-4"
                      style={{ backgroundColor: 'var(--card)', border: a.default ? '2px solid var(--foreground)' : '1px solid var(--border)' }}>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: 'var(--muted)' }}>
                          <MapPin size={16} style={{ color: 'var(--muted-foreground)' }} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.95rem', color: 'var(--foreground)' }}>{a.label}</span>
                            <span style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)', backgroundColor: 'var(--muted)', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>
                              {a.district}
                            </span>
                            {a.default && (
                              <span className="px-2 py-0.5 rounded-full" style={{ fontSize: '0.65rem', fontWeight: 700, backgroundColor: 'var(--foreground)', color: 'var(--primary-foreground)' }}>
                                Principal
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>{a.address}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button style={{ padding: '6px 12px', borderRadius: 8, border: '1.5px solid var(--border)', backgroundColor: 'transparent', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', color: 'var(--foreground)' }}>
                          Editar
                        </button>
                        {!a.default && (
                          <button style={{ padding: '6px 12px', borderRadius: 8, border: '1.5px solid #FECACA', backgroundColor: '#FEF2F2', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', color: '#DC2626' }}>
                            Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  <button
                    className="flex items-center gap-2 self-start px-4 py-2.5 rounded-xl"
                    style={{ border: '1.5px solid var(--border)', backgroundColor: 'var(--card)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', color: 'var(--foreground)' }}
                  >
                    <Plus size={15} /> Agregar dirección en Iquitos
                  </button>
                </div>
              </div>
            )}

            {/* PROFILE */}
            {section === 'profile' && (
              <div className="flex flex-col gap-4">
                <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.3rem', color: 'var(--foreground)' }}>
                  Datos personales
                </h2>
                <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: 'Nombre completo', value: user.name, type: 'text' },
                      { label: 'Correo electrónico', value: user.email, type: 'email' },
                      { label: 'WhatsApp / Teléfono', value: '065 234 567', type: 'tel' },
                      { label: 'Distrito (Iquitos)', value: 'Iquitos (Centro)', type: 'text' },
                    ].map(({ label, value, type }) => (
                      <div key={label}>
                        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>{label}</label>
                        <input type={type} defaultValue={value} style={{
                          width: '100%', padding: '11px 14px', borderRadius: 12,
                          border: '1.5px solid var(--border)', backgroundColor: 'var(--input-background)',
                          fontSize: '0.875rem', color: 'var(--foreground)', outline: 'none', fontFamily: "'Inter', sans-serif",
                        }} />
                      </div>
                    ))}
                  </div>
                  <button className="mt-6 px-6 py-3 rounded-xl"
                    style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: '0.9rem', border: 'none', cursor: 'pointer' }}>
                    Guardar cambios
                  </button>
                </div>

                <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--foreground)', marginBottom: 16 }}>
                    Cambiar contraseña
                  </h3>
                  <div className="flex flex-col gap-3">
                    {['Contraseña actual', 'Nueva contraseña', 'Confirmar contraseña'].map((l) => (
                      <div key={l}>
                        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>{l}</label>
                        <input type="password" placeholder="••••••••" style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: '1.5px solid var(--border)', backgroundColor: 'var(--input-background)', fontSize: '0.875rem', color: 'var(--foreground)', outline: 'none', fontFamily: "'Inter', sans-serif" }} />
                      </div>
                    ))}
                    <button className="self-start px-6 py-3 rounded-xl mt-2"
                      style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)', fontWeight: 600, fontSize: '0.875rem', border: 'none', cursor: 'pointer' }}>
                      Actualizar contraseña
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
