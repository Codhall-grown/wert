import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Smartphone, Package, CreditCard, Building2, Check, MapPin, Loader2, AlertCircle } from 'lucide-react';
import { PoloMockup } from './PoloMockup';
import { useApp } from '../Root';
import { volumeUnitPrice } from '../lib/pricing';
import { createOrder, type PaymentMethod, type PaymentStatus, paymentMeta } from '../lib/orders';
import { isCulqiConfigured, openCulqiCheckout, chargeOrder, culqiAmountCents } from '../lib/payments';

// ─── Iquitos districts ─────────────────────────────────────────────────────────
const DISTRITOS_IQUITOS = [
  { value: 'iquitos',    label: 'Iquitos (Centro)' },
  { value: 'punchana',   label: 'Punchana' },
  { value: 'belen',      label: 'Belén' },
  { value: 'san_juan',   label: 'San Juan Bautista' },
  { value: 'nauta',      label: 'Nauta' },
  { value: 'fernando',   label: 'Fernando Lores' },
];

// ─── Payment methods — Yape & Plin first, then Efectivo, then Tarjeta ──────────
const PAYMENT_METHODS = [
  {
    id: 'yape',
    label: 'Yape',
    icon: Smartphone,
    desc: 'Paga al instante con tu Yape',
    badge: 'Más popular',
    badgeColor: '#15803D',
    badgeBg: '#DCFCE7',
    accent: '#15803D',
    accentBg: '#F0FDF4',
  },
  {
    id: 'plin',
    label: 'Plin',
    icon: Smartphone,
    desc: 'Paga rápido con tu Plin',
    badge: 'Recomendado',
    badgeColor: '#7C3AED',
    badgeBg: '#EDE9FE',
    accent: '#7C3AED',
    accentBg: '#F5F3FF',
  },
  {
    id: 'cod',
    label: 'Efectivo contra entrega',
    icon: Package,
    desc: 'Paga en casa al recibir tu pedido (+S/5)',
    badge: null,
    badgeColor: '',
    badgeBg: '',
    accent: '#374151',
    accentBg: '#F9FAFB',
  },
  {
    id: 'card',
    label: 'Tarjeta Visa / Mastercard',
    icon: CreditCard,
    desc: 'Pago seguro con tarjeta',
    badge: null,
    badgeColor: '',
    badgeBg: '',
    accent: '#0369A1',
    accentBg: '#F0F9FF',
  },
  {
    id: 'transfer',
    label: 'Transferencia bancaria',
    icon: Building2,
    desc: 'BCP · Interbank · BanBif',
    badge: null,
    badgeColor: '',
    badgeBg: '',
    accent: '#374151',
    accentBg: '#F9FAFB',
  },
];

const DELIVERY_BY_DISTRICT: Record<string, number> = {
  iquitos: 8, punchana: 10, belen: 12, san_juan: 10, nauta: 20, fernando: 18,
};

function getMaterialClass(mat: string): 'dryfit' | 'cotton' | 'pique' {
  if (mat.includes('Dry') || mat.includes('Micro') || mat.includes('Poli')) return 'dryfit';
  if (mat.includes('Piqué')) return 'pique';
  return 'cotton';
}

export function CheckoutPage() {
  const { cart, clearCart, user } = useApp();
  const nav = useNavigate();

  const [step, setStep] = useState<'shipping' | 'payment' | 'confirm'>('shipping');
  const [payMethod, setPayMethod] = useState('yape');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pendiente');
  const [paymentMsg, setPaymentMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '',
    district: 'iquitos', reference: '', notes: '',
  });
  const [cardNum, setCardNum] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [mobileNum, setMobileNum] = useState('');

  // Precarga nombre/correo del usuario autenticado (no rompe si no hay sesión).
  useEffect(() => {
    if (!user) return;
    setForm((p) => ({
      ...p,
      name: p.name || user.name || '',
      email: p.email || user.email || '',
    }));
  }, [user]);

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [k]: e.target.value }));

  const deliveryCost = DELIVERY_BY_DISTRICT[form.district] ?? 10;
  const codSurcharge = payMethod === 'cod' ? 5 : 0;
  const grossSubtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const volumeDiscount = cart.reduce((s, i) => s + (i.price - volumeUnitPrice(i.price, i.qty)) * i.qty, 0);
  const subtotal = grossSubtotal - volumeDiscount;
  const total = subtotal + deliveryCost + codSurcharge;

  const shippingValid = form.name && form.email && form.phone && form.address;

  const handleConfirm = async () => {
    // Validación de autenticación antes de confirmar.
    if (!user) {
      nav('/login');
      return;
    }
    if (cart.length === 0) {
      setOrderError('Tu carrito está vacío.');
      return;
    }
    setPlacing(true);
    setOrderError(null);
    setPaymentMsg(null);
    try {
      const districtLabel = DISTRITOS_IQUITOS.find((d) => d.value === form.district)?.label ?? form.district;

      // 1) Crear el pedido (queda con payment_status = pendiente).
      const order = await createOrder({
        userId: user.id,
        delivery: {
          name: form.name, email: form.email, phone: form.phone,
          district: districtLabel, address: form.address,
          reference: form.reference, notes: form.notes,
        },
        paymentMethod: payMethod as PaymentMethod,
        totals: { subtotal: grossSubtotal, volumeDiscount, deliveryCost, codSurcharge, total },
        items: cart,
      });

      // 2) Pago real con Culqi para tarjeta / Yape.
      let pStatus: PaymentStatus = 'pendiente';
      let pMsg: string | null = null;

      if (payMethod === 'card' || payMethod === 'yape') {
        if (!isCulqiConfigured()) {
          pMsg = 'Pagos con Culqi no están configurados aún; tu pedido quedó registrado como pendiente de pago.';
        } else {
          try {
            const token = await openCulqiCheckout({
              amountCents: culqiAmountCents(total),
              title: 'PoloCraft',
              description: `Pedido ${order.order_number}`,
              email: form.email,
              method: payMethod,
            });
            const result = await chargeOrder({
              token,
              orderId: order.id,
              email: form.email,
              method: payMethod,
            });
            if (result.status === 'pagado') {
              pStatus = 'pagado';
            } else {
              pStatus = 'rechazado';
              pMsg = result.error || 'El pago fue rechazado. Tu pedido quedó pendiente de pago.';
            }
          } catch (e) {
            const m = e instanceof Error ? e.message : '';
            pMsg = m === 'cancelado'
              ? 'No completaste el pago; tu pedido quedó registrado como pendiente.'
              : (m || 'No se pudo procesar el pago. Tu pedido quedó pendiente.');
          }
        }
      } else {
        // transfer / cod: métodos alternativos, pago pendiente por confirmar.
        pMsg = payMethod === 'transfer'
          ? 'Realiza la transferencia y envía tu constancia por WhatsApp. Confirmaremos tu pago.'
          : 'Pagarás en efectivo al recibir tu pedido.';
      }

      setPaymentStatus(pStatus);
      setPaymentMsg(pMsg);
      setOrderNumber(order.order_number);
      setOrderPlaced(true);
      clearCart();
      setTimeout(() => nav('/dashboard'), 5000);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'No se pudo crear el pedido.');
    } finally {
      setPlacing(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 12,
    border: '1.5px solid var(--border)',
    backgroundColor: 'var(--input-background)',
    fontSize: '0.875rem',
    color: 'var(--foreground)',
    outline: 'none',
    fontFamily: "'Inter', sans-serif",
  };

  const steps = [
    { key: 'shipping', label: 'Envío' },
    { key: 'payment',  label: 'Pago' },
    { key: 'confirm',  label: 'Confirmar' },
  ] as const;

  if (orderPlaced) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: '#DCFCE7' }}>
            <Check size={36} color="#16A34A" strokeWidth={2.5}/>
          </div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '2.2rem', color: 'var(--foreground)', letterSpacing: '-0.03em', marginBottom: 10 }}>
            ¡Pedido confirmado!
          </h1>
          {orderNumber && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-3"
              style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#1D4ED8', letterSpacing: '0.05em' }}>N° de pedido</span>
              <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '0.95rem', color: '#1D4ED8' }}>{orderNumber}</span>
            </div>
          )}
          <div className="flex justify-center mb-3">
            <span className="px-3 py-1 rounded-full" style={{ fontSize: '0.72rem', fontWeight: 700, color: paymentMeta(paymentStatus).color, backgroundColor: paymentMeta(paymentStatus).bg }}>
              {paymentMeta(paymentStatus).label}
            </span>
          </div>
          {paymentMsg && (
            <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: 1.55, marginBottom: 4 }}>{paymentMsg}</p>
          )}
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.95rem', lineHeight: 1.65 }}>
            Tu pedido fue registrado en nuestro sistema de Iquitos. Te notificaremos por WhatsApp cuando salga a delivery.
          </p>
          <div className="mt-6 p-4 rounded-2xl text-left" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 mb-1">
              <MapPin size={14} style={{ color: 'var(--muted-foreground)' }}/>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                Entrega en: <strong style={{ color: 'var(--foreground)' }}>
                  {DISTRITOS_IQUITOS.find((d) => d.value === form.district)?.label ?? 'Iquitos'}
                </strong>
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: 4 }}>
              Producción: 3–5 días hábiles · Delivery: 1 día adicional
            </p>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: 16 }}>Redirigiendo a tu panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <MapPin size={14} style={{ color: 'var(--muted-foreground)' }}/>
          <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--muted-foreground)' }}>
            CHECKOUT — IQUITOS, LORETO
          </p>
        </div>
        <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem,4vw,2.4rem)', letterSpacing: '-0.03em', color: 'var(--foreground)' }}>
          Finaliza tu pedido
        </h1>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-10">
        {steps.map((s, i) => {
          const idx = steps.findIndex((x) => x.key === step);
          const done = i < idx;
          const active = s.key === step;
          return (
            <React.Fragment key={s.key}>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: done ? '#16A34A' : active ? 'var(--primary)' : 'var(--muted)', color: done || active ? 'white' : 'var(--muted-foreground)' }}>
                  {done ? <Check size={14}/> : <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{i + 1}</span>}
                </div>
                <span style={{ fontSize: '0.85rem', fontWeight: active ? 700 : 500, color: active ? 'var(--foreground)' : 'var(--muted-foreground)' }}>
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div style={{ flex: 1, height: 1, backgroundColor: i < idx ? '#16A34A' : 'var(--border)' }}/>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">

        {/* ── MAIN FORM ── */}
        <div>

          {/* STEP 1: Shipping */}
          {step === 'shipping' && (
            <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
              <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.2rem', color: 'var(--foreground)', marginBottom: 20 }}>
                Datos y dirección de entrega
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Nombre completo</label>
                  <input type="text" placeholder="Juan Carlos Flores Ruiz" value={form.name} onChange={set('name')} style={inputStyle} required/>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Correo electrónico</label>
                  <input type="email" placeholder="juan@correo.com" value={form.email} onChange={set('email')} style={inputStyle} required/>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>WhatsApp / Teléfono</label>
                  <input type="tel" placeholder="065 234 567" value={form.phone} onChange={set('phone')} style={inputStyle} required/>
                </div>
                <div className="sm:col-span-2">
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Dirección de entrega</label>
                  <input type="text" placeholder="Jr. Próspero 345, Iquitos" value={form.address} onChange={set('address')} style={inputStyle} required/>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>
                    Distrito
                    <span style={{ marginLeft: 8, fontSize: '0.7rem', color: '#15803D', fontWeight: 700 }}>
                      Delivery: S/ {DELIVERY_BY_DISTRICT[form.district] ?? 10}
                    </span>
                  </label>
                  <select value={form.district} onChange={set('district')} style={{ ...inputStyle, cursor: 'pointer' }}>
                    {DISTRITOS_IQUITOS.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                  <p style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)', marginTop: 4 }}>
                    El costo de delivery varía según el distrito en Iquitos
                  </p>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Referencia / Punto de entrega</label>
                  <input type="text" placeholder="Frente al mercado, color verde..." value={form.reference} onChange={set('reference')} style={inputStyle}/>
                </div>
                <div className="sm:col-span-2">
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Notas para tu pedido (opcional)</label>
                  <textarea placeholder="Indicaciones especiales, horario de entrega, etc." value={form.notes} onChange={set('notes')} rows={2} style={{ ...inputStyle, resize: 'none' }}/>
                </div>
              </div>
              <button
                onClick={() => setStep('payment')}
                disabled={!shippingValid}
                className="mt-6 w-full py-3.5 rounded-xl"
                style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700, fontSize: '0.95rem', border: 'none', cursor: shippingValid ? 'pointer' : 'not-allowed', opacity: shippingValid ? 1 : 0.5 }}>
                Continuar al pago →
              </button>
            </div>
          )}

          {/* STEP 2: Payment */}
          {step === 'payment' && (
            <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
              <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.2rem', color: 'var(--foreground)', marginBottom: 6 }}>
                Método de pago
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)', marginBottom: 18 }}>
                En Iquitos recomendamos Yape o Plin para pagos instantáneos.
              </p>

              <div className="flex flex-col gap-2.5 mb-6">
                {PAYMENT_METHODS.map(({ id, label, icon: Icon, desc, badge, badgeColor, badgeBg, accent, accentBg }) => (
                  <button key={id} onClick={() => setPayMethod(id)}
                    className="flex items-center gap-4 p-4 rounded-2xl text-left transition-all"
                    style={{
                      border: payMethod === id ? `2px solid ${accent}` : '1.5px solid var(--border)',
                      backgroundColor: payMethod === id ? accentBg : 'var(--card)',
                      cursor: 'pointer',
                    }}>
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden"
                      style={{ backgroundColor: payMethod === id ? accent : 'var(--muted)' }}>
                      {id === 'yape' && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                          <div style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '0.6rem', fontWeight: 900, color: '#8B2FC9' }}>Y</span>
                          </div>
                          <span style={{ fontSize: '0.52rem', fontWeight: 700, color: payMethod === id ? '#fff' : 'var(--muted-foreground)' }}>YAPE</span>
                        </div>
                      )}
                      {id === 'plin' && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                          <div style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '0.6rem', fontWeight: 900, color: '#0066CC' }}>P</span>
                          </div>
                          <span style={{ fontSize: '0.52rem', fontWeight: 700, color: payMethod === id ? '#fff' : 'var(--muted-foreground)' }}>PLIN</span>
                        </div>
                      )}
                      {(id !== 'yape' && id !== 'plin') && (
                        <Icon size={19} color={payMethod === id ? 'white' : 'var(--muted-foreground)'}/>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--foreground)' }}>{label}</span>
                        {badge && (
                          <span className="px-2 py-0.5 rounded-full" style={{ fontSize: '0.6rem', fontWeight: 700, backgroundColor: badgeBg, color: badgeColor }}>
                            {badge}
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{desc}</span>
                    </div>
                    <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: payMethod === id ? accent : 'transparent', border: payMethod === id ? 'none' : '2px solid var(--border)' }}>
                      {payMethod === id && <Check size={11} color="white"/>}
                    </div>
                  </button>
                ))}
              </div>

              {/* Payment-specific fields */}
              {(payMethod === 'yape' || payMethod === 'plin') && (
                <div className="p-4 rounded-2xl flex flex-col gap-3 mb-4"
                  style={{ backgroundColor: payMethod === 'yape' ? '#F0FDF4' : '#F5F3FF', border: `1px solid ${payMethod === 'yape' ? '#BBF7D0' : '#DDD6FE'}` }}>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: payMethod === 'yape' ? '#15803D' : '#7C3AED' }}>
                      <Smartphone size={14} color="white"/>
                    </div>
                    <div>
                      <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--foreground)' }}>
                        Envía <strong>S/ {total}</strong> al número:
                      </p>
                      <p style={{ fontSize: '1rem', fontWeight: 900, fontFamily: 'monospace', color: payMethod === 'yape' ? '#15803D' : '#7C3AED' }}>
                        965 234 789
                      </p>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>
                      Tu número de {payMethod === 'yape' ? 'Yape' : 'Plin'}
                    </label>
                    <input type="tel" placeholder="9XX XXX XXX" value={mobileNum} onChange={(e) => setMobileNum(e.target.value)} style={inputStyle}/>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: payMethod === 'yape' ? '#15803D' : '#7C3AED', fontWeight: 500 }}>
                    ✓ Realiza el pago y adjunta el comprobante de pago al confirmar el pedido.
                  </p>
                </div>
              )}

              {payMethod === 'cod' && (
                <div className="p-4 rounded-2xl mb-4" style={{ backgroundColor: '#F9FAFB', border: '1px solid var(--border)' }}>
                  <div className="flex items-start gap-3">
                    <Package size={20} style={{ color: 'var(--muted-foreground)', marginTop: 2, flexShrink: 0 }}/>
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: 4 }}>Pago al recibir tu pedido</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                        Nuestro repartidor llegará a tu dirección en {DISTRITOS_IQUITOS.find((d) => d.value === form.district)?.label}.
                        Ten el efectivo listo. Se incluye un recargo de <strong>S/ 5</strong> por este servicio.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {payMethod === 'card' && (
                <div className="p-4 rounded-2xl flex flex-col gap-3 mb-4" style={{ backgroundColor: '#F0F9FF', border: '1px solid #BAE6FD' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Número de tarjeta</label>
                    <input type="text" placeholder="4242 4242 4242 4242" value={cardNum}
                      onChange={(e) => setCardNum(e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19))}
                      style={inputStyle} maxLength={19}/>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Nombre en la tarjeta</label>
                    <input type="text" placeholder="JUAN FLORES" value={cardName} onChange={(e) => setCardName(e.target.value.toUpperCase())} style={inputStyle}/>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>Vencimiento</label>
                      <input type="text" placeholder="MM/AA" value={cardExp} onChange={(e) => setCardExp(e.target.value)} style={inputStyle} maxLength={5}/>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: 5 }}>CVV</label>
                      <input type="password" placeholder="•••" value={cardCvc} onChange={(e) => setCardCvc(e.target.value)} style={inputStyle} maxLength={4}/>
                    </div>
                  </div>
                </div>
              )}

              {payMethod === 'transfer' && (
                <div className="p-4 rounded-2xl mb-4" style={{ backgroundColor: '#F9FAFB', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: 10 }}>Datos bancarios:</p>
                  {[['BCP', '123-4567890-0-12', '#003087'], ['Interbank', '200-1234567890', '#00A550'], ['BanBif', '1234567890', '#0057A8']].map(([bank, account, bankColor]) => (
                    <div key={bank} className="flex justify-between items-center py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.83rem', fontWeight: 700, color: bankColor as string }}>{bank}</span>
                      <span style={{ fontSize: '0.83rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--foreground)' }}>{account}</span>
                    </div>
                  ))}
                  <p style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)', marginTop: 8 }}>Envía tu constancia de transferencia por WhatsApp al 965 234 789.</p>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setStep('shipping')}
                  style={{ padding: '12px 20px', borderRadius: 12, border: '1.5px solid var(--border)', backgroundColor: 'transparent', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', color: 'var(--foreground)' }}>
                  ← Volver
                </button>
                <button onClick={() => setStep('confirm')}
                  className="flex-1 py-3.5 rounded-xl"
                  style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700, fontSize: '0.95rem', border: 'none', cursor: 'pointer' }}>
                  Revisar pedido →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Confirm */}
          {step === 'confirm' && (
            <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
              <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.2rem', color: 'var(--foreground)', marginBottom: 20 }}>
                Confirmar pedido
              </h2>
              <div className="flex flex-col">
                {[
                  { label: 'Entregar a',        value: `${form.name}` },
                  { label: 'Contacto',          value: `${form.phone} · ${form.email}` },
                  { label: 'Dirección',         value: `${form.address}` },
                  { label: 'Distrito',          value: DISTRITOS_IQUITOS.find((d) => d.value === form.district)?.label ?? '' },
                  { label: 'Referencia',        value: form.reference || '—' },
                  { label: 'Método de pago',    value: PAYMENT_METHODS.find((m) => m.id === payMethod)?.label ?? '' },
                  { label: 'Costo de delivery', value: `S/ ${deliveryCost}` },
                  { label: 'Total a pagar',     value: `S/ ${total}` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '0.83rem', color: 'var(--muted-foreground)', fontWeight: 500 }}>{label}</span>
                    <span style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--foreground)', textAlign: 'right', maxWidth: '60%' }}>{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 p-3 rounded-xl flex items-start gap-2" style={{ backgroundColor: '#DCFCE7', border: '1px solid #BBF7D0' }}>
                <Check size={14} color="#15803D" style={{ marginTop: 2, flexShrink: 0 }}/>
                <p style={{ fontSize: '0.75rem', color: '#15803D', lineHeight: 1.5 }}>
                  Al confirmar, iniciaremos la producción de tu polo personalizado en nuestro taller de Iquitos (3–5 días hábiles).
                </p>
              </div>
              {orderError && (
                <div className="mt-4 p-3 rounded-xl flex items-start gap-2" style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}>
                  <AlertCircle size={14} color="#DC2626" style={{ marginTop: 2, flexShrink: 0 }} />
                  <p style={{ fontSize: '0.78rem', color: '#991B1B', lineHeight: 1.5 }}>{orderError}</p>
                </div>
              )}
              {!user && (
                <div className="mt-4 p-3 rounded-xl flex items-start gap-2" style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A' }}>
                  <AlertCircle size={14} color="#B45309" style={{ marginTop: 2, flexShrink: 0 }} />
                  <p style={{ fontSize: '0.78rem', color: '#92400E', lineHeight: 1.5 }}>
                    Debes iniciar sesión para confirmar tu pedido. Al continuar te llevaremos al inicio de sesión.
                  </p>
                </div>
              )}
              <div className="flex gap-3 mt-5">
                <button onClick={() => setStep('payment')}
                  style={{ padding: '12px 20px', borderRadius: 12, border: '1.5px solid var(--border)', backgroundColor: 'transparent', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', color: 'var(--foreground)' }}>
                  ← Volver
                </button>
                <button onClick={handleConfirm} disabled={placing}
                  className="flex-1 py-3.5 rounded-xl flex items-center justify-center gap-2"
                  style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700, fontSize: '0.95rem', border: 'none', cursor: placing ? 'wait' : 'pointer', opacity: placing ? 0.75 : 1 }}>
                  {placing ? <Loader2 size={16} className="animate-spin" /> : <Check size={16}/>}
                  {placing
                    ? 'Procesando…'
                    : (payMethod === 'card' || payMethod === 'yape')
                      ? `Pagar S/ ${total}`
                      : `Confirmar pedido — S/ ${total}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── ORDER SUMMARY SIDEBAR ── */}
        <div>
          <div className="sticky top-24 rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
            <div className="p-5">
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.08em', color: 'var(--muted-foreground)', textTransform: 'uppercase', marginBottom: 14 }}>
                Tu pedido
              </h3>

              {cart.length === 0 ? (
                <p style={{ fontSize: '0.83rem', color: 'var(--muted-foreground)', textAlign: 'center', padding: '16px 0' }}>
                  Carrito vacío
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-3 items-center">
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#F3F4F8' }}>
                        <PoloMockup
                          color={item.colorHex}
                          material={getMaterialClass(item.material)}
                          view="front"
                          className="w-10 h-auto"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--foreground)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.modelName}
                        </p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)' }}>
                          Talla {item.size} · x{item.qty}
                        </p>
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--foreground)', flexShrink: 0 }}>
                        S/ {item.price * item.qty}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ height: 1, backgroundColor: 'var(--border)', margin: '14px 0' }}/>

              <div className="flex flex-col gap-2">
                {[
                  ['Subtotal', `S/ ${grossSubtotal}`],
                  ...(volumeDiscount > 0 ? [['Descuento por volumen', `−S/ ${volumeDiscount}`]] : []),
                  [`Delivery (${DISTRITOS_IQUITOS.find((d) => d.value === form.district)?.label ?? 'Iquitos'})`, `S/ ${deliveryCost}`],
                  ...(codSurcharge > 0 ? [['Recargo efectivo', `S/ ${codSurcharge}`]] : []),
                ].map(([l, v]) => (
                  <div key={l} className="flex justify-between">
                    <span style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)' }}>{l}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--foreground)' }}>{v}</span>
                  </div>
                ))}
                <div style={{ height: 1, backgroundColor: 'var(--border)', margin: '4px 0' }}/>
                <div className="flex justify-between">
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, color: 'var(--foreground)' }}>Total</span>
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.25rem', color: 'var(--foreground)' }}>
                    S/ {total}
                  </span>
                </div>
              </div>

              {/* Delivery info */}
              <div className="mt-4 p-3 rounded-xl" style={{ backgroundColor: 'var(--muted)' }}>
                <div className="flex items-center gap-2 mb-1">
                  <MapPin size={12} style={{ color: 'var(--muted-foreground)' }}/>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--foreground)' }}>
                    {DISTRITOS_IQUITOS.find((d) => d.value === form.district)?.label ?? 'Iquitos'}
                  </span>
                </div>
                <p style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                  Producción 3–5 días hábiles + 1 día de delivery en Iquitos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
