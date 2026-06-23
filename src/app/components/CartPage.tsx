import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Trash2, Pencil, Plus, Minus, ShoppingBag, ArrowRight, Package, Shield, Tag, X } from 'lucide-react';
import { PoloMockup, MaterialType } from './PoloMockup';
import { useApp } from '../Root';
import { volumeUnitPrice, volumeDiscountPct } from '../lib/pricing';

const DELIVERY = 12;

function matKey(material: string): MaterialType {
  if (material === 'Piqué Premium')                                         return 'pique';
  if (material === 'Microfibra')                                            return 'microfibra';
  if (material === 'Poliéster Deportivo')                                   return 'polydep';
  if (material === 'Algodón Peinado')                                       return 'peinado';
  if (material === 'Jersey')                                                return 'jersey';
  if (material === 'Dry Fit' || material === 'dryfit')                      return 'dryfit';
  return 'cotton';
}

export function CartPage() {
  const { cart, removeFromCart, updateQty } = useApp();
  const nav = useNavigate();
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const grossSubtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const volumeDiscount = cart.reduce((s, i) => s + (i.price - volumeUnitPrice(i.price, i.qty)) * i.qty, 0);
  const netSubtotal    = grossSubtotal - volumeDiscount;
  const discount       = couponApplied ? Math.round(netSubtotal * 0.1) : 0;
  const delivery       = cart.length > 0 ? DELIVERY : 0;
  const total          = netSubtotal - discount + delivery;

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 flex flex-col items-center gap-5 text-center">
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--muted)' }}>
          <ShoppingBag size={32} style={{ color: 'var(--muted-foreground)' }} />
        </div>
        <div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.8rem', color: 'var(--foreground)', marginBottom: 8 }}>
            Tu carrito está vacío
          </h2>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.95rem' }}>
            Aún no has agregado ningún polo. ¡Empieza a personalizar!
          </p>
        </div>
        <Link
          to="/configurator"
          className="mt-2 px-7 py-3.5 rounded-xl no-underline flex items-center gap-2"
          style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: '0.9rem' }}
        >
          Diseñar mi polo <ArrowRight size={16} />
        </Link>
        <Link to="/catalog" className="no-underline" style={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: 600 }}>
          Ver catálogo →
        </Link>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-8">
          <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--muted-foreground)', marginBottom: 4 }}>MI CARRITO</p>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', letterSpacing: '-0.04em', color: 'var(--foreground)' }}>
            {cart.reduce((s,i) => s+i.qty, 0)} polo{cart.reduce((s,i)=>s+i.qty,0) !== 1 ? 's' : ''} seleccionados
          </h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">

          {/* ── Cart items ── */}
          <div className="flex flex-col gap-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl overflow-hidden"
                style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
              >
                <div className="flex gap-0">
                  {/* Polo preview */}
                  <div
                    className="flex-shrink-0 flex items-center justify-center"
                    style={{
                      width: 140,
                      background: item.colorHex === '#FFFFFF'
                        ? '#F1F4FB'
                        : `linear-gradient(135deg, ${item.colorHex}18 0%, ${item.colorHex}08 100%)`,
                    }}
                  >
                    {item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={item.modelName}
                        style={{ width: 110, height: 'auto', objectFit: 'contain' }}
                      />
                    ) : (
                      <PoloMockup
                        color={item.colorHex}
                        material={matKey(item.material)}
                        silhouette={item.type === 'corporativo' ? 'corporate' : item.type === 'casual' ? 'polo' : 'athletic'}
                        view="front"
                        customText={item.customText}
                        className="w-24 h-auto"
                      />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 p-5">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--foreground)', marginBottom: 4 }}>
                          {item.modelName}
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { label: 'Color', value: item.color },
                            { label: 'Talla', value: item.size },
                            { label: 'Material', value: item.material },
                          ].map(({ label, value }) => (
                            <span key={label} className="px-2 py-0.5 rounded-md"
                              style={{ fontSize: '0.68rem', fontWeight: 600, backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}>
                              {label}: {value}
                            </span>
                          ))}
                          {item.customText && (
                            <span className="px-2 py-0.5 rounded-md"
                              style={{ fontSize: '0.68rem', fontWeight: 600, backgroundColor: '#DBEAFE', color: '#1D4ED8' }}>
                              Texto: "{item.customText}"
                            </span>
                          )}
                          {volumeDiscountPct(item.qty) > 0 && (
                            <span className="px-2 py-0.5 rounded-md"
                              style={{ fontSize: '0.68rem', fontWeight: 600, backgroundColor: '#DCFCE7', color: '#15803D' }}>
                              −{volumeDiscountPct(item.qty)}% x volumen
                            </span>
                          )}
                        </div>
                      </div>
                      <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.1rem', color: 'var(--foreground)', flexShrink: 0 }}>
                        S/ {(item.price * item.qty).toFixed(0)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      {/* Qty control */}
                      <div className="flex items-center rounded-xl overflow-hidden"
                        style={{ border: '1.5px solid var(--border)', backgroundColor: 'var(--muted)' }}>
                        <button
                          onClick={() => item.qty > 1 ? updateQty(item.id, item.qty - 1) : removeFromCart(item.id)}
                          className="w-9 h-9 flex items-center justify-center transition-colors"
                          style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--foreground)' }}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-10 text-center"
                          style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--foreground)' }}>
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="w-9 h-9 flex items-center justify-center transition-colors"
                          style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--foreground)' }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => nav(item.designId ? `/configurator?design=${item.designId}` : '/configurator')}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl"
                          style={{ border: '1.5px solid var(--border)', backgroundColor: 'transparent', fontSize: '0.72rem', fontWeight: 600, color: 'var(--muted-foreground)', cursor: 'pointer' }}
                        >
                          <Pencil size={11} /> Editar
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl"
                          style={{ border: '1.5px solid #FECACA', backgroundColor: '#FEF2F2', fontSize: '0.72rem', fontWeight: 600, color: '#DC2626', cursor: 'pointer' }}
                        >
                          <Trash2 size={11} /> Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link to="/catalog" className="flex items-center gap-1.5 no-underline self-start mt-1"
              style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2563EB' }}>
              ← Seguir comprando
            </Link>
          </div>

          {/* ── Order Summary ── */}
          <div className="self-start">
            <div className="sticky top-20 rounded-3xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
              <div className="p-6" style={{ borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.05rem', color: 'var(--foreground)', marginBottom: 18 }}>
                  Resumen del pedido
                </h2>

                <div className="flex flex-col gap-3">
                  <div className="flex justify-between">
                    <span style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                      Subtotal ({cart.reduce((s,i) => s+i.qty, 0)} unid.)
                    </span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--foreground)' }}>S/ {grossSubtotal}</span>
                  </div>
                  {volumeDiscount > 0 && (
                    <div className="flex justify-between">
                      <span style={{ fontSize: '0.875rem', color: '#16A34A' }}>Descuento por volumen</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#16A34A' }}>−S/ {volumeDiscount}</span>
                    </div>
                  )}
                  {couponApplied && (
                    <div className="flex justify-between">
                      <span style={{ fontSize: '0.875rem', color: '#16A34A' }}>Descuento (10%)</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#16A34A' }}>−S/ {discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                      Delivery (Iquitos)
                    </span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--foreground)' }}>S/ {delivery}</span>
                  </div>
                </div>

                <div style={{ height: 1, backgroundColor: 'var(--border)', margin: '16px 0' }} />
                <div className="flex justify-between items-center">
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--foreground)' }}>Total</span>
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.5rem', color: 'var(--foreground)' }}>S/ {total}</span>
                </div>
              </div>

              {/* Coupon */}
              <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                    <input
                      type="text"
                      placeholder="Código de descuento"
                      value={coupon}
                      onChange={e => setCoupon(e.target.value)}
                      style={{
                        width: '100%', paddingLeft: 32, paddingRight: 10, paddingTop: 9, paddingBottom: 9,
                        borderRadius: 10, border: '1.5px solid var(--border)',
                        backgroundColor: 'var(--input-background)',
                        fontSize: '0.82rem', color: 'var(--foreground)', outline: 'none',
                        fontFamily: "'Inter', sans-serif",
                      }}
                    />
                  </div>
                  <button
                    onClick={() => { if (coupon.toLowerCase() === 'polo10') setCouponApplied(true); }}
                    style={{
                      padding: '9px 14px', borderRadius: 10,
                      backgroundColor: 'var(--muted)', border: 'none',
                      fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', color: 'var(--foreground)',
                    }}
                  >
                    Aplicar
                  </button>
                </div>
                {couponApplied && (
                  <p style={{ fontSize: '0.72rem', color: '#16A34A', marginTop: 6, fontWeight: 600 }}>
                    ¡Código aplicado! 10% de descuento.
                  </p>
                )}
                <p style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)', marginTop: 5 }}>
                  Prueba: POLO10
                </p>
              </div>

              {/* CTA */}
              <div className="p-5 flex flex-col gap-3">
                <button
                  onClick={() => nav('/checkout')}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl"
                  style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 800, fontSize: '0.95rem', border: 'none', cursor: 'pointer' }}
                >
                  Continuar al pago <ArrowRight size={16} />
                </button>

                {/* Trust badges */}
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <Shield size={13} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)' }}>Pago 100% seguro · Yape, Plin, Visa</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Package size={13} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)' }}>Entrega en 3–5 días hábiles en Iquitos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
