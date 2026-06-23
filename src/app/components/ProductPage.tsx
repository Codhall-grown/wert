import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  Star, Check, ChevronRight, Truck, Shield, RotateCcw,
  ArrowRight, Palette, Package, Award, Ruler, Zap, Droplets, Wind,
  CheckCircle, ZoomIn,
} from 'lucide-react';
import { PoloMockup } from './PoloMockup';
import { useApp } from '../Root';
import { volumeUnitPrice, volumeDiscountPct } from '../lib/pricing';
import { getProductDetail, type ProductDetail } from '../lib/catalog';
import { CatalogLoading, CatalogError, CatalogEmpty } from './CatalogStates';

type ViewType = 'front' | 'back' | 'left' | 'right';

// Registro de iconos para las "features" (la BD guarda solo la clave del icono).
const FEATURE_ICONS: Record<string, React.ReactNode> = {
  wind: <Wind size={18} />,
  droplets: <Droplets size={18} />,
  zap: <Zap size={18} />,
  award: <Award size={18} />,
  'check-circle': <CheckCircle size={18} />,
  'rotate-ccw': <RotateCcw size={18} />,
  shield: <Shield size={18} />,
};

const VIEWS: { key: ViewType; label: string }[] = [
  { key: 'front', label: 'Frontal' },
  { key: 'back',  label: 'Posterior' },
  { key: 'left',  label: 'Lateral Izq.' },
  { key: 'right', label: 'Lateral Der.' },
];

// Tabla de tallas (referencia general en cm).
const SIZE_CHART: { size: string; chest: string; length: string; shoulder: string }[] = [
  { size: 'XS',  chest: '84–88',  length: '66', shoulder: '40' },
  { size: 'S',   chest: '88–92',  length: '68', shoulder: '42' },
  { size: 'M',   chest: '92–96',  length: '70', shoulder: '44' },
  { size: 'L',   chest: '96–104', length: '72', shoulder: '46' },
  { size: 'XL',  chest: '104–112',length: '74', shoulder: '48' },
  { size: '2XL', chest: '112–120',length: '76', shoulder: '50' },
  { size: '3XL', chest: '120–130',length: '78', shoulder: '52' },
];

export function ProductPage() {
  const { id = '' } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { addToCart } = useApp();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ViewType>('front');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'benefits' | 'specs' | 'sizes'>('benefits');
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProductDetail(id);
      setProduct(data);
      if (data) {
        setSelectedColor(data.defaultColor);
        setSelectedSize(data.sizes.includes('M') ? 'M' : data.sizes[0] ?? 'M');
        setActiveView('front');
        setQty(1);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido al cargar el producto.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // ── Estados de carga / error / no encontrado ──
  if (loading) {
    return (
      <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>
        <CatalogLoading label="Cargando producto…" />
      </div>
    );
  }
  if (error) {
    return (
      <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>
        <CatalogError message={error} onRetry={load} />
      </div>
    );
  }
  if (!product) {
    return (
      <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>
        <CatalogEmpty
          title="Producto no encontrado"
          message="El producto que buscas no existe o ya no está disponible."
          showCatalogLink
        />
      </div>
    );
  }

  const unitPrice = volumeUnitPrice(product.price, qty);
  const lineTotal = unitPrice * qty;
  const colorLabel = product.colors.find(c => c.hex === selectedColor)?.label ?? '';
  const sizes = product.sizes.length ? product.sizes : ['M'];

  function handleAddToCart() {
    if (!product) return;
    addToCart({
      id: `${product.slug}-${selectedColor}-${selectedSize}-${Date.now()}`,
      modelName: product.name,
      type: product.category as 'deportivo' | 'casual' | 'corporativo',
      material: product.materialLabel,
      color: colorLabel,
      colorHex: selectedColor,
      size: selectedSize,
      price: product.price,
      qty,
    });
    nav('/cart');
  }

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>

      {/* Breadcrumb */}
      <div style={{ backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-3 flex items-center gap-2"
          style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
          <Link to="/" className="no-underline hover:text-blue-600" style={{ color: 'var(--muted-foreground)' }}>Inicio</Link>
          <ChevronRight size={12} />
          <Link to="/catalog" className="no-underline hover:text-blue-600" style={{ color: 'var(--muted-foreground)' }}>Catálogo</Link>
          <ChevronRight size={12} />
          <span style={{ color: 'var(--foreground)', fontWeight: 600 }}>{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-12 lg:gap-16">

          {/* ── LEFT: Gallery ─────────────────────────────────── */}
          <div className="flex flex-col gap-4">
            {/* Main view */}
            <div
              className="relative rounded-3xl overflow-hidden flex items-center justify-center cursor-zoom-in"
              style={{
                backgroundColor: selectedColor === '#FFFFFF' ? '#F1F4FB'
                  : `linear-gradient(145deg, ${selectedColor}14 0%, ${selectedColor}06 100%)`,
                background: selectedColor === '#FFFFFF'
                  ? '#F1F4FB'
                  : `linear-gradient(145deg, ${selectedColor}18 0%, ${selectedColor}06 100%)`,
                minHeight: 480,
                border: '1px solid var(--border)',
                transition: 'background 0.4s ease',
              }}
              onClick={() => setZoomed(!zoomed)}
            >
              {/* Badge */}
              {product.badge && (
                <div className="absolute top-5 left-5 px-3 py-1.5 rounded-full"
                  style={{
                    fontSize: '0.68rem', fontWeight: 800,
                    backgroundColor: product.badge === 'Premium' ? '#07080D' : product.badge === 'Nuevo' ? '#166534' : '#2563EB',
                    color: '#FFFFFF', letterSpacing: '0.06em',
                  }}>
                  {product.badge.toUpperCase()}
                </div>
              )}

              {/* Type tag */}
              <div className="absolute top-5 right-5 px-2.5 py-1 rounded-lg"
                style={{ fontSize: '0.65rem', fontWeight: 700, backgroundColor: 'rgba(0,0,0,0.06)', color: 'var(--muted-foreground)' }}>
                {product.type}
              </div>

              {/* Zoom icon */}
              <div className="absolute bottom-5 right-5 w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
                <ZoomIn size={15} style={{ color: '#374151' }} />
              </div>

              <div style={{
                transform: zoomed ? 'scale(1.25)' : 'scale(1)',
                transition: 'transform 0.4s ease',
                padding: '40px 60px',
              }}>
                <PoloMockup
                  color={selectedColor}
                  material={product.material}
                  silhouette={product.silhouette}
                  view={activeView}
                  className="w-auto"
                  style={{ height: 360 } as any}
                />
              </div>

              {/* Color indicator */}
              <div className="absolute bottom-5 left-5 flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ backgroundColor: 'rgba(255,255,255,0.90)', backdropFilter: 'blur(8px)', boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }}>
                <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: selectedColor, borderColor: 'rgba(0,0,0,0.12)' }} />
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#374151' }}>{colorLabel}</span>
              </div>
            </div>

            {/* View selector thumbnails */}
            <div className="grid grid-cols-4 gap-3">
              {VIEWS.map((v) => (
                <button
                  key={v.key}
                  onClick={() => setActiveView(v.key)}
                  style={{
                    padding: '12px 8px',
                    borderRadius: 14,
                    border: activeView === v.key ? `2px solid #2563EB` : '1.5px solid var(--border)',
                    backgroundColor: activeView === v.key
                      ? (selectedColor === '#FFFFFF' ? '#F1F4FB' : `${selectedColor}12`)
                      : 'var(--card)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.2s',
                  }}
                >
                  <PoloMockup
                    color={selectedColor}
                    material={product.material}
                    silhouette={product.silhouette}
                    view={v.key}
                    className="w-12 h-auto"
                  />
                  <span style={{
                    fontSize: '0.62rem',
                    fontWeight: 600,
                    color: activeView === v.key ? '#2563EB' : 'var(--muted-foreground)',
                  }}>{v.label}</span>
                </button>
              ))}
            </div>

            {/* Material close-up */}
            <div className="rounded-2xl overflow-hidden flex items-center gap-5 p-5"
              style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
              <div className="w-16 h-16 rounded-xl flex-shrink-0 overflow-hidden" style={{ backgroundColor: `${selectedColor}18` }}>
                <PoloMockup color={selectedColor} material={product.material} silhouette={product.silhouette} view="front" className="w-full h-full" />
              </div>
              <div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: 'var(--foreground)', marginBottom: 3 }}>
                  {product.materialLabel}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', lineHeight: 1.6 }}>
                  {product.material === 'dryfit'     && 'Tejido técnico transpirable con microperforaciones. Ideal para actividad física intensa.'}
                  {product.material === 'microfibra'  && 'Fibras ultrafinas con acabado brillante. Ligereza máxima y gestión de humedad avanzada.'}
                  {product.material === 'pique'       && 'Tejido de punto con relieve elegante. El estándar del polo corporativo premium.'}
                  {product.material === 'peinado'     && 'Algodón de fibra larga con acabado suave al tacto. Confort durante todo el día.'}
                  {product.material === 'cotton'      && 'Algodón 100% natural, suave y transpirable. El clásico de siempre.'}
                  {product.material === 'jersey'      && 'Tejido liso con excelente drape. Urbano, moderno, cómodo.'}
                  {product.material === 'polydep'     && 'Poliéster deportivo ligero con excelente resistencia al desgaste.'}
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Product info ────────────────────────────── */}
          <div className="flex flex-col gap-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: product.type === 'Deportivo' ? '#DBEAFE' : product.type === 'Casual' ? '#DCFCE7' : '#EDE9FE',
                    color: product.type === 'Deportivo' ? '#1D4ED8' : product.type === 'Casual' ? '#166534' : '#6D28D9',
                  }}>
                  {product.type}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}>
                  {product.materialLabel}
                </span>
              </div>
              <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', letterSpacing: '-0.04em', color: 'var(--foreground)', lineHeight: 1.1, marginBottom: 8 }}>
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_,i) => <Star key={i} size={13} fill="#F59E0B" stroke="none" />)}
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--foreground)' }}>{product.rating}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>· {product.reviews} reseñas</span>
                <span style={{ fontSize: '0.75rem', color: '#16A34A', fontWeight: 600 }}>· En stock</span>
              </div>

              {/* Price */}
              <div className="flex items-end gap-3">
                <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '2.2rem', color: 'var(--foreground)', lineHeight: 1 }}>
                  S/ {product.price}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', paddingBottom: 4 }}>
                  por unidad · sin mínimo
                </span>
              </div>

              {/* Bulk pricing */}
              <div className="flex gap-2 mt-3 flex-wrap">
                {[
                  { label: '1–4',  min: 1,  max: 4 },
                  { label: '5–14', min: 5,  max: 14 },
                  { label: '15+',  min: 15, max: Infinity },
                ].map((t) => {
                  const active = qty >= t.min && qty <= t.max;
                  const tierPrice = volumeUnitPrice(product.price, t.min);
                  return (
                    <div key={t.label} className="px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                      style={{ backgroundColor: active ? '#DBEAFE' : 'var(--muted)', border: active ? '1px solid #93C5FD' : '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.68rem', color: active ? '#1D4ED8' : 'var(--muted-foreground)', fontWeight: active ? 700 : 400 }}>{t.label} uds:</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: active ? '#1D4ED8' : 'var(--foreground)' }}>S/ {tierPrice}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)', lineHeight: 1.75 }}>
              {product.description}
            </p>

            {/* Color selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--foreground)' }}>
                  Color: <span style={{ color: '#2563EB' }}>{colorLabel}</span>
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => setSelectedColor(c.hex)}
                    title={c.label}
                    style={{
                      width: 34, height: 34, borderRadius: '50%',
                      backgroundColor: c.hex,
                      border: selectedColor === c.hex ? '3px solid #2563EB' : '2px solid var(--border)',
                      cursor: 'pointer',
                      boxShadow: selectedColor === c.hex ? '0 0 0 2px rgba(37,99,235,0.25)' : 'none',
                      transform: selectedColor === c.hex ? 'scale(1.15)' : 'scale(1)',
                      transition: 'all 0.15s',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Size selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--foreground)' }}>
                  Talla: <span style={{ color: '#2563EB' }}>{selectedSize}</span>
                </span>
                <button
                  onClick={() => setShowSizeChart(!showSizeChart)}
                  style={{ fontSize: '0.72rem', fontWeight: 600, color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Ruler size={13} />
                  Guía de tallas
                </button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    style={{
                      padding: '8px 14px', borderRadius: 10,
                      border: selectedSize === s ? '2px solid #2563EB' : '1.5px solid var(--border)',
                      backgroundColor: selectedSize === s ? '#DBEAFE' : 'var(--card)',
                      color: selectedSize === s ? '#1D4ED8' : 'var(--foreground)',
                      fontSize: '0.8rem', fontWeight: selectedSize === s ? 700 : 500,
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Size chart */}
              {showSizeChart && (
                <div className="mt-4 rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                  <div className="px-4 py-3 flex items-center justify-between"
                    style={{ backgroundColor: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--foreground)' }}>Tabla de tallas (cm)</span>
                    <button onClick={() => setShowSizeChart(false)}
                      style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--muted)' }}>
                        {['Talla', 'Pecho', 'Largo', 'Hombros'].map(h => (
                          <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 700, color: 'var(--foreground)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_CHART.map((row, i) => (
                        <tr key={row.size} style={{ backgroundColor: row.size === selectedSize ? '#DBEAFE' : i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                          <td style={{ padding: '8px 12px', fontWeight: 700, color: row.size === selectedSize ? '#1D4ED8' : 'var(--foreground)', borderBottom: '1px solid var(--border)' }}>{row.size}</td>
                          <td style={{ padding: '8px 12px', color: 'var(--muted-foreground)', borderBottom: '1px solid var(--border)' }}>{row.chest}</td>
                          <td style={{ padding: '8px 12px', color: 'var(--muted-foreground)', borderBottom: '1px solid var(--border)' }}>{row.length}</td>
                          <td style={{ padding: '8px 12px', color: 'var(--muted-foreground)', borderBottom: '1px solid var(--border)' }}>{row.shoulder}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--foreground)' }}>Cantidad:</span>
              <div className="flex items-center rounded-xl overflow-hidden"
                style={{ border: '1.5px solid var(--border)' }}>
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-10 flex items-center justify-center transition-colors hover:bg-gray-50"
                  style={{ backgroundColor: 'var(--muted)', border: 'none', cursor: 'pointer', color: 'var(--foreground)', fontSize: '1.1rem' }}>
                  −
                </button>
                <span className="w-12 text-center"
                  style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--foreground)' }}>
                  {qty}
                </span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="w-10 h-10 flex items-center justify-center transition-colors hover:bg-gray-50"
                  style={{ backgroundColor: 'var(--muted)', border: 'none', cursor: 'pointer', color: 'var(--foreground)', fontSize: '1.1rem' }}>
                  +
                </button>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
                Total: <strong style={{ color: 'var(--foreground)' }}>S/ {lineTotal}</strong>
                {volumeDiscountPct(qty) > 0 && (
                  <span style={{ color: '#16A34A', fontWeight: 600 }}> · −{volumeDiscountPct(qty)}%</span>
                )}
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 800, fontSize: '1rem', border: 'none', cursor: 'pointer' }}
              >
                <Package size={18} />
                Agregar al carrito · S/ {lineTotal}
              </button>
              <Link
                to={`/configurator?product=${product.slug}&color=${encodeURIComponent(selectedColor)}`}
                className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl no-underline transition-all"
                style={{ backgroundColor: 'var(--card)', color: 'var(--foreground)', fontWeight: 700, fontSize: '0.95rem', border: '2px solid var(--border)' }}
              >
                <Palette size={17} />
                Personalizar este polo
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Truck size={14} />, line1: 'Entrega 3–5 días', line2: 'Todo Iquitos' },
                { icon: <Shield size={14} />, line1: 'Calidad garantizada', line2: 'O te devolvemos' },
                { icon: <RotateCcw size={14} />, line1: 'Cambios fáciles', line2: 'Sin preguntas' },
              ].map(({ icon, line1, line2 }) => (
                <div key={line1} className="flex flex-col items-center text-center gap-1.5 p-3 rounded-xl"
                  style={{ backgroundColor: 'var(--muted)', border: '1px solid var(--border)' }}>
                  <span style={{ color: '#2563EB' }}>{icon}</span>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--foreground)', lineHeight: 1.3 }}>{line1}</div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--muted-foreground)' }}>{line2}</div>
                </div>
              ))}
            </div>

            {/* Features */}
            <div className="flex flex-col gap-3">
              {product.features.map((f) => (
                <div key={f.title} className="flex items-start gap-3 p-4 rounded-xl"
                  style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#DBEAFE', color: '#2563EB' }}>
                    {FEATURE_ICONS[f.icon] ?? <Check size={18} />}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: 2 }}>{f.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabs: benefits / specs / sizes */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }}>
              <div className="flex gap-1 mb-4 p-1 rounded-xl" style={{ backgroundColor: 'var(--muted)' }}>
                {[['benefits','Beneficios'],['specs','Especificaciones'],['sizes','Tallas']] .map(([k, l]) => (
                  <button
                    key={k}
                    onClick={() => setTab(k as typeof tab)}
                    style={{
                      flex: 1, padding: '8px 12px', borderRadius: 10,
                      border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600,
                      backgroundColor: tab === k ? '#fff' : 'transparent',
                      color: tab === k ? '#07080D' : 'var(--muted-foreground)',
                      boxShadow: tab === k ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                      transition: 'all 0.15s',
                    }}
                  >{l}</button>
                ))}
              </div>

              {tab === 'benefits' && (
                <div className="flex flex-col gap-2">
                  {product.benefits.map((b) => (
                    <div key={b} className="flex items-start gap-2.5">
                      <CheckCircle size={14} style={{ color: '#16A34A', flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: '0.82rem', color: 'var(--foreground)', lineHeight: 1.5 }}>{b}</span>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'specs' && (
                <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                  {product.specs.map((s, i) => (
                    <div key={s.label} className="flex items-center px-4 py-3"
                      style={{ borderBottom: i < product.specs.length - 1 ? '1px solid var(--border)' : 'none', backgroundColor: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                      <span style={{ flex: '0 0 120px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)' }}>{s.label}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--foreground)' }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'sizes' && (
                <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                    <thead>
                      <tr>
                        {['Talla', 'Pecho (cm)', 'Largo (cm)', 'Hombros (cm)'].map(h => (
                          <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, color: 'var(--foreground)', backgroundColor: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_CHART.map((row, i) => (
                        <tr key={row.size}>
                          <td style={{ padding: '9px 14px', fontWeight: 700, color: 'var(--foreground)', backgroundColor: i%2===0?'var(--card)':'var(--background)', borderBottom: '1px solid var(--border)' }}>{row.size}</td>
                          <td style={{ padding: '9px 14px', color: 'var(--muted-foreground)', backgroundColor: i%2===0?'var(--card)':'var(--background)', borderBottom: '1px solid var(--border)' }}>{row.chest}</td>
                          <td style={{ padding: '9px 14px', color: 'var(--muted-foreground)', backgroundColor: i%2===0?'var(--card)':'var(--background)', borderBottom: '1px solid var(--border)' }}>{row.length}</td>
                          <td style={{ padding: '9px 14px', color: 'var(--muted-foreground)', backgroundColor: i%2===0?'var(--card)':'var(--background)', borderBottom: '1px solid var(--border)' }}>{row.shoulder}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Related products ───────────────────────────────── */}
        {product.related.length > 0 && (
          <div style={{ marginTop: 64, paddingTop: 48, borderTop: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-10">
              <div>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'var(--muted-foreground)', marginBottom: 4 }}>TAMBIÉN TE PUEDE GUSTAR</p>
                <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.5rem', letterSpacing: '-0.04em', color: 'var(--foreground)' }}>
                  Otros modelos
                </h2>
              </div>
              <Link to="/catalog" className="flex items-center gap-1 no-underline" style={{ fontSize: '0.82rem', fontWeight: 600, color: '#2563EB' }}>
                Ver catálogo <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {product.related.map((rel) => (
                <Link key={rel.slug} to={`/product/${rel.slug}`}
                  className="group no-underline rounded-2xl overflow-hidden"
                  style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', transition: 'all 0.25s ease' }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 30px rgba(0,0,0,0.10)';
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.boxShadow = '';
                    (e.currentTarget as HTMLElement).style.transform = '';
                  }}>
                  <div className="flex items-center justify-center py-8"
                    style={{
                      background: rel.defaultColor === '#FFFFFF' ? '#F1F4FB'
                        : `linear-gradient(145deg, ${rel.defaultColor}14 0%, ${rel.defaultColor}06 100%)`,
                      minHeight: 200
                    }}>
                    <PoloMockup color={rel.defaultColor} material={rel.material} silhouette={rel.silhouette} view="front" className="w-32 h-auto" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.95rem', color: 'var(--foreground)', marginBottom: 2 }}>{rel.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{rel.type} · {rel.materialLabel}</div>
                      </div>
                      <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.05rem', color: 'var(--foreground)' }}>S/ {rel.price}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      {[...Array(5)].map((_,j) => <Star key={j} size={10} fill="#F59E0B" stroke="none" />)}
                      <span style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)', marginLeft: 2 }}>4.9</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
