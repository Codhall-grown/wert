// ============================================================================
// PoloCraft — Catálogo integrado (fallback local)
// ----------------------------------------------------------------------------
// Réplica de los datos del seed (supabase_fase2.sql) embebida en la app.
// Se usa cuando Supabase NO está configurado, falla o todavía no tiene datos,
// para que el catálogo y las fichas de producto SIEMPRE se muestren.
// Cuando Supabase sí está configurado y poblado, se usan los datos dinámicos.
// ============================================================================
import type { MaterialType, Silhouette } from '../components/PoloMockup';
import type {
  CategoryRow, MaterialRow, CatalogProduct, ProductDetail,
  ProductColor, ProductFeature, ProductSpec, RelatedProduct,
} from './catalog';

export const FALLBACK_CATEGORIES: CategoryRow[] = [
  { slug: 'deportivo',   name: 'Deportivo',   accentBg: '#DBEAFE', accentColor: '#1D4ED8' },
  { slug: 'casual',      name: 'Casual',      accentBg: '#DCFCE7', accentColor: '#166534' },
  { slug: 'corporativo', name: 'Corporativo', accentBg: '#F3F4F6', accentColor: '#374151' },
];

export const FALLBACK_MATERIALS: MaterialRow[] = [
  { slug: 'dryfit',     label: 'Dry Fit',         desc: 'Transpirable, secado ultra rápido. Ideal para deportes intensos y calor extremo.', tag: 'Performance',  tagColor: '#1D4ED8', tagBg: '#DBEAFE', features: ['Transpirable', 'Secado rápido', 'Anti-olor'] },
  { slug: 'microfibra', label: 'Microfibra',      desc: 'Ultra suave al tacto, antiestático. Ligero como una segunda piel.', tag: 'Ultra Ligero', tagColor: '#7C3AED', tagBg: '#EDE9FE', features: ['Ultra suave', 'Antiestático', 'Ligero'] },
  { slug: 'polydep',    label: 'Poliéster Dep.',  desc: 'Wicking activo, resistente al sudor. Fabricado para alta intensidad.', tag: 'Wicking', tagColor: '#0891B2', tagBg: '#CFFAFE', features: ['Wicking activo', 'Resistente', 'Deportivo'] },
  { slug: 'cotton',     label: 'Algodón',         desc: 'Suave, natural y transpirable. Comodidad todo el día sin complicaciones.', tag: 'Natural', tagColor: '#15803D', tagBg: '#DCFCE7', features: ['Natural', 'Suave', 'Transpirable'] },
  { slug: 'peinado',    label: 'Algodón Peinado', desc: 'Fibra compacta, acabado fino. Menos pelusa, más elegancia casual.', tag: 'Fino', tagColor: '#166534', tagBg: '#BBF7D0', features: ['Compacto', 'Sin pelusa', 'Fino'] },
  { slug: 'jersey',     label: 'Jersey',          desc: 'Elástico y resistente a arrugas. El favorito para outfits casuales urbanos.', tag: 'Elástico', tagColor: '#B45309', tagBg: '#FEF3C7', features: ['Elástico', 'Sin arrugas', 'Cómodo'] },
  { slug: 'pique',      label: 'Piqué Premium',   desc: 'Trama waffle característica. Formal, estructurado y resistente a la deformación.', tag: 'Premium', tagColor: '#374151', tagBg: '#F3F4F6', features: ['Trama waffle', 'Formal', 'Resistente'] },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

interface FullProduct {
  slug: string; name: string; category: string; material: MaterialType; silhouette: Silhouette;
  price: number; badge?: string; defaultHex: string; defaultName: string; fit: string; collar: string;
  description: string; colors: ProductColor[]; features: ProductFeature[]; benefits: string[]; specs: ProductSpec[];
  rating: number; reviews: number;
}

const C = (label: string, hex: string): ProductColor => ({ label, hex });

const RAW: FullProduct[] = [
  {
    slug: 'athletic-pro', name: 'Athletic Pro', category: 'deportivo', material: 'dryfit', silhouette: 'athletic',
    price: 89, badge: 'Más vendido', defaultHex: '#1E40AF', defaultName: 'Azul Royal', fit: 'Slim Fit', collar: 'Cuello redondo',
    description: 'El polo deportivo de alto rendimiento para quienes no se detienen. Confeccionado en Dry Fit transpirable con corte atlético slim fit, diseñado para el movimiento libre y el trabajo bajo el sol de Iquitos.',
    colors: [C('Azul Royal', '#1E40AF'), C('Negro', '#111827'), C('Rojo', '#DC2626'), C('Verde', '#166534'), C('Blanco', '#FFFFFF'), C('Naranja', '#EA580C')],
    features: [
      { icon: 'wind', title: 'Ultra transpirable', desc: 'Tejido con microporos que permiten la circulación del aire' },
      { icon: 'droplets', title: 'Secado rápido', desc: 'La humedad se evapora 4x más rápido que el algodón' },
      { icon: 'zap', title: 'Corte atlético', desc: 'Ergonómico, sin restricciones, máximo movimiento' },
    ],
    benefits: ['Resistente a la decoloración por lavados frecuentes', 'Ideal para clima cálido y húmedo de Iquitos', 'Impresión de logotipos y números resistente', 'Disponible desde talla XS hasta 4XL'],
    specs: [
      { label: 'Material', value: '100% Poliéster Dry Fit' }, { label: 'Peso', value: '130 g/m²' },
      { label: 'Cuello', value: 'Cuello redondo con ribete' }, { label: 'Corte', value: 'Slim fit atlético' },
      { label: 'Mangas', value: 'Manga corta raglan' }, { label: 'Lavado', value: 'Máquina, 30°C, no planchar estampado' },
    ], rating: 4.9, reviews: 248,
  },
  {
    slug: 'speed-runner', name: 'Speed Runner', category: 'deportivo', material: 'microfibra', silhouette: 'athletic',
    price: 95, defaultHex: '#DC2626', defaultName: 'Rojo Fuego', fit: 'Ultra Slim', collar: 'Cuello V',
    description: 'Velocidad y estilo en un solo polo. La Microfibra de alta calidad proporciona un acabado deportivo brillante con excelente gestión de la humedad, perfecto para actividades de alto impacto.',
    colors: [C('Rojo Fuego', '#DC2626'), C('Negro', '#111827'), C('Azul', '#2563EB'), C('Verde', '#166534'), C('Amarillo', '#CA8A04'), C('Naranja', '#EA580C')],
    features: [
      { icon: 'wind', title: 'Microfibra técnica', desc: 'Fibras ultrafinas para máxima ligereza y rendimiento' },
      { icon: 'droplets', title: 'Gestión de humedad', desc: 'Sistema wicking avanzado, mantiene el cuerpo seco' },
      { icon: 'zap', title: 'Alta durabilidad', desc: 'Resistente a la abrasión y deformación' },
    ],
    benefits: ['Acabado deportivo con brillo sutil', 'Perfecto para equipos de fútbol, vóley y atletismo', 'Sublimación de colores sin límites de diseño', 'Disponible desde talla XS hasta 4XL'],
    specs: [
      { label: 'Material', value: '100% Poliéster Microfibra' }, { label: 'Peso', value: '110 g/m²' },
      { label: 'Cuello', value: 'Cuello redondo con ribete' }, { label: 'Corte', value: 'Slim fit atlético' },
      { label: 'Mangas', value: 'Manga corta ergonómica' }, { label: 'Lavado', value: 'Máquina, 30°C, sin secadora' },
    ], rating: 4.9, reviews: 248,
  },
  {
    slug: 'poly-sport-x', name: 'Poly Sport X', category: 'deportivo', material: 'polydep', silhouette: 'athletic',
    price: 85, defaultHex: '#0891B2', defaultName: 'Azul Agua', fit: 'Regular Fit', collar: 'Cuello redondo',
    description: 'Rendimiento puro para alta intensidad. El Poliéster Deportivo ofrece wicking activo y gran resistencia al desgaste, manteniéndote seco en cada entrenamiento bajo el calor de la selva.',
    colors: [C('Azul Agua', '#0891B2'), C('Negro', '#111827'), C('Azul', '#1E40AF'), C('Verde', '#166534'), C('Gris', '#6B7280'), C('Blanco', '#FFFFFF')],
    features: [
      { icon: 'wind', title: 'Poliéster deportivo', desc: 'Tejido ligero con gran resistencia al desgaste' },
      { icon: 'droplets', title: 'Wicking activo', desc: 'Aleja el sudor de la piel para mantenerte seco' },
      { icon: 'zap', title: 'Resistente', desc: 'Soporta el uso intenso y los lavados frecuentes' },
    ],
    benefits: ['Resistente a la decoloración por lavados frecuentes', 'Ideal para clima cálido y húmedo de Iquitos', 'Impresión de logotipos y números resistente', 'Disponible desde talla XS hasta 4XL'],
    specs: [
      { label: 'Material', value: '100% Poliéster Deportivo' }, { label: 'Peso', value: '140 g/m²' },
      { label: 'Cuello', value: 'Cuello redondo con ribete' }, { label: 'Corte', value: 'Regular fit' },
      { label: 'Mangas', value: 'Manga corta' }, { label: 'Lavado', value: 'Máquina, 30°C, sin secadora' },
    ], rating: 4.8, reviews: 192,
  },
  {
    slug: 'urban-classic', name: 'Urban Classic', category: 'casual', material: 'peinado', silhouette: 'polo',
    price: 79, badge: 'Nuevo', defaultHex: '#166534', defaultName: 'Verde Selva', fit: 'Regular Fit', collar: 'Cuello polo',
    description: 'El polo casual perfecto para el día a día. Confeccionado en Algodón Peinado de alta calidad, suave al tacto y con un corte relajado que sienta bien en cualquier ocasión.',
    colors: [C('Verde Selva', '#166534'), C('Blanco', '#FFFFFF'), C('Negro', '#111827'), C('Azul', '#2563EB'), C('Celeste', '#0EA5E9'), C('Gris', '#6B7280')],
    features: [
      { icon: 'award', title: 'Algodón peinado', desc: 'Fibras más largas y finas para mayor suavidad y durabilidad' },
      { icon: 'check-circle', title: 'Tacto premium', desc: 'Sensación suave y agradable todo el día' },
      { icon: 'rotate-ccw', title: 'No se deforma', desc: 'Conserva su forma y color después de múltiples lavados' },
    ],
    benefits: ['Perfecto para uso diario y eventos casuales', 'Compatible con cualquier técnica de personalización', 'Cuello polo clásico con 2 botones', 'Disponible desde talla XS hasta 3XL'],
    specs: [
      { label: 'Material', value: '100% Algodón Peinado' }, { label: 'Peso', value: '180 g/m²' },
      { label: 'Cuello', value: 'Cuello polo clásico con placket' }, { label: 'Corte', value: 'Regular fit, relajado' },
      { label: 'Botones', value: '2 botones de nácar' }, { label: 'Lavado', value: 'Máquina, 40°C, plancha suave' },
    ], rating: 4.9, reviews: 248,
  },
  {
    slug: 'daily-comfort', name: 'Daily Comfort', category: 'casual', material: 'cotton', silhouette: 'polo',
    price: 69, defaultHex: '#854D0E', defaultName: 'Café Tierra', fit: 'Relaxed Fit', collar: 'Cuello polo',
    description: 'Comodidad natural sin complicaciones. El Algodón 100% transpirable hace de este polo el clásico de siempre: suave, fresco y perfecto para el uso diario en cualquier momento.',
    colors: [C('Café Tierra', '#854D0E'), C('Blanco', '#FFFFFF'), C('Negro', '#111827'), C('Azul', '#2563EB'), C('Verde', '#166534'), C('Gris', '#6B7280')],
    features: [
      { icon: 'award', title: 'Algodón natural', desc: 'Fibra 100% natural, suave y transpirable' },
      { icon: 'check-circle', title: 'Frescura diaria', desc: 'Cómodo y fresco durante todo el día' },
      { icon: 'rotate-ccw', title: 'Clásico atemporal', desc: 'Conserva su forma lavado tras lavado' },
    ],
    benefits: ['Perfecto para uso diario y eventos casuales', 'Compatible con cualquier técnica de personalización', 'Cuello polo clásico con 2 botones', 'Disponible desde talla XS hasta 3XL'],
    specs: [
      { label: 'Material', value: '100% Algodón' }, { label: 'Peso', value: '170 g/m²' },
      { label: 'Cuello', value: 'Cuello polo clásico' }, { label: 'Corte', value: 'Relaxed fit' },
      { label: 'Botones', value: '2 botones' }, { label: 'Lavado', value: 'Máquina, 40°C, plancha suave' },
    ], rating: 4.8, reviews: 176,
  },
  {
    slug: 'jersey-flex', name: 'Jersey Flex', category: 'casual', material: 'jersey', silhouette: 'polo',
    price: 72, defaultHex: '#4B5563', defaultName: 'Gris Urbano', fit: 'Boxy Fit', collar: 'Cuello polo',
    description: 'Estilo urbano con libertad de movimiento. El tejido Jersey elástico y resistente a las arrugas es el favorito para outfits casuales modernos que no sacrifican la comodidad.',
    colors: [C('Gris Urbano', '#4B5563'), C('Negro', '#111827'), C('Blanco', '#FFFFFF'), C('Azul Navy', '#1E293B'), C('Verde', '#166534'), C('Café', '#854D0E')],
    features: [
      { icon: 'award', title: 'Tejido jersey', desc: 'Elástico y con excelente caída para un look urbano' },
      { icon: 'check-circle', title: 'Sin arrugas', desc: 'Listo para usar, resistente a las arrugas' },
      { icon: 'rotate-ccw', title: 'Cómodo y flexible', desc: 'Se adapta al movimiento sin perder forma' },
    ],
    benefits: ['Perfecto para uso diario y eventos casuales', 'Compatible con cualquier técnica de personalización', 'Cuello polo clásico con 2 botones', 'Disponible desde talla XS hasta 3XL'],
    specs: [
      { label: 'Material', value: 'Tejido Jersey de algodón' }, { label: 'Peso', value: '175 g/m²' },
      { label: 'Cuello', value: 'Cuello polo clásico' }, { label: 'Corte', value: 'Boxy fit moderno' },
      { label: 'Botones', value: '2 botones' }, { label: 'Lavado', value: 'Máquina, 40°C, plancha suave' },
    ], rating: 4.8, reviews: 164,
  },
  {
    slug: 'executive-elite', name: 'Executive Elite', category: 'corporativo', material: 'pique', silhouette: 'corporate',
    price: 109, badge: 'Premium', defaultHex: '#1E293B', defaultName: 'Azul Navy', fit: 'Straight Fit', collar: 'Cuello polo',
    description: 'La presencia ejecutiva que tu empresa merece. El Executive Elite está confeccionado en Piqué Premium con cuello estructurado de spread collar, brindando una imagen profesional y sofisticada.',
    colors: [C('Azul Navy', '#1E293B'), C('Blanco', '#FFFFFF'), C('Negro', '#111827'), C('Gris oscuro', '#374151'), C('Azul rey', '#1D4ED8'), C('Borgoña', '#881337')],
    features: [
      { icon: 'award', title: 'Piqué Premium', desc: 'Tejido de punto con relieve que aporta textura y elegancia' },
      { icon: 'check-circle', title: 'Cuello estructurado', desc: 'Spread collar con soporte interno, mantiene su forma todo el día' },
      { icon: 'shield', title: 'Acabado ejecutivo', desc: 'Costuras reforzadas y botones de alta calidad' },
    ],
    benefits: ['Ideal para uniformes corporativos y presentaciones', 'Logo bordado disponible (recomendado sobre impresión)', 'Placket con 4 botones y forro interior', 'Disponible desde talla XS hasta 4XL'],
    specs: [
      { label: 'Material', value: '60% Algodón, 40% Poliéster Piqué' }, { label: 'Peso', value: '220 g/m²' },
      { label: 'Cuello', value: 'Spread collar estructurado' }, { label: 'Corte', value: 'Regular fit, formal' },
      { label: 'Botones', value: '4 botones con forro de color' }, { label: 'Lavado', value: 'Máquina, 30°C, plancha media' },
    ], rating: 4.9, reviews: 248,
  },
  {
    slug: 'business-pro', name: 'Business Pro', category: 'corporativo', material: 'pique', silhouette: 'corporate',
    price: 109, defaultHex: '#FFFFFF', defaultName: 'Blanco', fit: 'Straight Fit', collar: 'Cuello polo',
    description: 'Imagen corporativa impecable en blanco. El Business Pro en Piqué Premium ofrece un acabado formal y resistente, perfecto para uniformes que proyectan profesionalismo y orden.',
    colors: [C('Blanco', '#FFFFFF'), C('Azul Navy', '#1E293B'), C('Negro', '#111827'), C('Gris oscuro', '#374151'), C('Azul rey', '#1D4ED8'), C('Celeste', '#0EA5E9')],
    features: [
      { icon: 'award', title: 'Piqué Premium', desc: 'Tejido de punto con relieve que aporta textura y elegancia' },
      { icon: 'check-circle', title: 'Cuello estructurado', desc: 'Spread collar con soporte interno, mantiene su forma todo el día' },
      { icon: 'shield', title: 'Acabado ejecutivo', desc: 'Costuras reforzadas y botones de alta calidad' },
    ],
    benefits: ['Ideal para uniformes corporativos y presentaciones', 'Logo bordado disponible (recomendado sobre impresión)', 'Placket con 4 botones y forro interior', 'Disponible desde talla XS hasta 4XL'],
    specs: [
      { label: 'Material', value: '60% Algodón, 40% Poliéster Piqué' }, { label: 'Peso', value: '220 g/m²' },
      { label: 'Cuello', value: 'Spread collar estructurado' }, { label: 'Corte', value: 'Regular fit, formal' },
      { label: 'Botones', value: '4 botones con forro de color' }, { label: 'Lavado', value: 'Máquina, 30°C, plancha media' },
    ], rating: 4.9, reviews: 210,
  },
  {
    slug: 'corporate-plus', name: 'Corporate Plus', category: 'corporativo', material: 'pique', silhouette: 'corporate',
    price: 115, defaultHex: '#374151', defaultName: 'Gris Carbón', fit: 'Straight Fit', collar: 'Cuello Mao',
    description: 'Elegancia corporativa con cuello Mao. El Corporate Plus eleva el uniforme con un acabado premium en Piqué y un cuello distintivo, ideal para equipos que buscan diferenciarse con estilo.',
    colors: [C('Gris Carbón', '#374151'), C('Negro', '#111827'), C('Azul Navy', '#1E293B'), C('Blanco', '#FFFFFF'), C('Azul rey', '#1D4ED8'), C('Borgoña', '#881337')],
    features: [
      { icon: 'award', title: 'Piqué Premium', desc: 'Tejido de punto con relieve que aporta textura y elegancia' },
      { icon: 'check-circle', title: 'Cuello Mao', desc: 'Acabado distintivo y moderno que estiliza el uniforme' },
      { icon: 'shield', title: 'Acabado ejecutivo', desc: 'Costuras reforzadas y materiales de alta calidad' },
    ],
    benefits: ['Ideal para uniformes corporativos y presentaciones', 'Logo bordado disponible (recomendado sobre impresión)', 'Cuello Mao estructurado', 'Disponible desde talla XS hasta 4XL'],
    specs: [
      { label: 'Material', value: '60% Algodón, 40% Poliéster Piqué' }, { label: 'Peso', value: '225 g/m²' },
      { label: 'Cuello', value: 'Cuello Mao estructurado' }, { label: 'Corte', value: 'Straight fit, formal' },
      { label: 'Botones', value: 'Sin botones, cuello cerrado' }, { label: 'Lavado', value: 'Máquina, 30°C, plancha media' },
    ], rating: 4.9, reviews: 198,
  },
];

const catName = (slug: string) => FALLBACK_CATEGORIES.find((c) => c.slug === slug)?.name ?? '';
const matLabel = (slug: MaterialType) => FALLBACK_MATERIALS.find((m) => m.slug === slug)?.label ?? '';

// Tarjetas del catálogo
export const FALLBACK_PRODUCTS: CatalogProduct[] = RAW.map((p) => ({
  slug: p.slug, name: p.name, category: p.category, silhouette: p.silhouette,
  material: p.material, colorHex: p.defaultHex, colorName: p.defaultName,
  price: p.price, cut: p.fit, collar: p.collar,
}));

// Ficha de producto por slug
export function fallbackProductDetail(slug: string): ProductDetail | null {
  const p = RAW.find((x) => x.slug === slug);
  if (!p) return null;
  const related: RelatedProduct[] = RAW
    .filter((x) => x.category === p.category && x.slug !== p.slug)
    .slice(0, 3)
    .map((r) => ({
      slug: r.slug, name: r.name, type: catName(r.category), materialLabel: matLabel(r.material),
      price: r.price, defaultColor: r.defaultHex, material: r.material, silhouette: r.silhouette,
    }));
  return {
    slug: p.slug, name: p.name, type: catName(p.category), category: p.category, silhouette: p.silhouette,
    material: p.material, materialLabel: matLabel(p.material), description: p.description, price: p.price,
    badge: p.badge, defaultColor: p.defaultHex, colors: p.colors, features: p.features, benefits: p.benefits,
    specs: p.specs, sizes: SIZES, rating: p.rating, reviews: p.reviews, related,
  };
}
