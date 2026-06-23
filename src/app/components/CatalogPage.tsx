import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { PoloMockup, MaterialType } from './PoloMockup';
import {
  getCategories,
  getMaterials,
  getCatalogProducts,
  type CategoryRow,
  type MaterialRow,
  type CatalogProduct,
} from '../lib/catalog';
import { CatalogLoading, CatalogError, CatalogEmpty } from './CatalogStates';

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type');

  // ── Datos dinámicos desde Supabase ──
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [materials, setMaterials] = useState<MaterialRow[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, mats, prods] = await Promise.all([
        getCategories(),
        getMaterials(),
        getCatalogProducts(),
      ]);
      setCategories(cats);
      setMaterials(mats);
      setProducts(prods);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido al cargar el catálogo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ── Mapas derivados (mantienen la forma usada por el JSX original) ──
  const MATERIAL_INFO = useMemo(() => {
    const m: Record<string, MaterialRow> = {};
    materials.forEach((mat) => {
      m[mat.slug] = mat;
    });
    return m;
  }, [materials]);

  const CAT_LABELS = useMemo(() => {
    const m: Record<string, string> = {};
    categories.forEach((c) => {
      m[c.slug] = c.name;
    });
    return m;
  }, [categories]);

  const CAT_ACCENTS = useMemo(() => {
    const m: Record<string, { bg: string; color: string }> = {};
    categories.forEach((c) => {
      m[c.slug] = { bg: c.accentBg, color: c.accentColor };
    });
    return m;
  }, [categories]);

  const normalizeCat = useCallback(
    (v: string | null): string | null =>
      v && Object.prototype.hasOwnProperty.call(CAT_LABELS, v) ? v : null,
    [CAT_LABELS],
  );

  // ── Filtros ──
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [activeMat, setActiveMat] = useState<MaterialType | null>(null);

  // Sincroniza el filtro de categoría cuando llega ?type= (p. ej. desde el inicio),
  // una vez que las categorías ya están cargadas.
  useEffect(() => {
    setActiveCat(normalizeCat(typeParam));
  }, [typeParam, normalizeCat]);

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        if (activeCat && p.category !== activeCat) return false;
        if (activeMat && p.material !== activeMat) return false;
        if (search) {
          const q = search.toLowerCase();
          const matLabel = MATERIAL_INFO[p.material]?.label ?? '';
          if (
            !p.name.toLowerCase().includes(q) &&
            !p.material.toLowerCase().includes(q) &&
            !matLabel.toLowerCase().includes(q)
          )
            return false;
        }
        return true;
      }),
    [products, activeCat, activeMat, search, MATERIAL_INFO],
  );

  // ── Estados de carga / error ──
  if (loading) {
    return (
      <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>
        <CatalogLoading label="Cargando catálogo…" />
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

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>

      {/* ── Header ── */}
      <div style={{ backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
          <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--muted-foreground)', marginBottom: 5 }}>CATÁLOGO</p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 'clamp(2rem, 5vw, 3rem)', letterSpacing: '-0.04em', color: 'var(--foreground)', lineHeight: 1 }}>
              Todos los modelos
            </h1>
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar polo o material…"
                style={{
                  paddingLeft: 36, paddingRight: 14, paddingTop: 10, paddingBottom: 10,
                  borderRadius: 12, border: '1.5px solid var(--border)',
                  backgroundColor: 'var(--input-background)',
                  fontSize: '0.85rem', color: 'var(--foreground)',
                  outline: 'none', width: 240, fontFamily: "'Inter', sans-serif",
                }}
              />
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 flex-wrap">
            {[['all', 'Todos', products.length] as [string, string, number], ...categories.map((c) => [c.slug, c.name, products.filter(p => p.category === c.slug).length] as [string, string, number])].map(([k, v, count]) => {
              const isAll = k === 'all';
              const active = isAll ? !activeCat : activeCat === k;
              const acc = isAll ? { bg: 'var(--foreground)', color: 'var(--primary-foreground)' } : (CAT_ACCENTS[k] ?? { bg: 'var(--muted)', color: 'var(--foreground)' });
              return (
                <button key={k}
                  onClick={() => setActiveCat(isAll ? null : (activeCat === k ? null : k))}
                  style={{
                    padding: '8px 16px', borderRadius: 10, border: 'none', cursor: 'pointer',
                    fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.15s',
                    backgroundColor: active ? (isAll ? 'var(--foreground)' : acc.bg) : 'var(--muted)',
                    color: active ? (isAll ? 'var(--primary-foreground)' : acc.color) : 'var(--muted-foreground)',
                  }}
                >
                  {v} ({count})
                </button>
              );
            })}
          </div>

          {/* Material filter pills */}
          <div className="flex gap-2 flex-wrap mt-3">
            {materials.map((v) => (
              <button key={v.slug}
                onClick={() => setActiveMat(activeMat === v.slug ? null : v.slug)}
                style={{
                  padding: '5px 12px', borderRadius: 20,
                  border: `1.5px solid ${activeMat === v.slug ? v.tagColor : 'transparent'}`,
                  cursor: 'pointer', fontSize: '0.72rem', fontWeight: 600, transition: 'all 0.15s',
                  backgroundColor: activeMat === v.slug ? v.tagBg : 'var(--muted)',
                  color: activeMat === v.slug ? v.tagColor : 'var(--muted-foreground)',
                }}
              >
                {v.label}
              </button>
            ))}
            {(activeCat || activeMat || search) && (
              <button
                onClick={() => { setActiveCat(null); setActiveMat(null); setSearch(''); }}
                className="flex items-center gap-1.5"
                style={{ padding: '5px 12px', borderRadius: 20, border: '1.5px solid #FECACA', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 600, backgroundColor: '#FEF2F2', color: '#DC2626' }}
              >
                <X size={11} /> Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Product Grid ── */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
        {products.length === 0 ? (
          <CatalogEmpty />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p style={{ fontSize: '1.1rem', color: 'var(--muted-foreground)' }}>No se encontraron productos con esos filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => {
              const mat = MATERIAL_INFO[p.material];
              const catAcc = CAT_ACCENTS[p.category] ?? { bg: 'var(--muted)', color: 'var(--foreground)' };
              const catLabel = CAT_LABELS[p.category] ?? p.category;
              return (
                <Link
                  key={p.slug}
                  to={`/product/${p.slug}`}
                  className="group rounded-3xl overflow-hidden no-underline block"
                  style={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.boxShadow = '0 16px 48px rgba(0,0,0,0.12)';
                    el.style.transform = 'translateY(-4px)';
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.boxShadow = '';
                    el.style.transform = '';
                  }}
                >
                  {/* Visual area */}
                  <div
                    className="relative flex items-center justify-center"
                    style={{
                      background: p.colorHex === '#FFFFFF'
                        ? '#F1F4FB'
                        : `linear-gradient(135deg, ${p.colorHex}18 0%, ${p.colorHex}08 100%)`,
                      minHeight: 280,
                      padding: '36px 24px 48px',
                    }}
                  >
                    <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full"
                      style={{ fontSize: '0.62rem', fontWeight: 800, backgroundColor: catAcc.bg, color: catAcc.color, letterSpacing: '0.05em' }}>
                      {catLabel.toUpperCase()}
                    </span>
                    <span className="absolute top-4 right-4 px-3 py-1.5 rounded-full"
                      style={{ fontSize: '0.78rem', fontWeight: 900, fontFamily: "'Outfit', sans-serif", backgroundColor: 'rgba(0,0,0,0.07)', color: 'var(--foreground)' }}>
                      S/ {p.price}
                    </span>

                    <PoloMockup
                      color={p.colorHex}
                      material={p.material}
                      silhouette={p.silhouette}
                      view="front"
                      className="w-44 h-auto"
                    />

                    {/* Feature tags */}
                    {mat && (
                      <div className="absolute bottom-4 left-4 flex gap-1.5">
                        {mat.features.slice(0, 2).map((f) => (
                          <span key={f} className="px-2 py-0.5 rounded-md"
                            style={{ fontSize: '0.58rem', fontWeight: 700, backgroundColor: 'rgba(255,255,255,0.92)', color: 'var(--muted-foreground)', backdropFilter: 'blur(8px)' }}>
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1rem', color: 'var(--foreground)', lineHeight: 1.2 }}>
                        {p.name}
                      </h3>
                      {mat && (
                        <span className="px-2.5 py-1 rounded-full flex-shrink-0"
                          style={{ fontSize: '0.62rem', fontWeight: 700, backgroundColor: mat.tagBg, color: mat.tagColor }}>
                          {mat.tag}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mb-3">
                      {[mat?.label ?? p.material, p.cut, p.collar].filter(Boolean).map((t, i) => (
                        <React.Fragment key={t}>
                          {i > 0 && <span style={{ color: 'var(--border)', fontSize: '0.7rem' }}>•</span>}
                          <span style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)', fontWeight: 500 }}>{t}</span>
                        </React.Fragment>
                      ))}
                    </div>

                    <p style={{ fontSize: '0.79rem', color: 'var(--muted-foreground)', lineHeight: 1.6, marginBottom: 16 }}>
                      {(mat?.desc ?? '').slice(0, 72)}…
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full"
                          style={{ backgroundColor: p.colorHex, border: '2px solid rgba(0,0,0,0.12)', boxShadow: '0 1px 4px rgba(0,0,0,0.12)' }} />
                        <span style={{ fontSize: '0.73rem', color: 'var(--muted-foreground)', fontWeight: 500 }}>{p.colorName}</span>
                      </div>
                      <span
                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition-all"
                        style={{ fontSize: '0.76rem', fontWeight: 700, backgroundColor: 'var(--muted)', color: 'var(--foreground)' }}
                      >
                        Ver producto <ArrowUpRight size={12} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Material Guide ── */}
      {materials.length > 0 && (
        <div style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--border)' }}>
          <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
            <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--muted-foreground)', marginBottom: 5 }}>GUÍA DE MATERIALES</p>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.8rem', letterSpacing: '-0.04em', color: 'var(--foreground)', marginBottom: 14 }}>
              ¿Cuál material es para ti?
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
              {materials.map((v) => (
                <div
                  key={v.slug}
                  className="flex flex-col gap-3 p-4 rounded-2xl cursor-pointer transition-all"
                  style={{
                    backgroundColor: 'var(--background)',
                    border: activeMat === v.slug ? `2px solid ${v.tagColor}` : '1.5px solid var(--border)',
                  }}
                  onClick={() => setActiveMat(activeMat === v.slug ? null : v.slug)}
                >
                  <div className="flex justify-center">
                    <PoloMockup color="#2563EB" material={v.slug} silhouette="polo" view="front" className="w-14 h-auto" />
                  </div>
                  <div className="text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full mb-1"
                      style={{ fontSize: '0.58rem', fontWeight: 700, backgroundColor: v.tagBg, color: v.tagColor }}>
                      {v.tag}
                    </span>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--foreground)', lineHeight: 1.3 }}>{v.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
