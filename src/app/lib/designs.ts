// ============================================================================
// PoloCraft — Fase 3: capa de acceso a diseños personalizados
// ----------------------------------------------------------------------------
// Encapsula la persistencia de diseños en Supabase:
//   • Subida de logos y previews PNG a Supabase Storage (bucket "designs").
//   • Guardar / actualizar / recuperar / borrar diseños (tabla public.designs).
//   • Conversión de un diseño guardado en un ítem de carrito.
//
// Todas las funciones lanzan Error (mensaje en español) si algo falla, para que
// la UI pueda mostrar un estado de error controlado. Si Supabase no está
// configurado, `ensureConfigured()` lanza de inmediato.
// ============================================================================
import { supabase, isSupabaseConfigured } from './supabase';
import type { CartItem } from '../Root';

const BUCKET = 'designs';

// ── Tipos ───────────────────────────────────────────────────────────────────

export interface DesignTransform {
  x: number;       // centro X en el espacio del mockup (viewBox 0..380)
  y: number;       // centro Y en el espacio del mockup (viewBox 0..520)
  scale: number;   // factor de escala
  rot: number;     // rotación en grados
}

export interface DesignConfig {
  productSlug: string | null;
  type: 'deportivo' | 'casual' | 'corporativo';
  silhouette: 'athletic' | 'polo' | 'corporate';
  material: string;        // clave del material (dryfit, pique, ...)
  materialLabel: string;   // etiqueta visible (Dry Fit, Piqué Premium, ...)
  collar: string;
  color: string;           // nombre del color
  colorHex: string;
  size: string;
  view: 'front' | 'back' | 'left' | 'right';
  text: string;
  textColor: string;       // 'auto' | hex
  textTransform: DesignTransform;
  logoTransform: DesignTransform;
  qty: number;
  basePrice: number;       // precio del material
  unitBase: number;        // precio unitario con extras (texto/logo)
  logoUrl?: string | null;
  previewUrl?: string | null;
}

export interface DesignRow {
  id: string;
  user_id: string;
  name: string;
  product_id: string | null;
  variant_id: string | null;
  config: DesignConfig;
  logo_url: string | null;
  preview_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaveDesignInput {
  id?: string;                 // si se pasa, actualiza; si no, crea
  userId: string;
  name: string;
  productSlug?: string | null;
  config: DesignConfig;
  logoFile?: File | null;      // logo recién subido (se sube a Storage)
  existingLogoUrl?: string | null; // logo ya en Storage (al editar sin recambio)
  previewBlob?: Blob | null;   // PNG generado del diseño
}

// ── Utilidades ───────────────────────────────────────────────────────────────

function ensureConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase no está configurado. Copia .env.example a .env y añade tus credenciales.',
    );
  }
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function extFromFile(file: File): string {
  const fromName = file.name.split('.').pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (file.type === 'image/png') return 'png';
  if (file.type === 'image/jpeg') return 'jpg';
  if (file.type === 'image/svg+xml') return 'svg';
  if (file.type === 'image/webp') return 'webp';
  return 'png';
}

function publicUrl(path: string): string {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Convierte una URL pública de Storage en un data URL (base64), evitando que el
// canvas se "manche" (taint) al regenerar el preview de un diseño ya guardado.
export async function urlToDataUrl(url: string): Promise<string> {
  const res = await fetch(url, { mode: 'cors' });
  if (!res.ok) throw new Error('No se pudo descargar el logo guardado.');
  const blob = await res.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer el logo.'));
    reader.readAsDataURL(blob);
  });
}

// ── Storage ──────────────────────────────────────────────────────────────────

async function uploadLogo(userId: string, file: File): Promise<string> {
  const path = `${userId}/logos/${uuid()}.${extFromFile(file)}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type || 'image/png' });
  if (error) throw new Error(`No se pudo subir el logo: ${error.message}`);
  return publicUrl(path);
}

async function uploadPreview(userId: string, blob: Blob): Promise<string> {
  const path = `${userId}/previews/${uuid()}.png`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { upsert: true, contentType: 'image/png' });
  if (error) throw new Error(`No se pudo subir la imagen del diseño: ${error.message}`);
  return publicUrl(path);
}

// ── Productos (para enlazar product_id) ──────────────────────────────────────

async function productIdFromSlug(slug?: string | null): Promise<string | null> {
  if (!slug) return null;
  const { data } = await supabase.from('products').select('id').eq('slug', slug).maybeSingle();
  return data?.id ?? null;
}

// ── CRUD de diseños ──────────────────────────────────────────────────────────

export async function getMyDesigns(): Promise<DesignRow[]> {
  ensureConfigured();
  const { data, error } = await supabase
    .from('designs')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(`No se pudieron cargar tus diseños: ${error.message}`);
  return (data ?? []) as DesignRow[];
}

export async function getDesign(id: string): Promise<DesignRow | null> {
  ensureConfigured();
  const { data, error } = await supabase.from('designs').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(`No se pudo cargar el diseño: ${error.message}`);
  return (data as DesignRow) ?? null;
}

export async function saveDesign(input: SaveDesignInput): Promise<DesignRow> {
  ensureConfigured();
  const { id, userId, name, productSlug, config, logoFile, existingLogoUrl, previewBlob } = input;

  // 1) Logo: sube el nuevo o conserva el existente.
  let logoUrl: string | null = existingLogoUrl ?? null;
  if (logoFile) {
    logoUrl = await uploadLogo(userId, logoFile);
  }

  // 2) Preview PNG.
  let previewUrl: string | null = config.previewUrl ?? null;
  if (previewBlob) {
    previewUrl = await uploadPreview(userId, previewBlob);
  }

  // 3) product_id (si el diseño parte de un producto del catálogo).
  const productId = await productIdFromSlug(productSlug ?? config.productSlug);

  const fullConfig: DesignConfig = { ...config, logoUrl, previewUrl };

  const payload = {
    user_id: userId,
    name,
    product_id: productId,
    variant_id: null as string | null,
    config: fullConfig,
    logo_url: logoUrl,
    preview_url: previewUrl,
  };

  let row: DesignRow;
  if (id) {
    const { data, error } = await supabase
      .from('designs')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(`No se pudo actualizar el diseño: ${error.message}`);
    row = data as DesignRow;
  } else {
    const { data, error } = await supabase
      .from('designs')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw new Error(`No se pudo guardar el diseño: ${error.message}`);
    row = data as DesignRow;
  }

  // 4) Registro opcional de assets (no bloquea si falla).
  try {
    const assets: { design_id: string; user_id: string; kind: string; url: string }[] = [];
    if (logoFile && logoUrl) assets.push({ design_id: row.id, user_id: userId, kind: 'logo', url: logoUrl });
    if (previewBlob && previewUrl) assets.push({ design_id: row.id, user_id: userId, kind: 'preview', url: previewUrl });
    if (assets.length) await supabase.from('design_assets').insert(assets);
  } catch {
    /* el registro de assets es accesorio: se ignora cualquier error */
  }

  return row;
}

export async function deleteDesign(id: string): Promise<void> {
  ensureConfigured();
  const { error } = await supabase.from('designs').delete().eq('id', id);
  if (error) throw new Error(`No se pudo eliminar el diseño: ${error.message}`);
}

// ── Mapeo a carrito ──────────────────────────────────────────────────────────

export function designToCartItem(row: DesignRow): CartItem {
  const c = row.config;
  return {
    id: `design:${row.id}:${Date.now()}`,
    modelName: row.name,
    type: c.type,
    material: c.materialLabel || c.material,
    color: c.color,
    colorHex: c.colorHex,
    size: c.size,
    qty: c.qty || 1,
    price: c.unitBase ?? c.basePrice ?? 0,
    customText: c.text || undefined,
    previewUrl: row.preview_url || undefined,
    designId: row.id,
    customDesign: true,
  };
}
