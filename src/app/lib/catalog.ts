// Capa de acceso al catálogo dinámico (Fase 2).
// Centraliza todas las consultas a Supabase para categorías, materiales,
// productos y variantes. Cada función lanza un Error con mensaje en español
// si algo falla, para que las páginas muestren un estado de error controlado.
import { supabase, isSupabaseConfigured } from './supabase';
import type { MaterialType, Silhouette } from '../components/PoloMockup';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_MATERIALS,
  FALLBACK_PRODUCTS,
  fallbackProductDetail,
} from './catalogFallback';

// ── Tipos expuestos al frontend ─────────────────────────────
export interface CategoryRow {
  slug: string;
  name: string;
  accentBg: string;
  accentColor: string;
}

export interface MaterialRow {
  slug: MaterialType;
  label: string;
  desc: string;
  tag: string;
  tagColor: string;
  tagBg: string;
  features: string[];
}

export interface CatalogProduct {
  slug: string;
  name: string;
  category: string;
  silhouette: Silhouette;
  material: MaterialType;
  colorHex: string;
  colorName: string;
  price: number;
  cut: string;
  collar: string;
}

export interface ProductColor {
  label: string;
  hex: string;
}

export interface ProductFeature {
  icon: string;
  title: string;
  desc: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface RelatedProduct {
  slug: string;
  name: string;
  type: string;
  materialLabel: string;
  price: number;
  defaultColor: string;
  material: MaterialType;
  silhouette: Silhouette;
}

export interface ProductDetail {
  slug: string;
  name: string;
  type: string;
  category: string;
  silhouette: Silhouette;
  material: MaterialType;
  materialLabel: string;
  description: string;
  price: number;
  badge?: string;
  defaultColor: string;
  colors: ProductColor[];
  features: ProductFeature[];
  benefits: string[];
  specs: ProductSpec[];
  sizes: string[];
  rating: number;
  reviews: number;
  related: RelatedProduct[];
}

// Orden canónico de tallas para presentarlas siempre igual.
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
}

// Una relación "a-uno" embebida puede venir como objeto o como arreglo de 1.
function one<T>(rel: T | T[] | null | undefined): T | null {
  if (Array.isArray(rel)) return rel[0] ?? null;
  return rel ?? null;
}

// ── Categorías ──────────────────────────────────────────────
export async function getCategories(): Promise<CategoryRow[]> {
  if (!isSupabaseConfigured) return FALLBACK_CATEGORIES;
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('slug, name, accent_bg, accent_color')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    const rows = (data ?? []).map((c) => ({
      slug: c.slug as string,
      name: c.name as string,
      accentBg: (c.accent_bg as string) ?? 'var(--muted)',
      accentColor: (c.accent_color as string) ?? 'var(--foreground)',
    }));
    return rows.length ? rows : FALLBACK_CATEGORIES;
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

// ── Materiales ──────────────────────────────────────────────
export async function getMaterials(): Promise<MaterialRow[]> {
  if (!isSupabaseConfigured) return FALLBACK_MATERIALS;
  try {
    const { data, error } = await supabase
      .from('materials')
      .select('slug, name, description, tag, tag_color, tag_bg, features')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    const rows = (data ?? []).map((m) => ({
      slug: m.slug as MaterialType,
      label: m.name as string,
      desc: (m.description as string) ?? '',
      tag: (m.tag as string) ?? '',
      tagColor: (m.tag_color as string) ?? 'var(--foreground)',
      tagBg: (m.tag_bg as string) ?? 'var(--muted)',
      features: (m.features as string[]) ?? [],
    }));
    return rows.length ? rows : FALLBACK_MATERIALS;
  } catch {
    return FALLBACK_MATERIALS;
  }
}

// ── Catálogo (tarjetas) ─────────────────────────────────────
export async function getCatalogProducts(): Promise<CatalogProduct[]> {
  if (!isSupabaseConfigured) return FALLBACK_PRODUCTS;
  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        'slug, name, silhouette, base_price, default_color_hex, default_color_name, fit, collar, categories(slug), materials(slug)',
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    const rows = (data ?? []).map((p) => {
      const cat = one<{ slug: string }>(p.categories as never);
      const mat = one<{ slug: string }>(p.materials as never);
      return {
        slug: p.slug as string,
        name: p.name as string,
        category: (cat?.slug as string) ?? '',
        silhouette: (p.silhouette as Silhouette) ?? 'polo',
        material: (mat?.slug as MaterialType) ?? 'cotton',
        colorHex: (p.default_color_hex as string) ?? '#2563EB',
        colorName: (p.default_color_name as string) ?? '',
        price: Number(p.base_price),
        cut: (p.fit as string) ?? '',
        collar: (p.collar as string) ?? '',
      };
    });
    return rows.length ? rows : FALLBACK_PRODUCTS;
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

// ── Detalle de producto por slug ────────────────────────────
export async function getProductDetail(slug: string): Promise<ProductDetail | null> {
  if (!isSupabaseConfigured) return fallbackProductDetail(slug);
  try {

  const { data: product, error } = await supabase
    .from('products')
    .select(
      'id, slug, name, silhouette, description, base_price, badge, default_color_hex, ' +
        'default_color_name, fit, collar, features, benefits, specs, rating, reviews, ' +
        'category_id, categories(slug, name), materials(slug, name)',
    )
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  if (!product) return fallbackProductDetail(slug);

  const cat = one<{ slug: string; name: string }>(product.categories as never);
  const mat = one<{ slug: string; name: string }>(product.materials as never);

  // Variantes -> colores y tallas disponibles.
  const { data: variants, error: vErr } = await supabase
    .from('product_variants')
    .select('size, color_name, color_hex, price, stock')
    .eq('product_id', product.id as string)
    .eq('is_active', true);
  if (vErr) throw vErr;

  const colorMap = new Map<string, ProductColor>();
  const sizeSet = new Set<string>();
  (variants ?? []).forEach((v) => {
    const hex = v.color_hex as string;
    if (!colorMap.has(hex)) colorMap.set(hex, { label: v.color_name as string, hex });
    sizeSet.add(v.size as string);
  });

  // El color por defecto va primero.
  const defaultHex = (product.default_color_hex as string) ?? '';
  const colors = Array.from(colorMap.values()).sort((a, b) => {
    if (a.hex === defaultHex) return -1;
    if (b.hex === defaultHex) return 1;
    return 0;
  });

  // Productos relacionados: misma categoría, otros modelos.
  const { data: relatedRows } = await supabase
    .from('products')
    .select(
      'slug, name, silhouette, base_price, default_color_hex, categories(name), materials(slug, name)',
    )
    .eq('category_id', product.category_id as string)
    .neq('slug', slug)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(3);

  const related: RelatedProduct[] = (relatedRows ?? []).map((r) => {
    const rCat = one<{ name: string }>(r.categories as never);
    const rMat = one<{ slug: string; name: string }>(r.materials as never);
    return {
      slug: r.slug as string,
      name: r.name as string,
      type: (rCat?.name as string) ?? '',
      materialLabel: (rMat?.name as string) ?? '',
      price: Number(r.base_price),
      defaultColor: (r.default_color_hex as string) ?? '#2563EB',
      material: (rMat?.slug as MaterialType) ?? 'cotton',
      silhouette: (r.silhouette as Silhouette) ?? 'polo',
    };
  });

  return {
    slug: product.slug as string,
    name: product.name as string,
    type: (cat?.name as string) ?? '',
    category: (cat?.slug as string) ?? '',
    silhouette: (product.silhouette as Silhouette) ?? 'polo',
    material: (mat?.slug as MaterialType) ?? 'cotton',
    materialLabel: (mat?.name as string) ?? '',
    description: (product.description as string) ?? '',
    price: Number(product.base_price),
    badge: (product.badge as string) || undefined,
    defaultColor: defaultHex || colors[0]?.hex || '#2563EB',
    colors,
    features: (product.features as ProductFeature[]) ?? [],
    benefits: (product.benefits as string[]) ?? [],
    specs: (product.specs as ProductSpec[]) ?? [],
    sizes: sortSizes(Array.from(sizeSet)),
    rating: Number(product.rating ?? 4.9),
    reviews: Number(product.reviews ?? 0),
    related,
  };
  } catch {
    return fallbackProductDetail(slug);
  }
}
