// Precios por volumen — fuente única de verdad.
// Los tramos coinciden exactamente con los mostrados en la ficha de producto:
//   1–4 uds  -> precio base
//   5–14 uds -> −8%
//   15+ uds  -> −15%

export interface VolumeTier {
  min: number;
  factor: number;
  label: string;
}

export const VOLUME_TIERS: VolumeTier[] = [
  { min: 15, factor: 0.85, label: '15+' },
  { min: 5, factor: 0.92, label: '5–14' },
  { min: 1, factor: 1.0, label: '1–4' },
];

/** Factor multiplicador (0–1) correspondiente a la cantidad. */
export function volumeFactor(qty: number): number {
  const tier = VOLUME_TIERS.find((t) => qty >= t.min);
  return tier ? tier.factor : 1;
}

/** Porcentaje de descuento por volumen (entero) para la cantidad dada. */
export function volumeDiscountPct(qty: number): number {
  return Math.round((1 - volumeFactor(qty)) * 100);
}

/** Precio unitario tras aplicar el descuento por volumen. */
export function volumeUnitPrice(basePrice: number, qty: number): number {
  return Math.round(basePrice * volumeFactor(qty));
}

/** Total de una línea: precio unitario con descuento × cantidad. */
export function volumeLineTotal(basePrice: number, qty: number): number {
  return volumeUnitPrice(basePrice, qty) * qty;
}
