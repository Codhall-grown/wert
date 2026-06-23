import React, { useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight, Star, Shield, Palette, Award, ChevronRight, Check,
  Quote, Zap, Clock, Package, Truck, CheckCircle, Scissors, Sparkles,
  MapPin, Phone, Instagram, Facebook,
} from 'lucide-react';
import { PoloMockup } from './PoloMockup';

const HERO_COLORS = ['#2563EB','#DC2626','#166534','#0A0B0F','#7C3AED','#EA580C'];

const CATEGORIES = [
  {
    name: 'Deportivo',
    sub: 'Alto rendimiento',
    materials: ['Dry Fit', 'Microfibra', 'Poliéster'],
    img: 'https://images.unsplash.com/photo-1546957221-37816b007052?w=700&h=900&fit=crop&auto=format',
    color: '#1D4ED8',
    silhouette: 'athletic' as const,
    mat: 'dryfit' as const,
    hex: '#1E40AF',
    desc: 'Transpirables, ligeros, diseñados para el movimiento',
  },
  {
    name: 'Casual',
    sub: 'Comodidad diaria',
    materials: ['Algodón', 'Jersey', 'Peinado'],
    img: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=700&h=900&fit=crop&auto=format',
    color: '#166534',
    silhouette: 'polo' as const,
    mat: 'cotton' as const,
    hex: '#15803D',
    desc: 'Suaves, cómodos, perfectos para el día a día',
  },
  {
    name: 'Corporativo',
    sub: 'Elegancia profesional',
    materials: ['Piqué Premium'],
    img: 'https://images.unsplash.com/photo-1714317438040-0e8584215699?w=700&h=900&fit=crop&auto=format',
    color: '#1E293B',
    silhouette: 'corporate' as const,
    mat: 'pique' as const,
    hex: '#1E293B',
    desc: 'Acabado premium, cuello estructurado, presencia ejecutiva',
  },
];

const PROCESS_STEPS = [
  {
    n: '01',
    title: 'Diseñas tu polo',
    desc: 'Elige modelo, material, color y agrega tu logo o texto. Visualiza el resultado en tiempo real.',
    icon: <Palette size={22} />,
    color: '#2563EB',
    bg: '#DBEAFE',
  },
  {
    n: '02',
    title: 'Lo fabricamos',
    desc: 'Nuestro equipo imprime y confecciona tu diseño con materiales de alta calidad en Iquitos.',
    icon: <Scissors size={22} />,
    color: '#7C3AED',
    bg: '#EDE9FE',
  },
  {
    n: '03',
    title: 'Control de calidad',
    desc: 'Revisamos cada polo: costuras, impresión, colores. Solo enviamos lo que cumple nuestros estándares.',
    icon: <CheckCircle size={22} />,
    color: '#0891B2',
    bg: '#CFFAFE',
  },
  {
    n: '04',
    title: 'Delivery en Iquitos',
    desc: 'Entrega a domicilio en Iquitos, Punchana, Belén y San Juan Bautista. 3–5 días hábiles.',
    icon: <Truck size={22} />,
    color: '#CA8A04',
    bg: '#FEF9C3',
  },
  {
    n: '05',
    title: 'Recibes tu pedido',
    desc: 'Tus polos llegan empaquetados, listos para usar o repartir a tu equipo.',
    icon: <Package size={22} />,
    color: '#16A34A',
    bg: '#DCFCE7',
  },
];

const FEATURED = [
  { id: 'athletic-pro', name: 'Athletic Pro',    type: 'Deportivo',   mat: 'dryfit'     as const, sil: 'athletic'  as const, hex: '#1E40AF', price: 89,  badge: 'Más vendido' },
  { id: 'urban-classic', name: 'Urban Classic',  type: 'Casual',      mat: 'peinado'    as const, sil: 'polo'      as const, hex: '#15803D', price: 79,  badge: 'Nuevo' },
  { id: 'executive-elite', name: 'Executive Elite',type: 'Corporativo', mat: 'pique'      as const, sil: 'corporate' as const, hex: '#1E293B', price: 109, badge: 'Premium' },
  { id: 'speed-runner', name: 'Speed Runner',   type: 'Deportivo',   mat: 'microfibra' as const, sil: 'athletic'  as const, hex: '#DC2626', price: 95,  badge: null },
];

const LIFESTYLE = [
  {
    img: 'https://images.unsplash.com/photo-1652107945878-73afa1eba6ad?w=600&h=700&fit=crop&auto=format',
    label: 'Club Deportivo',
    tag: '15 polos · Dry Fit',
    accent: '#2563EB',
  },
  {
    img: 'https://images.unsplash.com/photo-1686226866401-b7497ed942f7?w=600&h=800&fit=crop&auto=format',
    label: 'Equipo de trabajo',
    tag: '8 polos · Algodón',
    accent: '#16A34A',
  },
  {
    img: 'https://images.unsplash.com/photo-1725003062304-b1e4c6ff8b3a?w=600&h=700&fit=crop&auto=format',
    label: 'Personal corporativo',
    tag: '20 polos · Piqué',
    accent: '#7C3AED',
  },
  {
    img: 'https://images.unsplash.com/photo-1720716428894-37cc3642deec?w=600&h=700&fit=crop&auto=format',
    label: 'Equipo juvenil',
    tag: '12 polos · Microfibra',
    accent: '#EA580C',
  },
];

const TESTIMONIALS = [
  {
    name: 'Carlos Díaz',
    role: 'Capitán · Club Loreto FC',
    rating: 5,
    text: 'Encargamos 20 polos para nuestro equipo. La calidad del Dry Fit es increíble. Perfectos para los entrenamientos bajo el sol de Iquitos.',
    avatar: '#1E40AF',
    initial: 'C',
    orders: 3,
    location: 'Iquitos',
  },
  {
    name: 'María Quispe',
    role: 'Gerente de Marketing · Empresa XYZ',
    rating: 5,
    text: 'Los polos corporativos quedaron impecables. El Piqué Premium se ve muy elegante con nuestro logo bordado. Totalmente recomendado.',
    avatar: '#166534',
    initial: 'M',
    orders: 4,
    location: 'Punchana',
  },
  {
    name: 'Juan Vargas',
    role: 'Emprendedor · Vargas Store',
    rating: 5,
    text: 'El configurador es una maravilla. Pude ver exactamente cómo quedaría mi diseño. Llegó en 4 días a San Juan Bautista, perfectamente empacado.',
    avatar: '#7C3AED',
    initial: 'J',
    orders: 2,
    location: 'San Juan Bautista',
  },
];

const PAYMENT_METHODS = [
  { label: 'Yape',          color: '#8B2FC9', bg: '#F3E8FF', abbr: 'Y',  desc: 'Pago al instante' },
  { label: 'Plin',          color: '#0066CC', bg: '#DBEAFE', abbr: 'P',  desc: 'Rápido y seguro' },
  { label: 'Efectivo',      color: '#16A34A', bg: '#DCFCE7', abbr: 'S/', desc: 'Al recibir' },
  { label: 'Visa',          color: '#1A1F71', bg: '#EEF2FF', abbr: 'V',  desc: 'Tarjeta débito/crédito' },
  { label: 'Mastercard',    color: '#EB001B', bg: '#FEE2E2', abbr: 'MC', desc: 'Tarjeta débito/crédito' },
  { label: 'Transferencia', color: '#374151', bg: '#F3F4F6', abbr: 'TB', desc: 'Cualquier banco' },
];

const BRANDS = [
  { label: 'Yape', color: '#8B2FC9' },
  { label: 'Plin', color: '#0066CC' },
  { label: 'Visa', color: '#1A1F71' },
  { label: 'Mastercard', color: '#EB001B' },
  { label: 'BCP', color: '#00529B' },
];

export function HomePage() {
  const [heroColor, setHeroColor] = useState('#2563EB');

  return (
    <main style={{ backgroundColor: 'var(--background)' }}>

      {/* ── HERO ──────────────────────────────────────────────────── */}
      <section
        style={{
          background: 'linear-gradient(145deg, #07080D 0%, #0F1729 55%, #0A1020 100%)',
          minHeight: '96vh',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.035) 1px, transparent 0)',
            backgroundSize: '44px 44px',
          }}
        />
        <div
          className="absolute"
          style={{
            top: '15%', left: '55%', transform: 'translateX(-50%)',
            width: 700, height: 700,
            background: `radial-gradient(circle, ${heroColor}22 0%, transparent 68%)`,
            transition: 'background 0.8s ease',
            pointerEvents: 'none',
          }}
        />
        <div className="absolute bottom-0 left-0 right-0 h-40"
          style={{ background: 'linear-gradient(to top, rgba(7,8,13,0.5), transparent)' }} />

        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 pt-16 pb-24 lg:pt-24 grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          <div className="flex flex-col gap-7">
            <div className="inline-flex self-start items-center gap-2 px-4 py-2 rounded-full"
              style={{ backgroundColor: 'rgba(37,99,235,0.14)', border: '1px solid rgba(37,99,235,0.28)' }}>
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#93C5FD', letterSpacing: '0.08em' }}>
                PERSONALIZACIÓN PREMIUM · IQUITOS, PERÚ
              </span>
            </div>

            <h1 style={{
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(3rem, 7vw, 5.5rem)',
              color: '#FFFFFF',
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
            }}>
              Diseña tu<br />
              <span style={{ color: heroColor, transition: 'color 0.5s' }}>polo ideal</span><br />
              desde cero
            </h1>

            <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.58)', lineHeight: 1.75, maxWidth: 440 }}>
              Elige material, color, corte y agrega tu logo. Visualiza en 3D antes de ordenar.
              Entrega en toda Iquitos en 3–5 días hábiles.
            </p>

            <div>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.38)', letterSpacing: '0.07em', marginBottom: 8 }}>
                ELIGE UN COLOR
              </p>
              <div className="flex gap-2.5 flex-wrap">
                {HERO_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setHeroColor(c)}
                    style={{
                      width: 28, height: 28, borderRadius: '50%', backgroundColor: c,
                      border: heroColor === c ? '3px solid white' : '2px solid rgba(255,255,255,0.15)',
                      cursor: 'pointer',
                      boxShadow: heroColor === c ? `0 0 0 2px ${c}88` : 'none',
                      transform: heroColor === c ? 'scale(1.2)' : 'scale(1)',
                      transition: 'all 0.15s',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/configurator"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl no-underline transition-all hover:scale-105 active:scale-95"
                style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: '0.95rem' }}
              >
                <Palette size={17} />
                Personalizar ahora
              </Link>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl no-underline transition-all hover:bg-white/10"
                style={{ backgroundColor: 'rgba(255,255,255,0.07)', color: '#FFFFFF', fontWeight: 600, fontSize: '0.95rem', border: '1px solid rgba(255,255,255,0.12)' }}
              >
                Ver catálogo <ChevronRight size={16} />
              </Link>
            </div>

            <div className="flex gap-8 pt-2">
              {[['12k+','Clientes'],['50+','Modelos'],['3–5d','Entrega'],['4.9★','Calificación']].map(([n,l]) => (
                <div key={l}>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.45rem', color: '#FFFFFF', lineHeight: 1.1 }}>{n}</div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.42)', fontWeight: 500, marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex justify-center items-center">
            <div className="absolute" style={{
              width: 440, height: 440, borderRadius: '50%',
              background: `radial-gradient(circle, ${heroColor}18 30%, transparent 70%)`,
              transition: 'background 0.8s ease',
            }} />
            <div className="relative" style={{ width: 340 }}>
              <PoloMockup
                color={heroColor}
                material="dryfit"
                silhouette="athletic"
                view="front"
                className="w-full h-auto"
              />
              <div className="absolute -left-10 top-24 px-4 py-3 rounded-2xl shadow-2xl"
                style={{ backgroundColor: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(16px)', minWidth: 130 }}>
                <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#94A3B8', letterSpacing: '0.06em', marginBottom: 3 }}>MATERIAL</div>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#07080D' }}>Dry Fit Pro</div>
                <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: 1 }}>Transpirable</div>
              </div>
              <div className="absolute -right-8 top-40 px-4 py-3 rounded-2xl shadow-2xl"
                style={{ backgroundColor: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(16px)' }}>
                <div className="flex items-center gap-1 mb-1">
                  {[...Array(5)].map((_,i) => <Star key={i} size={10} fill="#F59E0B" stroke="none" />)}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#07080D' }}>4.9 / 5</div>
                <div style={{ fontSize: '0.7rem', color: '#64748B' }}>1,240 reseñas</div>
              </div>
              <div className="absolute -right-4 bottom-28 px-4 py-3 rounded-2xl shadow-2xl"
                style={{ backgroundColor: '#2563EB', minWidth: 110 }}>
                <div style={{ fontSize: '0.62rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.06em', marginBottom: 3 }}>DESDE</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.3rem', fontWeight: 900, color: '#FFFFFF' }}>S/ 65</div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <div className="max-w-7xl mx-auto px-5 lg:px-8 py-4 flex flex-wrap items-center justify-center gap-6 lg:gap-12">
            {[
              { icon: Shield, label: 'Pago seguro', desc: 'Yape · Plin · Visa' },
              { icon: Clock,  label: 'Entrega rápida', desc: '3–5 días hábiles' },
              { icon: Award,  label: 'Calidad garantizada', desc: 'Telas certificadas' },
              { icon: Package, label: 'Sin mínimos', desc: 'Desde 1 unidad' },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-2.5">
                <Icon size={16} style={{ color: 'rgba(255,255,255,0.45)' }} />
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.75)', lineHeight: 1.2 }}>{label}</div>
                  <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'var(--muted-foreground)', marginBottom: 6 }}>COLECCIONES</p>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.04em', color: 'var(--foreground)', lineHeight: 1.05 }}>
              Tres líneas,<br />una calidad
            </h2>
          </div>
          <Link to="/catalog" className="hidden md:flex items-center gap-1 no-underline" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2563EB' }}>
            Ver todo el catálogo <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/catalog?type=${cat.name.toLowerCase()}`}
              className="group relative overflow-hidden rounded-3xl no-underline"
              style={{ height: 500, display: 'block', transition: 'transform 0.3s ease' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px) scale(1.01)')}
              onMouseLeave={e => (e.currentTarget.style.transform = '')}
            >
              <img src={cat.img} alt={cat.name} className="absolute inset-0 w-full h-full object-cover"
                style={{ transition: 'transform 0.6s ease' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.06)')}
                onMouseLeave={e => (e.currentTarget.style.transform = '')} />
              <div className="absolute inset-0"
                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.10) 55%, transparent 100%)' }} />

              {/* Polo mockup */}
              <div className="absolute top-8 right-5 opacity-90 drop-shadow-2xl">
                <PoloMockup color={cat.hex} material={cat.mat} silhouette={cat.silhouette} view="front" className="w-28 h-auto" />
              </div>

              {/* Material tags */}
              <div className="absolute top-6 left-6 flex flex-col gap-1.5">
                {cat.materials.map((m) => (
                  <span key={m} className="px-2.5 py-1 rounded-full"
                    style={{ fontSize: '0.65rem', fontWeight: 700, backgroundColor: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(8px)', color: '#FFFFFF', letterSpacing: '0.04em' }}>
                    {m}
                  </span>
                ))}
              </div>

              <div className="absolute bottom-0 left-0 p-7">
                <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.08em', marginBottom: 4 }}>
                  {cat.sub.toUpperCase()}
                </p>
                <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '2.2rem', color: '#FFFFFF', lineHeight: 1, marginBottom: 6 }}>
                  {cat.name}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)', marginBottom: 14, lineHeight: 1.5 }}>
                  {cat.desc}
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl"
                  style={{ backgroundColor: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.22)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#FFFFFF' }}>Explorar</span>
                  <ArrowRight size={13} color="#FFFFFF" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── LIFESTYLE PHOTOS ──────────────────────────────────────── */}
      <section style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-24">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'var(--muted-foreground)', marginBottom: 6 }}>CASOS DE ÉXITO</p>
              <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.04em', color: 'var(--foreground)', lineHeight: 1.05 }}>
                Ellos ya confían<br />en PoloCraft
              </h2>
            </div>
            <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full"
              style={{ backgroundColor: '#DCFCE7', border: '1px solid #BBF7D0' }}>
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#166534' }}>+200 pedidos este mes</span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {LIFESTYLE.map((item, i) => (
              <div key={i} className="relative overflow-hidden rounded-2xl group"
                style={{ height: i % 2 === 0 ? 320 : 260, transition: 'transform 0.3s ease' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.02)')}
                onMouseLeave={e => (e.currentTarget.style.transform = '')}>
                <img src={item.img} alt={item.label}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ transition: 'transform 0.5s ease' }} />
                <div className="absolute inset-0"
                  style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 55%)' }} />
                <div className="absolute bottom-0 left-0 p-4">
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#fff', marginBottom: 3 }}>
                    {item.label}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: `${item.accent}22`, border: `1px solid ${item.accent}44` }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#fff' }}>{item.tag}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Mini stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-10">
            {[
              { n: '12,000+', l: 'Clientes satisfechos', color: '#2563EB' },
              { n: '95%',     l: 'Índice de satisfacción', color: '#16A34A' },
              { n: '3–5 días', l: 'Tiempo de entrega promedio', color: '#7C3AED' },
              { n: '100%',    l: 'Pago seguro garantizado', color: '#CA8A04' },
            ].map(item => (
              <div key={item.l} className="flex flex-col items-center text-center p-5 rounded-2xl"
                style={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)' }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.8rem', color: item.color, lineHeight: 1, marginBottom: 4 }}>
                  {item.n}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', lineHeight: 1.4 }}>{item.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS — 5 STEPS ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-24">
        <div className="text-center mb-16">
          <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'var(--muted-foreground)', marginBottom: 6 }}>PROCESO</p>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2rem, 4vw, 2.8rem)', letterSpacing: '-0.04em', color: 'var(--foreground)' }}>
            De tu idea a tu puerta
          </h2>
          <p style={{ fontSize: '0.95rem', color: 'var(--muted-foreground)', marginTop: 8, maxWidth: 500, margin: '8px auto 0' }}>
            Un proceso transparente y confiable, 100% local en Iquitos
          </p>
        </div>

        <div className="relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-9 left-0 right-0 h-0.5"
            style={{ backgroundColor: 'var(--border)', zIndex: 0, left: '10%', right: '10%' }} />
          <div className="hidden lg:block absolute top-9 h-0.5"
            style={{ backgroundColor: '#2563EB', zIndex: 1, left: '10%', width: '45%', opacity: 0.4 }} />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {PROCESS_STEPS.map((s, i) => (
              <div key={s.n} className="relative flex flex-col items-center text-center gap-4">
                {/* Connector arrow on mobile */}
                {i < PROCESS_STEPS.length - 1 && (
                  <div className="md:hidden absolute -bottom-4 left-1/2 -translate-x-1/2"
                    style={{ color: 'var(--muted-foreground)', fontSize: '1.2rem' }}>↓</div>
                )}
                <div className="relative z-10 w-[72px] h-[72px] rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: s.bg, border: `2px solid ${s.color}28` }}>
                  <span style={{ color: s.color }}>{s.icon}</span>
                  <div className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black"
                    style={{ backgroundColor: s.color, color: '#fff', fontSize: '0.6rem' }}>
                    {s.n.replace('0', '')}
                  </div>
                </div>
                <div>
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '0.9rem', color: 'var(--foreground)', marginBottom: 6 }}>
                    {s.title}
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', lineHeight: 1.65 }}>
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA below process */}
        <div className="flex justify-center mt-14">
          <Link to="/configurator"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl no-underline hover:scale-105 transition-transform"
            style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: '0.95rem' }}>
            <Sparkles size={17} />
            Empezar a diseñar
          </Link>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ────────────────────────────────────── */}
      <section style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-24">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'var(--muted-foreground)', marginBottom: 6 }}>DESTACADOS</p>
              <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2rem, 4vw, 2.8rem)', letterSpacing: '-0.04em', color: 'var(--foreground)' }}>
                Los más personalizados
              </h2>
            </div>
            <Link to="/catalog" className="hidden md:flex items-center gap-1 no-underline" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2563EB' }}>
              Ver todos <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURED.map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                className="group no-underline rounded-3xl overflow-hidden"
                style={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  transition: 'all 0.25s ease',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(0,0,0,0.12)';
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '';
                  (e.currentTarget as HTMLElement).style.transform = '';
                }}
              >
                <div className="relative flex justify-center items-center py-8"
                  style={{
                    background: p.hex === '#FFFFFF' ? '#F1F4FB'
                      : `linear-gradient(145deg, ${p.hex}14 0%, ${p.hex}06 100%)`,
                    minHeight: 240
                  }}>
                  <PoloMockup color={p.hex} material={p.mat} silhouette={p.sil} view="front" className="w-40 h-auto" />
                  {p.badge && (
                    <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full"
                      style={{
                        fontSize: '0.62rem', fontWeight: 800,
                        backgroundColor: p.badge === 'Premium' ? '#07080D' : p.badge === 'Nuevo' ? '#166534' : '#2563EB',
                        color: '#FFFFFF', letterSpacing: '0.05em',
                      }}>
                      {p.badge.toUpperCase()}
                    </span>
                  )}
                  <span className="absolute top-4 right-4 px-2 py-1 rounded-lg"
                    style={{ fontSize: '0.62rem', fontWeight: 700, backgroundColor: 'rgba(0,0,0,0.06)', color: 'var(--muted-foreground)' }}>
                    {p.type}
                  </span>
                </div>
                <div className="p-5">
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.95rem', color: 'var(--foreground)', marginBottom: 3 }}>
                    {p.name}
                  </h3>
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_,j) => <Star key={j} size={10} fill="#F59E0B" stroke="none" />)}
                    <span style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)', marginLeft: 2 }}>4.9</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.1rem', color: 'var(--foreground)' }}>
                      S/ {p.price}
                    </span>
                    <span
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all group-hover:bg-[#2563EB] group-hover:text-white"
                      style={{ fontSize: '0.72rem', fontWeight: 700, backgroundColor: 'var(--muted)', color: 'var(--foreground)' }}
                    >
                      <Palette size={11} />
                      Diseñar
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────── */}
      <section>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-24">
          <div className="text-center mb-14">
            <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'var(--muted-foreground)', marginBottom: 6 }}>TESTIMONIOS</p>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2rem, 4vw, 2.8rem)', letterSpacing: '-0.04em', color: 'var(--foreground)' }}>
              Lo que dicen nuestros clientes
            </h2>
            <div className="flex justify-center items-center gap-2 mt-4">
              {[...Array(5)].map((_,i) => <Star key={i} size={18} fill="#F59E0B" stroke="none" />)}
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--foreground)', marginLeft: 6 }}>4.9/5</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)' }}>· 1,240 reseñas verificadas</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="p-7 rounded-3xl flex flex-col gap-5"
                style={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  boxShadow: '0 2px 20px rgba(0,0,0,0.04)',
                }}>
                <div className="flex items-center gap-1 mb-1">
                  {[...Array(t.rating)].map((_,j) => <Star key={j} size={13} fill="#F59E0B" stroke="none" />)}
                </div>
                <Quote size={24} style={{ color: '#2563EB', opacity: 0.3, marginTop: -8 }} />
                <p style={{ fontSize: '0.9rem', color: 'var(--foreground)', lineHeight: 1.78, flex: 1 }}>
                  "{t.text}"
                </p>
                <div className="flex items-center gap-3 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: t.avatar + '22', color: t.avatar }}>
                    <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1rem' }}>
                      {t.initial}
                    </span>
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.875rem', color: 'var(--foreground)' }}>{t.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)' }}>{t.role}</div>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded-lg"
                    style={{ backgroundColor: 'var(--muted)' }}>
                    <MapPin size={10} style={{ color: 'var(--muted-foreground)' }} />
                    <span style={{ fontSize: '0.65rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>{t.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PAYMENT METHODS ──────────────────────────────────────── */}
      <section style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-5xl mx-auto px-5 lg:px-8 py-16">
          <div className="text-center mb-10">
            <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'var(--muted-foreground)', marginBottom: 6 }}>MÉTODOS DE PAGO</p>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.8rem', letterSpacing: '-0.04em', color: 'var(--foreground)' }}>
              Paga como prefieras
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {PAYMENT_METHODS.map((pm) => (
              <div key={pm.label} className="flex flex-col items-center gap-2.5 p-4 rounded-2xl text-center"
                style={{ backgroundColor: pm.bg, border: `1px solid ${pm.color}18` }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: pm.color, color: '#fff' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 900 }}>{pm.abbr}</span>
                </div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.82rem', color: 'var(--foreground)' }}>{pm.label}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--muted-foreground)', lineHeight: 1.4 }}>{pm.desc}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 mt-8">
            <Shield size={14} style={{ color: '#16A34A' }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
              Todos los pagos están protegidos con cifrado SSL de 256 bits
            </span>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────── */}
      <section className="px-5 lg:px-8 py-20">
        <div
          className="max-w-7xl mx-auto rounded-3xl overflow-hidden relative"
          style={{ background: 'linear-gradient(135deg, #07080D 0%, #0E2254 50%, #07080D 100%)', minHeight: 320 }}
        >
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)',
            backgroundSize: '36px 36px',
          }} />
          <div className="absolute right-0 top-0 bottom-0 w-80 opacity-20">
            <PoloMockup color="#3B82F6" material="pique" silhouette="corporate" view="front" className="h-full w-auto" />
          </div>
          <div className="relative px-10 lg:px-16 py-16 max-w-2xl">
            <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.10em', color: 'rgba(255,255,255,0.45)', marginBottom: 12 }}>EMPIEZA HOY</p>
            <h2 style={{
              fontFamily: "'Outfit', sans-serif", fontWeight: 900,
              fontSize: 'clamp(2.2rem, 5vw, 3.2rem)',
              color: '#FFFFFF', letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: 16,
            }}>
              ¿Listo para crear<br />algo increíble?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '1rem', marginBottom: 32, lineHeight: 1.6 }}>
              Sin mínimos de compra. Producción express disponible.<br />
              Delivery en Iquitos, Punchana, Belén y San Juan Bautista.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/configurator"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl no-underline transition-all hover:scale-105"
                style={{ backgroundColor: '#FFFFFF', color: '#07080D', fontWeight: 800, fontSize: '0.95rem' }}>
                <Palette size={17} />
                Diseñar mi polo
              </Link>
              <Link to="/catalog"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl no-underline transition-all"
                style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFFFFF', fontWeight: 600, fontSize: '0.95rem', border: '1px solid rgba(255,255,255,0.15)' }}>
                Ver catálogo <ChevronRight size={16} />
              </Link>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap gap-5 mt-8">
              {[
                { icon: <Check size={12}/>, text: 'Sin mínimos de compra' },
                { icon: <Check size={12}/>, text: 'Entrega en 3–5 días' },
                { icon: <Check size={12}/>, text: 'Calidad garantizada' },
              ].map((t) => (
                <div key={t.text} className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(37,99,235,0.3)', color: '#93C5FD' }}>
                    {t.icon}
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.55)' }}>{t.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────── */}
      <footer style={{ backgroundColor: '#07080D', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-16 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#2563EB' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2 L20 7 L20 17 L12 22 L4 17 L4 7 Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M12 7 L16 9.5 L16 14.5 L12 17 L8 14.5 L8 9.5 Z" fill="white" opacity="0.6" />
                  </svg>
                </div>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.15rem', color: '#FFFFFF', letterSpacing: '-0.03em' }}>PoloCraft</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.75, maxWidth: 300 }}>
                Plataforma de personalización y venta de polos premium en Iquitos, Perú.
                Calidad garantizada, diseño en tiempo real.
              </p>
              <div className="flex items-center gap-1.5 mt-4">
                <MapPin size={13} style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
                <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)' }}>Iquitos, Loreto, Perú</span>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <Phone size={13} style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
                <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)' }}>+51 965 123 456 (WhatsApp)</span>
              </div>
              <div className="flex gap-3 flex-wrap mt-6">
                {BRANDS.map((b) => (
                  <div key={b.label} className="px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                    style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}>
                    <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: b.color }}>
                      <span style={{ fontSize: '0.44rem', fontWeight: 900, color: '#fff' }}>{b.label.charAt(0)}</span>
                    </div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'rgba(255,255,255,0.55)' }}>{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#FFFFFF', marginBottom: 16 }}>PRODUCTOS</h4>
              {['Polos Deportivos', 'Polos Casuales', 'Polos Corporativos', 'Configurador 3D', 'Pedidos al por mayor'].map(l => (
                <div key={l} style={{ marginBottom: 10 }}>
                  <Link to="/catalog" className="no-underline" style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.45)' }}>{l}</Link>
                </div>
              ))}
            </div>

            <div>
              <h4 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#FFFFFF', marginBottom: 16 }}>EMPRESA</h4>
              {['Acerca de nosotros', 'Cómo funciona', 'Política de calidad', 'Devoluciones', 'Contacto'].map(l => (
                <div key={l} style={{ marginBottom: 10 }}>
                  <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.45)', cursor: 'pointer' }}>{l}</span>
                </div>
              ))}
              <div className="flex gap-3 mt-6">
                {[<Instagram size={16} />, <Facebook size={16} />].map((ic, i) => (
                  <div key={i} className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)' }}>
                    {ic}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8"
            style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.28)' }}>
              © 2026 PoloCraft · Iquitos, Perú · Todos los derechos reservados
            </p>
            <div className="flex items-center gap-2">
              <Shield size={12} style={{ color: 'rgba(255,255,255,0.28)' }} />
              <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.28)' }}>
                Pago 100% seguro · SSL 256-bit
              </span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
