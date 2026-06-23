import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Upload, Type, Maximize2, RotateCw, Move, Trash2, ShoppingCart, Save, RefreshCw, Check, Loader2 } from 'lucide-react';
import { PoloMockup, MaterialType, Silhouette } from './PoloMockup';
import { useApp } from '../Root';
import { volumeUnitPrice, volumeDiscountPct } from '../lib/pricing';
import { getProductDetail } from '../lib/catalog';
import {
  saveDesign,
  getDesign,
  urlToDataUrl,
  type DesignConfig,
  type DesignTransform,
} from '../lib/designs';

const POLO_TYPES: Record<string, {
  label: string; desc: string;
  materials: { key: MaterialType; label: string; price: number; desc: string }[];
  collars: string[];
  silhouette: Silhouette;
  accent: string;
}> = {
  deportivo: {
    label: 'Deportivo',
    desc: 'Alto rendimiento, corte atlético',
    silhouette: 'athletic',
    accent: '#1D4ED8',
    materials: [
      { key: 'dryfit',     label: 'Dry Fit',          price: 89, desc: 'Transpirable · Secado rápido' },
      { key: 'microfibra', label: 'Microfibra',        price: 95, desc: 'Ultra suave · Antiestático' },
      { key: 'polydep',    label: 'Poliéster Dep.',    price: 85, desc: 'Wicking activo · Resistente' },
    ],
    collars: ['Cuello Redondo', 'Cuello V'],
  },
  casual: {
    label: 'Casual',
    desc: 'Comodidad diaria, corte relajado',
    silhouette: 'polo',
    accent: '#166534',
    materials: [
      { key: 'cotton',  label: 'Algodón',         price: 65, desc: 'Natural · Suave al tacto' },
      { key: 'peinado', label: 'Algodón Peinado', price: 75, desc: 'Fibra compacta · Acabado fino' },
      { key: 'jersey',  label: 'Jersey',           price: 70, desc: 'Elástico · Sin arrugas' },
    ],
    collars: ['Cuello Polo', 'Cuello V'],
  },
  corporativo: {
    label: 'Corporativo',
    desc: 'Elegancia profesional, corte formal',
    silhouette: 'corporate',
    accent: '#374151',
    materials: [
      { key: 'pique', label: 'Piqué Premium', price: 109, desc: 'Trama waffle · Formal' },
    ],
    collars: ['Cuello Polo', 'Cuello Mao'],
  },
};

const COLORS = [
  { name: 'Blanco',      hex: '#FFFFFF' }, { name: 'Negro',        hex: '#0A0B0F' },
  { name: 'Azul Royal',  hex: '#1E40AF' }, { name: 'Azul Cielo',   hex: '#38BDF8' },
  { name: 'Verde Selva', hex: '#166534' }, { name: 'Rojo',         hex: '#DC2626' },
  { name: 'Naranja',     hex: '#EA580C' }, { name: 'Mostaza',      hex: '#CA8A04' },
  { name: 'Gris',        hex: '#6B7280' }, { name: 'Morado',       hex: '#7C3AED' },
  { name: 'Rosa',        hex: '#EC4899' }, { name: 'Verde Lima',   hex: '#4ADE80' },
  { name: 'Azul Navy',   hex: '#1E293B' }, { name: 'Café',         hex: '#854D0E' },
  { name: 'Celeste',     hex: '#0EA5E9' }, { name: 'Fucsia',       hex: '#DB2777' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const VIEWS = [
  { key: 'front' as const, label: 'Frente' },
  { key: 'back'  as const, label: 'Espalda' },
  { key: 'left'  as const, label: 'Izquierda' },
  { key: 'right' as const, label: 'Derecha' },
];

const TEXT_COLORS = [
  { name: 'Auto',   value: 'auto' },
  { name: 'Blanco', value: '#FFFFFF' },
  { name: 'Negro',  value: '#111827' },
  { name: 'Azul',   value: '#1D4ED8' },
  { name: 'Rojo',   value: '#DC2626' },
  { name: 'Dorado', value: '#CA8A04' },
];

// Tamaño base del logo y del texto en el espacio del mockup (viewBox 0 0 380 520).
const LOGO_BASE = 96;
const TEXT_BASE = 22;

const DEF_LOGO_T: DesignTransform = { x: 190, y: 232, scale: 1, rot: 0 };
const DEF_TEXT_T: DesignTransform = { x: 190, y: 384, scale: 1, rot: 0 };

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function isLightHex(hex: string): boolean {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function ConfiguratorPage() {
  const nav = useNavigate();
  const { addToCart, user } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const mockWrapRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<SVGSVGElement>(null);

  const [poloType, setPoloType]   = useState<keyof typeof POLO_TYPES>('deportivo');
  const [matKey, setMatKey]       = useState<MaterialType>('dryfit');
  const [colorHex, setColorHex]   = useState('#1E40AF');
  const [colorName, setColorName] = useState('Azul Royal');
  const [size, setSize]           = useState('M');
  const [collar, setCollar]       = useState('Cuello Redondo');
  const [view, setView]           = useState<'front'|'back'|'left'|'right'>('front');
  const [customText, setCustomText] = useState('');
  const [textColor, setTextColor] = useState('auto');
  const [qty, setQty]             = useState(1);

  // ── Diseño personalizado (Fase 3) ──
  const [logoData, setLogoData]   = useState<string | null>(null); // data URL del logo
  const [logoFile, setLogoFile]   = useState<File | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [logoT, setLogoT]         = useState<DesignTransform>(DEF_LOGO_T);
  const [textT, setTextT]         = useState<DesignTransform>(DEF_TEXT_T);
  const [selected, setSelected]   = useState<'logo' | 'text' | null>(null);

  const [designId, setDesignId]   = useState<string | null>(null);
  const [designName, setDesignName] = useState('');
  const [savedPreviewUrl, setSavedPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving]       = useState(false);
  const [saveMsg, setSaveMsg]     = useState<{ text: string; ok: boolean } | null>(null);

  const [searchParams] = useSearchParams();

  // ── Precarga desde un producto del catálogo (?product=slug) ──
  useEffect(() => {
    const slug = searchParams.get('product');
    if (!slug) return;
    let active = true;
    (async () => {
      try {
        const p = await getProductDetail(slug);
        if (!active || !p) return;
        const cat = p.category as keyof typeof POLO_TYPES;
        if (POLO_TYPES[cat]) {
          const tc = POLO_TYPES[cat];
          setPoloType(cat);
          const mat = tc.materials.find((m) => m.key === p.material) ?? tc.materials[0];
          setMatKey(mat.key);
          const collarMatch = tc.collars.find(
            (c) => c.toLowerCase() === (p.collar ?? '').toLowerCase(),
          );
          setCollar(collarMatch ?? tc.collars[0]);
        }
        const colorParam = searchParams.get('color');
        const hex = colorParam || p.defaultColor;
        if (hex) {
          setColorHex(hex);
          const cname =
            p.colors.find((c) => c.hex.toLowerCase() === hex.toLowerCase())?.label ??
            p.colors.find((c) => c.hex === p.defaultColor)?.label ??
            'Personalizado';
          setColorName(cname);
        }
      } catch {
        /* Silencioso: el configurador conserva sus valores por defecto. */
      }
    })();
    return () => { active = false; };
  }, [searchParams]);

  // ── Carga de un diseño guardado para editar (?design=id) ──
  useEffect(() => {
    const id = searchParams.get('design');
    if (!id) return;
    let active = true;
    (async () => {
      try {
        const row = await getDesign(id);
        if (!active || !row) return;
        const c = row.config as DesignConfig;
        if (c.type && POLO_TYPES[c.type]) setPoloType(c.type);
        if (c.material) setMatKey(c.material as MaterialType);
        if (c.colorHex) setColorHex(c.colorHex);
        if (c.color) setColorName(c.color);
        if (c.size) setSize(c.size);
        if (c.collar) setCollar(c.collar);
        if (c.view) setView(c.view);
        setCustomText(c.text || '');
        setTextColor(c.textColor || 'auto');
        setTextT(c.textTransform || DEF_TEXT_T);
        setLogoT(c.logoTransform || DEF_LOGO_T);
        setQty(c.qty || 1);
        setDesignName(row.name || '');
        setDesignId(row.id);
        setSavedPreviewUrl(row.preview_url ?? null);
        setExistingLogoUrl(row.logo_url ?? null);
        if (row.logo_url) {
          try {
            const data = await urlToDataUrl(row.logo_url);
            if (active) { setLogoData(data); setLogoFile(null); }
          } catch {
            if (active) setLogoData(row.logo_url); // sin re-export, pero se ve
          }
        }
      } catch {
        /* Silencioso: el configurador conserva sus valores por defecto. */
      }
    })();
    return () => { active = false; };
  }, [searchParams]);

  const typeConf = POLO_TYPES[poloType];
  const matConf  = typeConf.materials.find(m => m.key === matKey) ?? typeConf.materials[0];
  const basePrice = matConf.price;
  const unitBase  = basePrice + (customText ? 5 : 0) + (logoData ? 8 : 0);
  const unitPrice = volumeUnitPrice(unitBase, qty);
  const totalPrice = unitPrice * qty;

  const resolvedTextColor = textColor === 'auto'
    ? (isLightHex(colorHex) ? '#111827' : '#FFFFFF')
    : textColor;

  const showOnFace = view === 'front' || view === 'back';
  const logoW = LOGO_BASE * logoT.scale;

  const handleTypeChange = (t: string) => {
    setPoloType(t);
    const tc = POLO_TYPES[t];
    setMatKey(tc.materials[0].key);
    setCollar(tc.collars[0]);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setLogoData(String(reader.result));
      setLogoT(DEF_LOGO_T);
      setSelected('logo');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeLogo = () => {
    setLogoData(null);
    setLogoFile(null);
    setExistingLogoUrl(null);
    if (selected === 'logo') setSelected(null);
  };

  const removeText = () => {
    setCustomText('');
    if (selected === 'text') setSelected(null);
  };

  // ── Arrastre del elemento seleccionado sobre el mockup ──
  const dragRef = useRef<{ el: 'logo' | 'text'; dx: number; dy: number } | null>(null);

  const clientToSvg = (clientX: number, clientY: number) => {
    const svg = overlayRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX; pt.y = clientY;
    const m = svg.getScreenCTM();
    if (!m) return null;
    return pt.matrixTransform(m.inverse());
  };

  const startDrag = (e: React.PointerEvent, el: 'logo' | 'text') => {
    e.stopPropagation();
    setSelected(el);
    const p = clientToSvg(e.clientX, e.clientY);
    if (!p) return;
    const t = el === 'logo' ? logoT : textT;
    dragRef.current = { el, dx: p.x - t.x, dy: p.y - t.y };
    overlayRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const p = clientToSvg(e.clientX, e.clientY);
    if (!p) return;
    const { el, dx, dy } = dragRef.current;
    const nx = clamp(p.x - dx, 24, 356);
    const ny = clamp(p.y - dy, 40, 500);
    if (el === 'logo') setLogoT((t) => ({ ...t, x: nx, y: ny }));
    else setTextT((t) => ({ ...t, x: nx, y: ny }));
  };

  const endDrag = (e: React.PointerEvent) => {
    if (dragRef.current) {
      overlayRef.current?.releasePointerCapture?.(e.pointerId);
      dragRef.current = null;
    }
  };

  const updateSel = (patch: Partial<DesignTransform>) => {
    if (selected === 'logo') setLogoT((t) => ({ ...t, ...patch }));
    else if (selected === 'text') setTextT((t) => ({ ...t, ...patch }));
  };
  const resetSel = () => {
    if (selected === 'logo') setLogoT(DEF_LOGO_T);
    else if (selected === 'text') setTextT(DEF_TEXT_T);
  };
  const selT = selected === 'logo' ? logoT : selected === 'text' ? textT : null;

  // ── Generación del preview PNG ──
  const svgElementToString = (svgEl: SVGSVGElement, w: number, h: number): string => {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h));
    clone.setAttribute('viewBox', '0 0 380 520');
    return new XMLSerializer().serializeToString(clone);
  };

  const strToImage = (str: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo renderizar la imagen.')); };
      img.src = url;
    });

  const buildExportOverlay = (w: number, h: number): string | null => {
    const parts: string[] = [];
    if (showOnFace && logoData) {
      const s = LOGO_BASE * logoT.scale;
      parts.push(
        `<g transform="rotate(${logoT.rot} ${logoT.x} ${logoT.y})">` +
          `<image href="${logoData}" x="${logoT.x - s / 2}" y="${logoT.y - s / 2}" ` +
          `width="${s}" height="${s}" preserveAspectRatio="xMidYMid meet"/></g>`,
      );
    }
    if (showOnFace && customText) {
      const fs = TEXT_BASE * textT.scale;
      parts.push(
        `<g transform="rotate(${textT.rot} ${textT.x} ${textT.y})">` +
          `<text x="${textT.x}" y="${textT.y}" text-anchor="middle" dominant-baseline="middle" ` +
          `font-family="Outfit, Arial, sans-serif" font-weight="700" font-size="${fs}" ` +
          `letter-spacing="1.2" fill="${resolvedTextColor}">${escapeXml(customText)}</text></g>`,
      );
    }
    if (!parts.length) return null;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
      `viewBox="0 0 380 520" width="${w}" height="${h}">${parts.join('')}</svg>`
    );
  };

  const rasterize = async (scale: number): Promise<HTMLCanvasElement> => {
    const W = 380 * scale, H = 520 * scale;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Tu navegador no permite generar la imagen.');
    ctx.fillStyle = '#F1F4FB';
    ctx.fillRect(0, 0, W, H);
    const mockEl = mockWrapRef.current?.querySelector('svg') as SVGSVGElement | null;
    if (mockEl) {
      const mockImg = await strToImage(svgElementToString(mockEl, W, H));
      ctx.drawImage(mockImg, 0, 0, W, H);
    }
    const overlayStr = buildExportOverlay(W, H);
    if (overlayStr) {
      const ovImg = await strToImage(overlayStr);
      ctx.drawImage(ovImg, 0, 0, W, H);
    }
    return canvas;
  };

  const generatePreviewBlob = async (scale = 2): Promise<Blob> => {
    const canvas = await rasterize(scale);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo generar el PNG.'))), 'image/png'),
    );
  };
  const generatePreviewDataUrl = async (scale = 1): Promise<string> => {
    const canvas = await rasterize(scale);
    return canvas.toDataURL('image/png');
  };

  const buildConfig = (): DesignConfig => ({
    productSlug: searchParams.get('product') || null,
    type: poloType as DesignConfig['type'],
    silhouette: typeConf.silhouette,
    material: matKey,
    materialLabel: matConf.label,
    collar,
    color: colorName,
    colorHex,
    size,
    view,
    text: customText,
    textColor,
    textTransform: textT,
    logoTransform: logoT,
    qty,
    basePrice: matConf.price,
    unitBase,
  });

  // ── Guardar diseño ──
  const handleSaveDesign = async () => {
    if (!user) {
      setSaveMsg({ text: 'Inicia sesión para guardar tu diseño.', ok: false });
      setTimeout(() => nav('/login'), 900);
      return;
    }
    setSaving(true);
    setSaveMsg(null);
    try {
      const previewBlob = await generatePreviewBlob(2);
      const row = await saveDesign({
        id: designId ?? undefined,
        userId: user.id,
        name: designName.trim() || `${typeConf.label} – ${matConf.label}`,
        productSlug: searchParams.get('product') || null,
        config: buildConfig(),
        logoFile,
        existingLogoUrl,
        previewBlob,
      });
      setDesignId(row.id);
      setSavedPreviewUrl(row.preview_url ?? null);
      setExistingLogoUrl(row.logo_url ?? null);
      setLogoFile(null);
      if (!designName.trim()) setDesignName(row.name);
      setSaveMsg({ text: '¡Diseño guardado!', ok: true });
    } catch (err) {
      setSaveMsg({ text: err instanceof Error ? err.message : 'No se pudo guardar el diseño.', ok: false });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(null), 3500);
    }
  };

  // ── Agregar al carrito (con preview del diseño) ──
  const handleAddToCart = async () => {
    let previewUrl: string | undefined = savedPreviewUrl ?? undefined;
    if (!previewUrl && (logoData || customText)) {
      try { previewUrl = await generatePreviewDataUrl(1); } catch { /* sin preview */ }
    }
    addToCart({
      id: `${poloType}-${matKey}-${colorHex}-${size}-${Date.now()}`,
      modelName: designName.trim() || `${typeConf.label} – ${matConf.label}`,
      type: poloType as any,
      material: matConf.label,
      color: colorName,
      colorHex,
      size,
      qty,
      price: unitBase,
      customText: customText || undefined,
      previewUrl,
      designId: designId ?? undefined,
      customDesign: Boolean(logoData || customText),
    });
    nav('/cart');
  };

  const btn: React.CSSProperties = { border: 'none', cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Inter', sans-serif" };

  return (
    <div style={{ backgroundColor: '#F0F2F8', minHeight: '100vh' }}>

      {/* ── Top bar ── */}
      <div style={{ backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--muted-foreground)' }}>CONFIGURADOR</span>
            <span style={{ color: 'var(--border)' }}>·</span>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--foreground)' }}>
              {typeConf.label} — {matConf.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1rem', color: 'var(--foreground)' }}>
              S/ {totalPrice}
            </span>
            <button
              onClick={handleAddToCart}
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{ ...btn, backgroundColor: '#2563EB', color: '#FFFFFF', fontSize: '0.8rem', fontWeight: 700 }}
            >
              <ShoppingCart size={14} />
              Agregar al carrito
            </button>
          </div>
        </div>
      </div>

      {/* ── 3-panel layout ── */}
      <div className="max-w-7xl mx-auto px-3 lg:px-6 py-5 grid grid-cols-1 lg:grid-cols-[300px_1fr_280px] gap-4">

        {/* ── LEFT PANEL ── */}
        <div className="flex flex-col gap-3 order-2 lg:order-1">

          {/* Polo type */}
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Tipo de polo</h3>
            </div>
            <div className="p-3 flex flex-col gap-2">
              {Object.entries(POLO_TYPES).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => handleTypeChange(k)}
                  style={{
                    ...btn,
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 14px', borderRadius: 12, textAlign: 'left',
                    backgroundColor: poloType === k ? v.accent : 'transparent',
                    color: poloType === k ? '#FFFFFF' : 'var(--foreground)',
                    border: `1.5px solid ${poloType === k ? v.accent : 'var(--border)'}`,
                  }}
                >
                  <div className="flex-shrink-0">
                    <PoloMockup
                      color={poloType === k ? '#FFFFFF' : v.accent}
                      material={POLO_TYPES[k].materials[0].key}
                      silhouette={v.silhouette}
                      view="front"
                      className="w-10 h-auto"
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, lineHeight: 1.2 }}>{v.label}</div>
                    <div style={{ fontSize: '0.7rem', opacity: poloType === k ? 0.75 : 1, color: poloType === k ? 'rgba(255,255,255,0.7)' : 'var(--muted-foreground)' }}>{v.desc}</div>
                  </div>
                  {poloType === k && <Check size={14} style={{ marginLeft: 'auto', color: '#FFFFFF' }} />}
                </button>
              ))}
            </div>
          </div>

          {/* Material */}
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Material</h3>
            </div>
            <div className="p-3 flex flex-col gap-2">
              {typeConf.materials.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMatKey(m.key)}
                  style={{
                    ...btn,
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '11px 14px', borderRadius: 12, textAlign: 'left',
                    backgroundColor: matKey === m.key ? 'var(--accent)' : 'transparent',
                    border: `1.5px solid ${matKey === m.key ? typeConf.accent + '50' : 'var(--border)'}`,
                  }}
                >
                  <div className="flex-shrink-0">
                    <PoloMockup color={colorHex} material={m.key} silhouette={typeConf.silhouette} view="front" className="w-9 h-auto" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div style={{ fontSize: '0.83rem', fontWeight: 600, color: matKey === m.key ? typeConf.accent : 'var(--foreground)', lineHeight: 1.2 }}>{m.label}</div>
                    <div style={{ fontSize: '0.69rem', color: 'var(--muted-foreground)' }}>{m.desc}</div>
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--foreground)', flexShrink: 0, fontFamily: "'Outfit', sans-serif" }}>
                    S/{m.price}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Color</h3>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: colorHex, border: '1.5px solid rgba(0,0,0,0.12)' }} />
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--foreground)' }}>{colorName}</span>
              </div>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-8 gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => { setColorHex(c.hex); setColorName(c.name); }}
                    title={c.name}
                    style={{
                      ...btn,
                      width: 28, height: 28, borderRadius: '50%',
                      backgroundColor: c.hex,
                      border: colorHex === c.hex ? '3px solid var(--foreground)' : '2px solid rgba(0,0,0,0.1)',
                      boxShadow: colorHex === c.hex ? '0 0 0 2px white, 0 0 0 4px var(--foreground)' : '0 1px 3px rgba(0,0,0,0.15)',
                      transform: colorHex === c.hex ? 'scale(1.15)' : 'scale(1)',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Size & Collar */}
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Talla y cuello</h3>
            </div>
            <div className="p-4 flex flex-col gap-4">
              <div>
                <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 8 }}>Talla</p>
                <div className="flex gap-2 flex-wrap">
                  {SIZES.map((s) => (
                    <button key={s} onClick={() => setSize(s)}
                      style={{
                        ...btn,
                        width: 40, height: 36, borderRadius: 8,
                        fontSize: '0.8rem', fontWeight: 700,
                        backgroundColor: size === s ? 'var(--foreground)' : 'var(--muted)',
                        color: size === s ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
                        border: `1.5px solid ${size === s ? 'var(--foreground)' : 'transparent'}`,
                      }}
                    >{s}</button>
                  ))}
                </div>
              </div>

              <div>
                <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 8 }}>Tipo de cuello</p>
                <div className="flex flex-col gap-2">
                  {typeConf.collars.map((c) => (
                    <button key={c} onClick={() => setCollar(c)}
                      style={{
                        ...btn,
                        padding: '9px 14px', borderRadius: 10, textAlign: 'left',
                        fontSize: '0.83rem', fontWeight: collar === c ? 600 : 400,
                        backgroundColor: collar === c ? 'var(--muted)' : 'transparent',
                        color: collar === c ? 'var(--foreground)' : 'var(--muted-foreground)',
                        border: `1.5px solid ${collar === c ? 'var(--border)' : 'transparent'}`,
                      }}
                    >{c}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── CENTER ── */}
        <div className="flex flex-col gap-3 order-1 lg:order-2">

          {/* View switcher */}
          <div className="flex gap-1.5 p-1.5 rounded-2xl self-center" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            {VIEWS.map(({ key, label }) => (
              <button key={key} onClick={() => setView(key)}
                style={{
                  ...btn,
                  padding: '6px 14px', borderRadius: 10,
                  fontSize: '0.76rem', fontWeight: 600,
                  backgroundColor: view === key ? 'var(--foreground)' : 'transparent',
                  color: view === key ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Canvas */}
          <div
            className="relative flex items-center justify-center rounded-3xl flex-1"
            style={{
              background: 'radial-gradient(ellipse at 50% 35%, rgba(59,130,246,0.08) 0%, #E8EBF5 60%, #DDE1EF 100%)',
              minHeight: 480,
              backgroundImage: `radial-gradient(ellipse at 50% 35%, rgba(59,130,246,0.08) 0%, #E8EBF5 60%, #DDE1EF 100%), radial-gradient(circle at 1px 1px, rgba(0,0,0,0.04) 1px, transparent 0)`,
              backgroundSize: 'auto, 28px 28px',
            }}
            onPointerDown={() => setSelected(null)}
          >
            {/* Material badge */}
            <div className="absolute top-5 left-5 px-3 py-2 rounded-xl"
              style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
              <div style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--muted-foreground)', letterSpacing: '0.07em', marginBottom: 1 }}>MATERIAL</div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--foreground)' }}>{matConf.label}</div>
            </div>

            {/* Silhouette badge */}
            <div className="absolute top-5 right-5 px-3 py-2 rounded-xl"
              style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
              <div style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--muted-foreground)', letterSpacing: '0.07em', marginBottom: 1 }}>TIPO</div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--foreground)' }}>{typeConf.label}</div>
            </div>

            {/* Polo + editor overlay */}
            <div ref={mockWrapRef} className="relative w-72 lg:w-80" onPointerDown={(e) => e.stopPropagation()}>
              <PoloMockup
                color={colorHex}
                material={matKey}
                silhouette={typeConf.silhouette}
                view={view}
                className="w-full h-auto block"
              />

              {/* Capa interactiva (logo + texto) alineada al mockup (viewBox 0 0 380 520) */}
              <svg
                ref={overlayRef}
                viewBox="0 0 380 520"
                className="absolute inset-0 w-full h-full"
                style={{ overflow: 'visible', touchAction: 'none' }}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerLeave={endDrag}
              >
                {showOnFace && logoData && (
                  <g
                    transform={`rotate(${logoT.rot} ${logoT.x} ${logoT.y})`}
                    style={{ cursor: 'move' }}
                    onPointerDown={(e) => startDrag(e, 'logo')}
                  >
                    <image
                      href={logoData}
                      x={logoT.x - logoW / 2}
                      y={logoT.y - logoW / 2}
                      width={logoW}
                      height={logoW}
                      preserveAspectRatio="xMidYMid meet"
                    />
                    {selected === 'logo' && (
                      <rect
                        x={logoT.x - logoW / 2} y={logoT.y - logoW / 2}
                        width={logoW} height={logoW}
                        fill="none" stroke="#2563EB" strokeWidth={1.6} strokeDasharray="7 5"
                      />
                    )}
                  </g>
                )}

                {showOnFace && customText && (
                  <g
                    transform={`rotate(${textT.rot} ${textT.x} ${textT.y})`}
                    style={{ cursor: 'move' }}
                    onPointerDown={(e) => startDrag(e, 'text')}
                  >
                    {selected === 'text' && (
                      <rect
                        x={textT.x - (customText.length * TEXT_BASE * textT.scale) / 3.4}
                        y={textT.y - TEXT_BASE * textT.scale * 0.8}
                        width={(customText.length * TEXT_BASE * textT.scale) / 1.7}
                        height={TEXT_BASE * textT.scale * 1.6}
                        fill="none" stroke="#2563EB" strokeWidth={1.6} strokeDasharray="7 5"
                      />
                    )}
                    <text
                      x={textT.x} y={textT.y}
                      textAnchor="middle" dominantBaseline="middle"
                      fontFamily="'Outfit', sans-serif" fontWeight={700}
                      fontSize={TEXT_BASE * textT.scale} letterSpacing="1.2"
                      fill={resolvedTextColor}
                      style={{ userSelect: 'none' }}
                    >
                      {customText}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Color + Talla indicator */}
            <div className="absolute bottom-5 left-5 flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: colorHex, border: '1.5px solid rgba(0,0,0,0.12)' }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--foreground)' }}>{colorName}</span>
              <span style={{ color: 'var(--muted-foreground)', fontSize: '0.7rem' }}>·</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--foreground)' }}>Talla {size}</span>
            </div>

            {/* Price */}
            <div className="absolute bottom-5 right-5 px-4 py-2 rounded-xl"
              style={{ backgroundColor: 'rgba(7,8,13,0.9)', backdropFilter: 'blur(12px)', boxShadow: '0 4px 16px rgba(0,0,0,0.25)' }}>
              <div style={{ fontSize: '0.6rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.07em', marginBottom: 1 }}>PRECIO TOTAL</div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.1rem', color: '#FFFFFF' }}>S/ {totalPrice}</div>
            </div>

            {/* Hint cuando hay elementos pero no en esta vista */}
            {!showOnFace && (logoData || customText) && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-2 rounded-xl"
                style={{ backgroundColor: 'rgba(7,8,13,0.78)', color: '#fff', fontSize: '0.72rem', fontWeight: 600 }}>
                Logo y texto se editan en Frente o Espalda
              </div>
            )}
          </div>

          {/* Nombre del diseño */}
          <input
            type="text"
            value={designName}
            onChange={(e) => setDesignName(e.target.value)}
            placeholder="Nombre del diseño (ej. Uniforme Equipo A)"
            maxLength={48}
            style={{
              width: '100%', padding: '11px 14px', borderRadius: 12,
              border: '1.5px solid var(--border)', backgroundColor: 'var(--card)',
              fontSize: '0.85rem', color: 'var(--foreground)', outline: 'none',
              fontFamily: "'Inter', sans-serif",
            }}
          />

          {/* Save feedback */}
          {saveMsg && (
            <div className="px-4 py-2.5 rounded-xl" style={{
              backgroundColor: saveMsg.ok ? '#DCFCE7' : '#FEF2F2',
              color: saveMsg.ok ? '#166534' : '#DC2626',
              fontSize: '0.8rem', fontWeight: 600,
              border: `1px solid ${saveMsg.ok ? '#BBF7D0' : '#FECACA'}`,
            }}>
              {saveMsg.text}
            </div>
          )}

          {/* Qty + Actions */}
          <div className="grid grid-cols-[auto_1fr_1fr] gap-2">
            {/* Qty */}
            <div className="flex items-center rounded-xl overflow-hidden" style={{ border: '1.5px solid var(--border)', backgroundColor: 'var(--card)' }}>
              <button onClick={() => setQty(Math.max(1, qty-1))}
                style={{ ...btn, width: 38, height: 38, backgroundColor: 'var(--muted)', color: 'var(--foreground)', fontSize: '1.1rem' }}>−</button>
              <span className="w-10 text-center" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--foreground)' }}>{qty}</span>
              <button onClick={() => setQty(qty+1)}
                style={{ ...btn, width: 38, height: 38, backgroundColor: 'var(--muted)', color: 'var(--foreground)', fontSize: '1.1rem' }}>+</button>
            </div>

            <button onClick={handleSaveDesign} disabled={saving}
              className="flex items-center justify-center gap-2 py-3 rounded-xl"
              style={{
                ...btn,
                backgroundColor: 'var(--card)',
                color: 'var(--foreground)',
                fontWeight: 700, fontSize: '0.85rem',
                border: '1.5px solid var(--border)',
                opacity: saving ? 0.7 : 1,
                cursor: saving ? 'wait' : 'pointer',
              }}
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {saving ? 'Guardando…' : designId ? 'Actualizar diseño' : 'Guardar diseño'}
            </button>

            <button onClick={handleAddToCart}
              className="flex items-center justify-center gap-2 py-3 rounded-xl"
              style={{ ...btn, backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: 700, fontSize: '0.85rem' }}
            >
              <ShoppingCart size={15} />
              Agregar al carrito
            </button>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="flex flex-col gap-3 order-3">

          {/* Logo upload */}
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Logo e imagen</h3>
            </div>
            <div className="p-4 flex flex-col gap-2">
              <input ref={fileRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />

              {logoData ? (
                <button onClick={() => setSelected('logo')}
                  className="rounded-xl overflow-hidden mb-1"
                  style={{ ...btn, padding: 0, border: selected === 'logo' ? '1.5px solid #2563EB' : '1.5px solid var(--border)' }}>
                  <img src={logoData} alt="Logo" className="w-full h-20 object-contain" style={{ backgroundColor: 'var(--muted)' }} />
                </button>
              ) : (
                <button onClick={() => fileRef.current?.click()}
                  className="flex flex-col items-center gap-2 p-5 rounded-xl transition-all"
                  style={{ ...btn, border: '2px dashed var(--border)', backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#2563EB')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <Upload size={20} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Subir logo</span>
                  <span style={{ fontSize: '0.68rem' }}>PNG, JPG o SVG</span>
                </button>
              )}

              {logoData && (
                <div className="flex gap-2">
                  <button onClick={() => fileRef.current?.click()}
                    style={{ ...btn, flex: 1, padding: '8px', borderRadius: 10, fontSize: '0.76rem', fontWeight: 600, border: '1.5px solid var(--border)', backgroundColor: 'transparent', color: 'var(--foreground)' }}>
                    Cambiar
                  </button>
                  <button onClick={removeLogo}
                    style={{ ...btn, flex: 1, padding: '8px', borderRadius: 10, fontSize: '0.76rem', fontWeight: 600, border: '1.5px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626' }}>
                    Eliminar
                  </button>
                </div>
              )}
              {logoData && (
                <p style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)', marginTop: 2 }}>
                  Arrastra el logo sobre el polo para moverlo. +S/ 8
                </p>
              )}
            </div>
          </div>

          {/* Custom text */}
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Texto personalizado</h3>
            </div>
            <div className="p-4">
              <div className="relative">
                <Type size={14} className="absolute left-3 top-3" style={{ color: 'var(--muted-foreground)' }} />
                <textarea
                  placeholder="Tu nombre, empresa o frase..."
                  value={customText}
                  onChange={e => setCustomText(e.target.value)}
                  onFocus={() => customText && setSelected('text')}
                  maxLength={22}
                  rows={2}
                  style={{
                    width: '100%', padding: '10px 12px 10px 32px',
                    borderRadius: 10, border: '1.5px solid var(--border)',
                    backgroundColor: 'var(--input-background)',
                    fontSize: '0.85rem', color: 'var(--foreground)',
                    resize: 'none', outline: 'none', fontFamily: "'Inter', sans-serif",
                  }}
                />
              </div>
              <p style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)', marginTop: 5 }}>
                {customText.length}/22 caracteres {customText ? '· +S/ 5' : ''}
              </p>

              {customText && (
                <>
                  <p style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--muted-foreground)', marginTop: 8, marginBottom: 6 }}>Color del texto</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {TEXT_COLORS.map((tc) => (
                      <button key={tc.value} onClick={() => setTextColor(tc.value)} title={tc.name}
                        style={{
                          ...btn,
                          width: 26, height: 26, borderRadius: '50%',
                          backgroundColor: tc.value === 'auto' ? 'var(--muted)' : tc.value,
                          fontSize: '0.55rem', fontWeight: 700,
                          color: tc.value === 'auto' ? 'var(--muted-foreground)' : (isLightHex(tc.value === 'auto' ? '#fff' : tc.value) ? '#111' : '#fff'),
                          border: textColor === tc.value ? '2.5px solid var(--foreground)' : '1.5px solid rgba(0,0,0,0.12)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                        {tc.value === 'auto' ? 'A' : ''}
                      </button>
                    ))}
                    <button onClick={removeText}
                      style={{ ...btn, marginLeft: 'auto', padding: '6px 10px', borderRadius: 9, fontSize: '0.72rem', fontWeight: 600, border: '1.5px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626' }}>
                      Quitar texto
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Tools — controles del elemento seleccionado */}
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Herramientas</h3>
              {selected && (
                <span className="px-2 py-0.5 rounded-md" style={{ fontSize: '0.62rem', fontWeight: 700, backgroundColor: '#DBEAFE', color: '#1D4ED8' }}>
                  {selected === 'logo' ? 'Logo' : 'Texto'}
                </span>
              )}
            </div>
            <div className="p-4">
              {/* Selector rápido de elemento */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button onClick={() => logoData && setSelected('logo')} disabled={!logoData}
                  style={{
                    ...btn, padding: '9px', borderRadius: 10, fontSize: '0.76rem', fontWeight: 600,
                    border: `1.5px solid ${selected === 'logo' ? '#2563EB' : 'var(--border)'}`,
                    backgroundColor: selected === 'logo' ? '#EFF6FF' : 'transparent',
                    color: logoData ? 'var(--foreground)' : 'var(--muted-foreground)',
                    opacity: logoData ? 1 : 0.5, cursor: logoData ? 'pointer' : 'not-allowed',
                  }}>
                  Logo
                </button>
                <button onClick={() => customText && setSelected('text')} disabled={!customText}
                  style={{
                    ...btn, padding: '9px', borderRadius: 10, fontSize: '0.76rem', fontWeight: 600,
                    border: `1.5px solid ${selected === 'text' ? '#2563EB' : 'var(--border)'}`,
                    backgroundColor: selected === 'text' ? '#EFF6FF' : 'transparent',
                    color: customText ? 'var(--foreground)' : 'var(--muted-foreground)',
                    opacity: customText ? 1 : 0.5, cursor: customText ? 'pointer' : 'not-allowed',
                  }}>
                  Texto
                </button>
              </div>

              {selT ? (
                <div className="flex flex-col gap-3">
                  <div>
                    <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
                      <span className="flex items-center gap-1.5" style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--foreground)' }}>
                        <Maximize2 size={12} /> Escala
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>{Math.round(selT.scale * 100)}%</span>
                    </div>
                    <input type="range" min={0.3} max={2.5} step={0.05} value={selT.scale}
                      onChange={(e) => updateSel({ scale: parseFloat(e.target.value) })}
                      style={{ width: '100%', accentColor: '#2563EB' }} />
                  </div>

                  <div>
                    <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
                      <span className="flex items-center gap-1.5" style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--foreground)' }}>
                        <RotateCw size={12} /> Rotación
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>{Math.round(selT.rot)}°</span>
                    </div>
                    <input type="range" min={-180} max={180} step={1} value={selT.rot}
                      onChange={(e) => updateSel({ rot: parseFloat(e.target.value) })}
                      style={{ width: '100%', accentColor: '#2563EB' }} />
                  </div>

                  <div className="flex gap-2">
                    <button onClick={resetSel}
                      className="flex items-center justify-center gap-1.5"
                      style={{ ...btn, flex: 1, padding: '8px', borderRadius: 10, fontSize: '0.74rem', fontWeight: 600, border: '1.5px solid var(--border)', backgroundColor: 'transparent', color: 'var(--foreground)' }}>
                      <RefreshCw size={12} /> Resetear
                    </button>
                    <button onClick={() => (selected === 'logo' ? removeLogo() : removeText())}
                      className="flex items-center justify-center gap-1.5"
                      style={{ ...btn, flex: 1, padding: '8px', borderRadius: 10, fontSize: '0.74rem', fontWeight: 600, border: '1.5px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626' }}>
                      <Trash2 size={12} /> Eliminar
                    </button>
                  </div>
                </div>
              ) : (
                <p className="flex items-start gap-2" style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                  <Move size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                  Sube un logo o escribe un texto, luego selecciónalo aquí (o tócalo sobre el polo) para mover, escalar y rotar.
                </p>
              )}
            </div>
          </div>

          {/* Price breakdown */}
          <div className="rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, #07080D 0%, #0E2254 100%)' }}>
            <h3 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.09em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', marginBottom: 14 }}>
              Resumen de precio
            </h3>
            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between" style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>
                <span>Polo {matConf.label} ×{qty}</span>
                <span>S/ {matConf.price * qty}</span>
              </div>
              {customText && (
                <div className="flex justify-between" style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>
                  <span>Texto personalizado ×{qty}</span>
                  <span>S/ {5 * qty}</span>
                </div>
              )}
              {logoData && (
                <div className="flex justify-between" style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>
                  <span>Logo personalizado ×{qty}</span>
                  <span>S/ {8 * qty}</span>
                </div>
              )}
              {volumeDiscountPct(qty) > 0 && (
                <div className="flex justify-between" style={{ fontSize: '0.82rem', color: '#86EFAC' }}>
                  <span>Descuento por volumen (−{volumeDiscountPct(qty)}%)</span>
                  <span>−S/ {unitBase * qty - totalPrice}</span>
                </div>
              )}
              <div style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.12)', margin: '2px 0' }} />
              <div className="flex justify-between items-center">
                <span style={{ fontWeight: 700, color: '#FFFFFF', fontSize: '0.9rem' }}>Total</span>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.4rem', color: '#FFFFFF' }}>S/ {totalPrice}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
