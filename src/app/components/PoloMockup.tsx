import React, { useId } from 'react';

export type Silhouette = 'athletic' | 'polo' | 'corporate';
export type MaterialType = 'dryfit' | 'microfibra' | 'polydep' | 'cotton' | 'peinado' | 'jersey' | 'pique';

export interface PoloMockupProps {
  color?: string;
  silhouette?: Silhouette;
  material?: MaterialType;
  view?: 'front' | 'back' | 'left' | 'right';
  logoUrl?: string;
  customText?: string;
  className?: string;
}

const MAT_CFG: Record<MaterialType, {
  highlight: number; shadow: number; sheen: boolean;
  sheenIntensity: number; grain: number; displacement: number; gloss: number;
}> = {
  dryfit:     { highlight: 0.38, shadow: 0.24, sheen: true,  sheenIntensity: 0.32, grain: 0.55, displacement: 2.8, gloss: 0.22 },
  microfibra: { highlight: 0.30, shadow: 0.18, sheen: true,  sheenIntensity: 0.26, grain: 0.45, displacement: 2.2, gloss: 0.18 },
  polydep:    { highlight: 0.32, shadow: 0.20, sheen: true,  sheenIntensity: 0.24, grain: 0.50, displacement: 2.5, gloss: 0.15 },
  cotton:     { highlight: 0.12, shadow: 0.18, sheen: false, sheenIntensity: 0,    grain: 0.28, displacement: 4.0, gloss: 0.04 },
  peinado:    { highlight: 0.16, shadow: 0.16, sheen: false, sheenIntensity: 0,    grain: 0.22, displacement: 3.5, gloss: 0.06 },
  jersey:     { highlight: 0.18, shadow: 0.17, sheen: false, sheenIntensity: 0,    grain: 0.35, displacement: 4.5, gloss: 0.05 },
  pique:      { highlight: 0.22, shadow: 0.20, sheen: false, sheenIntensity: 0,    grain: 0.30, displacement: 3.8, gloss: 0.08 },
};

// ATHLETIC: Slim cut, crew neck, raglan-inspired — tapered waist
const ATH_BODY = 'M 164 58 C 173 40 207 40 216 58 L 294 79 C 320 91 356 118 366 156 C 371 172 367 188 357 197 C 347 206 331 204 321 195 L 315 170 L 304 496 Q 190 512 76 496 L 65 170 L 59 195 C 49 204 33 206 23 197 C 13 188 9 172 14 156 C 24 118 60 91 86 79 Z';
const ATH_SLEEVE_R = 'M 216 58 L 294 79 C 320 91 356 118 366 156 L 357 197 C 347 206 331 204 321 195 L 315 170 C 310 145 305 120 294 79 C 280 68 248 62 216 58 Z';
const ATH_SLEEVE_L = 'M 164 58 L 86 79 C 60 91 24 118 14 156 L 23 197 C 33 206 49 204 59 195 L 65 170 C 70 145 75 120 86 79 C 100 68 132 62 164 58 Z';
const ATH_NECKBAND = 'M 164 58 C 173 40 207 40 216 58 C 208 75 172 75 164 58 Z';
const ATH_NECKBAND_INNER = 'M 167 60 C 175 44 205 44 213 60 C 206 73 174 73 167 60 Z';

// POLO/CASUAL: Classic polo collar, regular relaxed fit
const POLO_BODY = 'M 150 78 L 82 96 C 55 108 20 134 10 166 C 5 182 8 198 22 204 C 36 210 54 206 62 192 L 64 178 L 58 496 Q 190 512 322 496 L 316 178 L 318 192 C 326 206 344 210 358 204 C 372 198 375 182 370 166 C 360 134 325 108 298 96 L 230 78 C 216 70 164 70 150 78 Z';
const POLO_COLLAR_FULL = 'M 150 78 L 116 34 C 150 18 172 12 190 10 C 208 12 230 18 264 34 L 230 78 C 218 72 162 72 150 78 Z';
const POLO_COLLAR_L = 'M 150 78 L 116 34 C 138 26 160 22 178 20 L 178 78 C 170 78 160 78 150 78 Z';
const POLO_COLLAR_R = 'M 230 78 L 264 34 C 242 26 220 22 202 20 L 202 78 C 210 78 220 78 230 78 Z';
const POLO_COLLAR_SHADOW = 'M 150 78 C 168 82 190 84 210 82 L 230 78 L 264 34 C 250 38 232 40 210 40 L 190 38 L 170 40 C 148 40 130 38 116 34 Z';

// CORPORATE: Spread collar, structured formal body
const CORP_BODY = 'M 128 72 L 76 92 C 50 106 20 134 14 172 C 10 188 14 204 28 212 C 42 220 60 216 68 204 L 58 178 L 56 496 Q 190 512 324 496 L 322 178 L 312 204 C 320 216 338 220 352 212 C 366 204 370 188 366 172 C 360 134 330 106 304 92 L 252 72 C 230 62 150 62 128 72 Z';
const CORP_COLLAR_L = 'M 128 72 L 90 26 C 124 10 160 4 190 4 L 190 84 C 168 84 146 78 128 72 Z';
const CORP_COLLAR_R = 'M 252 72 L 290 26 C 256 10 220 4 190 4 L 190 84 C 212 84 234 78 252 72 Z';
const CORP_COLLAR_SHADOW = 'M 128 72 L 190 84 L 252 72 C 240 60 218 54 190 52 C 162 54 140 60 128 72 Z';

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lightenColor(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.min(255,Math.round(r+amount*255))},${Math.min(255,Math.round(g+amount*255))},${Math.min(255,Math.round(b+amount*255))})`;
}

function darkenColor(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.max(0,Math.round(r-amount*255))},${Math.max(0,Math.round(g-amount*255))},${Math.max(0,Math.round(b-amount*255))})`;
}

function isLight(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

function FabricFilters({ uid, mat, grain, displacement }: { uid: string; mat: MaterialType; grain: number; displacement: number }) {
  const noiseFreq = mat === 'dryfit' ? '0.82 0.78' : mat === 'pique' ? '0.60 0.55' : mat === 'jersey' ? '0.50 0.65' : '0.70 0.68';
  const noiseOctaves = mat === 'pique' ? 3 : mat === 'jersey' ? 4 : 5;
  const noiseType = mat === 'dryfit' || mat === 'microfibra' ? 'turbulence' : 'fractalNoise';
  return (
    <filter id={`fab${uid}`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
      <feTurbulence type={noiseType} baseFrequency={noiseFreq} numOctaves={noiseOctaves} seed={7} result="noise" />
      <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
      <feComponentTransfer in="grayNoise" result="scaledNoise">
        <feFuncR type="linear" slope={grain} intercept={(1 - grain) * 0.5} />
        <feFuncG type="linear" slope={grain} intercept={(1 - grain) * 0.5} />
        <feFuncB type="linear" slope={grain} intercept={(1 - grain) * 0.5} />
      </feComponentTransfer>
      <feBlend in="SourceGraphic" in2="scaledNoise" mode="multiply" result="textured" />
      <feComposite in="textured" in2="SourceGraphic" operator="in" />
    </filter>
  );
}

function MaterialPattern({ uid, mat }: { uid: string; mat: MaterialType }) {
  switch (mat) {
    case 'dryfit': return (
      <pattern id={`pt${uid}`} patternUnits="userSpaceOnUse" width="12" height="10">
        <path d="M6 0 L12 3 L12 7 L6 10 L0 7 L0 3 Z" fill="none" stroke="currentColor" strokeWidth="0.55" opacity="0.45" />
        <circle cx="6" cy="5" r="0.9" fill="currentColor" opacity="0.10" />
      </pattern>
    );
    case 'microfibra': return (
      <pattern id={`pt${uid}`} patternUnits="userSpaceOnUse" width="3.5" height="3.5" patternTransform="rotate(25)">
        <line x1="0" y1="0" x2="0" y2="3.5" stroke="currentColor" strokeWidth="0.45" opacity="0.38" />
        <line x1="1.75" y1="0" x2="1.75" y2="3.5" stroke="currentColor" strokeWidth="0.25" opacity="0.20" />
      </pattern>
    );
    case 'polydep': return (
      <pattern id={`pt${uid}`} patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
        <path d="M0 3.5 L3.5 0 L7 3.5 L3.5 7 Z" fill="none" stroke="currentColor" strokeWidth="0.45" opacity="0.32" />
      </pattern>
    );
    case 'cotton': return (
      <pattern id={`pt${uid}`} patternUnits="userSpaceOnUse" width="5" height="5">
        <rect x="0" y="0" width="2.5" height="2.5" fill="currentColor" opacity="0.055" />
        <rect x="2.5" y="2.5" width="2.5" height="2.5" fill="currentColor" opacity="0.055" />
        <line x1="0" y1="2.5" x2="5" y2="2.5" stroke="currentColor" strokeWidth="0.30" opacity="0.12" />
        <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="currentColor" strokeWidth="0.30" opacity="0.12" />
      </pattern>
    );
    case 'peinado': return (
      <pattern id={`pt${uid}`} patternUnits="userSpaceOnUse" width="3.5" height="3.5">
        <line x1="0" y1="1.75" x2="3.5" y2="1.75" stroke="currentColor" strokeWidth="0.35" opacity="0.18" />
        <line x1="1.75" y1="0" x2="1.75" y2="3.5" stroke="currentColor" strokeWidth="0.35" opacity="0.18" />
      </pattern>
    );
    case 'jersey': return (
      <pattern id={`pt${uid}`} patternUnits="userSpaceOnUse" width="8" height="6">
        <line x1="0" y1="2" x2="8" y2="2" stroke="currentColor" strokeWidth="0.9" opacity="0.12" />
        <line x1="0" y1="4" x2="8" y2="4" stroke="currentColor" strokeWidth="0.45" opacity="0.07" />
        <line x1="0" y1="6" x2="8" y2="6" stroke="currentColor" strokeWidth="0.9" opacity="0.12" />
        <path d="M 2 2 L 4 4 L 6 2" fill="none" stroke="currentColor" strokeWidth="0.28" opacity="0.06" />
      </pattern>
    );
    case 'pique': return (
      <pattern id={`pt${uid}`} patternUnits="userSpaceOnUse" width="9" height="9">
        <rect x="0" y="0" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="0.65" opacity="0.18" />
        <rect x="0.8" y="0.8" width="3.4" height="3.4" fill="none" stroke="currentColor" strokeWidth="0.28" opacity="0.10" />
        <rect x="4.8" y="4.8" width="3.4" height="3.4" fill="none" stroke="currentColor" strokeWidth="0.28" opacity="0.10" />
        <circle cx="4.5" cy="4.5" r="0.8" fill="currentColor" opacity="0.20" />
        <circle cx="0"   cy="0"   r="0.6" fill="currentColor" opacity="0.14" />
        <circle cx="9"   cy="0"   r="0.6" fill="currentColor" opacity="0.14" />
        <circle cx="0"   cy="9"   r="0.6" fill="currentColor" opacity="0.14" />
        <circle cx="9"   cy="9"   r="0.6" fill="currentColor" opacity="0.14" />
      </pattern>
    );
    default: return null;
  }
}

export function PoloMockup({
  color = '#2563EB',
  silhouette = 'polo',
  material = 'cotton',
  view = 'front',
  logoUrl,
  customText,
  className = '',
}: PoloMockupProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const cfg = MAT_CFG[material];
  const light = isLight(color);
  const textureColor = light ? '#000000' : '#FFFFFF';

  const hi    = lightenColor(color, cfg.highlight);
  const sh    = darkenColor(color,  cfg.shadow);
  const dsh   = darkenColor(color,  cfg.shadow + 0.14);
  const vdsh  = darkenColor(color,  cfg.shadow + 0.26);
  const coll  = light ? darkenColor(color, 0.08) : lightenColor(color, 0.07);

  const bodyPath = silhouette === 'athletic' ? ATH_BODY : silhouette === 'corporate' ? CORP_BODY : POLO_BODY;

  const gB   = `gB${uid}`, gT  = `gT${uid}`, gS  = `gS${uid}`;
  const gBo  = `gBo${uid}`, gSh = `gSh${uid}`, gRm = `gRm${uid}`, gCo = `gCo${uid}`;
  const gSl  = `gSl${uid}`, gNi = `gNi${uid}`;
  const clipId = `cl${uid}`;
  const flipTransform = view === 'right' ? 'scale(-1,1) translate(-380,0)' : undefined;

  const ptId = `pt${uid}`;

  return (
    <svg
      viewBox="0 0 380 520"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        overflow: 'visible',
        filter: [
          'drop-shadow(0 20px 36px rgba(0,0,0,0.22))',
          'drop-shadow(0 6px 12px rgba(0,0,0,0.16))',
          'drop-shadow(0 2px 4px rgba(0,0,0,0.10))',
        ].join(' '),
      }}
    >
      <defs>
        <MaterialPattern uid={uid} mat={material} />
        <FabricFilters uid={uid} mat={material} grain={cfg.grain} displacement={cfg.displacement} />

        {/* Body base gradient — radial warm key light from top-left */}
        <radialGradient id={gB} cx="38%" cy="25%" r="68%" gradientUnits="objectBoundingBox">
          <stop offset="0%"   stopColor={hi}    />
          <stop offset="38%"  stopColor={color} />
          <stop offset="100%" stopColor={sh}    />
        </radialGradient>

        {/* Top key light — strong highlight on upper-left chest */}
        <radialGradient id={gT} cx="28%" cy="8%" r="50%" gradientUnits="objectBoundingBox">
          <stop offset="0%"  stopColor="#FFFFFF" stopOpacity={cfg.highlight * 0.90} />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity={cfg.highlight * 0.12} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        {/* Side ambient occlusion — darkens both sides and under-arms */}
        <linearGradient id={gS} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor={dsh} stopOpacity="0.58" />
          <stop offset="10%"  stopColor={dsh} stopOpacity="0.08" />
          <stop offset="50%"  stopColor={dsh} stopOpacity="0" />
          <stop offset="90%"  stopColor={dsh} stopOpacity="0.08" />
          <stop offset="100%" stopColor={dsh} stopOpacity="0.58" />
        </linearGradient>

        {/* Bottom shadow — natural form shadow at hem */}
        <linearGradient id={gBo} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="45%"  stopColor={sh}   stopOpacity="0" />
          <stop offset="82%"  stopColor={sh}   stopOpacity="0.22" />
          <stop offset="100%" stopColor={vdsh} stopOpacity="0.62" />
        </linearGradient>

        {/* Specular sheen for synthetic materials */}
        {cfg.sheen && (
          <radialGradient id={gSh} cx="26%" cy="18%" r="38%" gradientUnits="objectBoundingBox">
            <stop offset="0%"  stopColor="#FFFFFF" stopOpacity={cfg.sheenIntensity} />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity={cfg.sheenIntensity * 0.15} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        )}

        {/* Gloss/rim — subtle right edge highlight */}
        <linearGradient id={gRm} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="88%"  stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={cfg.gloss} />
        </linearGradient>

        {/* Collar gradient — more depth */}
        <radialGradient id={gCo} cx="50%" cy="0%" r="90%" gradientUnits="objectBoundingBox">
          <stop offset="0%"   stopColor={lightenColor(coll, 0.10)} />
          <stop offset="60%"  stopColor={coll} />
          <stop offset="100%" stopColor={darkenColor(coll, 0.12)} />
        </radialGradient>

        {/* Sleeve gradient — slightly different tone for visual depth */}
        <linearGradient id={gSl} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor={lightenColor(color, 0.04)} />
          <stop offset="100%" stopColor={darkenColor(color, 0.10)} />
        </linearGradient>

        {/* Inner neckband gradient */}
        <radialGradient id={gNi} cx="50%" cy="100%" r="80%" gradientUnits="objectBoundingBox">
          <stop offset="0%"   stopColor={darkenColor(coll, 0.15)} />
          <stop offset="100%" stopColor={darkenColor(coll, 0.05)} />
        </radialGradient>

        <clipPath id={clipId}>
          <path d={bodyPath} />
        </clipPath>
      </defs>

      <g transform={flipTransform}>

        {/* ─── ATHLETIC ──────────────────────────────────────── */}
        {silhouette === 'athletic' && <>
          {/* Separate sleeve fills for 3D depth */}
          <path d={ATH_SLEEVE_R} fill={`url(#${gSl})`} />
          <path d={ATH_SLEEVE_L} fill={`url(#${gSl})`} />

          {/* Body base */}
          <path d={ATH_BODY} fill={`url(#${gB})`} />

          {/* Fabric texture pattern */}
          <path d={ATH_BODY} fill={`url(#${ptId})`} style={{ color: textureColor }} opacity={0.14} />

          {/* Fabric grain filter overlay */}
          <path d={ATH_BODY} fill={color} filter={`url(#fab${uid})`} opacity={0.18} />

          {/* Light layers */}
          <path d={ATH_BODY} fill={`url(#${gT})`} />
          <path d={ATH_BODY} fill={`url(#${gS})`} />
          <path d={ATH_BODY} fill={`url(#${gBo})`} />
          <path d={ATH_BODY} fill={`url(#${gRm})`} />
          {cfg.sheen && <path d={ATH_BODY} fill={`url(#${gSh})`} />}

          {/* Organic wrinkles clipped to body */}
          <g clipPath={`url(#${clipId})`}>
            {/* Central body wrinkles — asymmetric for realism */}
            <path d="M 198 196 C 200 228 198 272 202 316 C 204 352 200 412 202 458"
              fill="none" stroke={lightenColor(color, 0.06)} strokeWidth="1.0" opacity="0.20" />
            <path d="M 172 210 C 170 248 174 298 171 344 C 168 384 172 430 170 468"
              fill="none" stroke={darkenColor(color, 0.06)} strokeWidth="0.8" opacity="0.16" />
            <path d="M 228 218 C 231 258 226 306 230 348 C 233 388 228 424 232 460"
              fill="none" stroke={darkenColor(color, 0.04)} strokeWidth="0.9" opacity="0.14" />
            {/* Underarm tension wrinkles */}
            <path d="M 100 195 C 115 210 128 226 124 248"
              fill="none" stroke={darkenColor(color, 0.10)} strokeWidth="1.1" opacity="0.20" />
            <path d="M 280 195 C 265 210 252 226 256 248"
              fill="none" stroke={darkenColor(color, 0.10)} strokeWidth="1.1" opacity="0.20" />
            {/* Horizontal tension across chest */}
            <path d="M 135 185 C 165 182 215 182 245 185"
              fill="none" stroke={lightenColor(color, 0.08)} strokeWidth="0.6" opacity="0.12" />
          </g>

          {/* Raglan seam lines with stitching detail */}
          <path d="M 216 58 L 294 79" fill="none" stroke={darkenColor(color, 0.20)} strokeWidth="2.2" opacity="0.32" />
          <path d="M 164 58 L 86 79"  fill="none" stroke={darkenColor(color, 0.20)} strokeWidth="2.2" opacity="0.32" />
          <path d="M 216 58 L 294 79" fill="none" stroke={lightenColor(color, 0.08)} strokeWidth="0.7" strokeDasharray="4,3" opacity="0.18" />
          <path d="M 164 58 L 86 79"  fill="none" stroke={lightenColor(color, 0.08)} strokeWidth="0.7" strokeDasharray="4,3" opacity="0.18" />

          {/* Side seam */}
          <path d="M 76 496 L 65 170" fill="none" stroke={darkenColor(color, 0.18)} strokeWidth="1.2" opacity="0.22" />
          <path d="M 304 496 L 315 170" fill="none" stroke={darkenColor(color, 0.18)} strokeWidth="1.2" opacity="0.22" />

          {/* Hem rib band */}
          <path d="M 76 496 Q 190 512 304 496" fill="none" stroke={darkenColor(color, 0.18)} strokeWidth="7" opacity="0.28" strokeLinecap="round" />
          <path d="M 80 490 Q 190 506 300 490" fill="none" stroke={lightenColor(color, 0.06)} strokeWidth="1.5" opacity="0.22" />

          {/* Cuff rib bands */}
          <path d="M 321 195 C 336 196 352 194 357 197" fill="none" stroke={darkenColor(color, 0.20)} strokeWidth="7" opacity="0.24" strokeLinecap="round" />
          <path d="M 23 197 C 28 200 44 202 59 195" fill="none" stroke={darkenColor(color, 0.20)} strokeWidth="7" opacity="0.24" strokeLinecap="round" />

          {/* Neckband */}
          <path d={ATH_NECKBAND} fill={coll} />
          <path d={ATH_NECKBAND} fill={`url(#${gCo})`} />
          <path d={ATH_NECKBAND_INNER} fill={darkenColor(coll, 0.12)} opacity="0.70" />
          <path d={ATH_NECKBAND} stroke={darkenColor(coll, 0.20)} strokeWidth="1.2" fill="none" opacity="0.60" />
          <path d="M 164 58 C 173 48 207 48 216 58" fill="none" stroke={lightenColor(coll, 0.14)} strokeWidth="0.9" opacity="0.50" />

          <path d={ATH_BODY} fill="none" stroke={darkenColor(color, 0.26)} strokeWidth="1.5" opacity="0.40" />
        </>}

        {/* ─── POLO / CASUAL ─────────────────────────────────── */}
        {silhouette === 'polo' && <>
          <path d={POLO_BODY} fill={`url(#${gB})`} />
          <path d={POLO_BODY} fill={`url(#${ptId})`} style={{ color: textureColor }} opacity={0.12} />
          <path d={POLO_BODY} fill={color} filter={`url(#fab${uid})`} opacity={0.16} />
          <path d={POLO_BODY} fill={`url(#${gT})`} />
          <path d={POLO_BODY} fill={`url(#${gS})`} />
          <path d={POLO_BODY} fill={`url(#${gBo})`} />
          <path d={POLO_BODY} fill={`url(#${gRm})`} />
          {cfg.sheen && <path d={POLO_BODY} fill={`url(#${gSh})`} />}

          <g clipPath={`url(#${clipId})`}>
            <path d="M 202 198 C 204 242 200 294 204 340 C 206 378 202 428 204 470"
              fill="none" stroke={lightenColor(color, 0.05)} strokeWidth="0.9" opacity="0.18" />
            <path d="M 174 212 C 172 256 175 306 173 350 C 170 390 174 432 172 472"
              fill="none" stroke={darkenColor(color, 0.05)} strokeWidth="0.8" opacity="0.16" />
            <path d="M 238 222 C 241 262 237 310 240 354 C 243 390 239 428 242 468"
              fill="none" stroke={darkenColor(color, 0.04)} strokeWidth="0.8" opacity="0.14" />
            {/* Chest horizontal wrinkle */}
            <path d="M 145 200 C 168 196 212 196 248 200"
              fill="none" stroke={lightenColor(color, 0.06)} strokeWidth="0.6" opacity="0.12" />
          </g>

          {/* Side seams with stitching */}
          <path d="M 58 496 L 64 178" fill="none" stroke={darkenColor(color, 0.16)} strokeWidth="1.2" opacity="0.20" />
          <path d="M 322 496 L 316 178" fill="none" stroke={darkenColor(color, 0.16)} strokeWidth="1.2" opacity="0.20" />

          {/* Hem */}
          <path d="M 58 496 Q 190 512 322 496" fill="none" stroke={darkenColor(color, 0.20)} strokeWidth="8" opacity="0.24" strokeLinecap="round" />
          <path d="M 62 489 Q 190 505 318 489" fill="none" stroke={lightenColor(color, 0.05)} strokeWidth="1.5" opacity="0.18" />
          {/* Side vent details */}
          <path d="M 60 488 L 68 470" fill="none" stroke={darkenColor(color, 0.14)} strokeWidth="1" opacity="0.22" />
          <path d="M 320 488 L 312 470" fill="none" stroke={darkenColor(color, 0.14)} strokeWidth="1" opacity="0.22" />

          {/* Collar assembly — more volume and depth */}
          <path d={POLO_COLLAR_SHADOW} fill={darkenColor(coll, 0.16)} opacity="0.40" />
          <path d={POLO_COLLAR_FULL} fill={coll} />
          <path d={POLO_COLLAR_FULL} fill={`url(#${gCo})`} />
          <path d={POLO_COLLAR_L} fill={darkenColor(coll, 0.12)} opacity="0.50" />
          <path d={POLO_COLLAR_R} fill={darkenColor(coll, 0.08)} opacity="0.42" />
          {/* Collar stitching edge */}
          <path d="M 150 78 L 116 34" fill="none" stroke={darkenColor(coll, 0.22)} strokeWidth="1.2" opacity="0.55" />
          <path d="M 230 78 L 264 34" fill="none" stroke={darkenColor(coll, 0.22)} strokeWidth="1.2" opacity="0.55" />
          <path d="M 152 76 L 118 36" fill="none" stroke={lightenColor(coll, 0.10)} strokeWidth="0.5" opacity="0.30" />
          <path d="M 228 76 L 262 36" fill="none" stroke={lightenColor(coll, 0.10)} strokeWidth="0.5" opacity="0.30" />
          {/* Collar fold crease */}
          <path d="M 150 78 C 168 75 190 74 210 75 L 230 78" fill="none" stroke={darkenColor(coll, 0.18)} strokeWidth="1.4" opacity="0.35" />

          {/* Placket (button band) */}
          <rect x="178" y="78" width="24" height="112" fill={darkenColor(color, 0.04)} opacity="0.88" />
          <rect x="178" y="78" width="24" height="112" fill="none" stroke={darkenColor(color, 0.16)} strokeWidth="1" opacity="0.60" />
          <line x1="178" y1="78" x2="178" y2="190" stroke={darkenColor(color, 0.20)} strokeWidth="0.7" opacity="0.40" />
          <line x1="202" y1="78" x2="202" y2="190" stroke={darkenColor(color, 0.20)} strokeWidth="0.7" opacity="0.40" />

          {/* Buttons — 3 realistic shirt buttons */}
          {([{ cy: 106 }, { cy: 134 }, { cy: 162 }]).map((b, i) => (
            <g key={i}>
              {/* Button shadow */}
              <ellipse cx={191} cy={b.cy + 1.5} rx={5} ry={4} fill="rgba(0,0,0,0.18)" />
              {/* Button body */}
              <ellipse cx={190} cy={b.cy} rx={4.8} ry={3.8} fill={darkenColor(color, 0.30)} opacity="0.95" />
              <ellipse cx={190} cy={b.cy} rx={3.8} ry={2.9} fill={darkenColor(color, 0.22)} opacity="0.88" />
              {/* Button rim */}
              <ellipse cx={190} cy={b.cy} rx={4.8} ry={3.8} fill="none" stroke={lightenColor(color, 0.05)} strokeWidth="0.6" opacity="0.22" />
              {/* Button holes */}
              <circle cx={188.8} cy={b.cy - 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.18)} strokeWidth="0.55" opacity="0.65" />
              <circle cx={191.2} cy={b.cy - 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.18)} strokeWidth="0.55" opacity="0.65" />
              <circle cx={188.8} cy={b.cy + 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.18)} strokeWidth="0.55" opacity="0.65" />
              <circle cx={191.2} cy={b.cy + 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.18)} strokeWidth="0.55" opacity="0.65" />
              {/* Button highlight */}
              <ellipse cx={188.5} cy={b.cy - 1.2} rx={1.8} ry={1.0} fill="rgba(255,255,255,0.18)" />
            </g>
          ))}

          <path d={POLO_COLLAR_FULL} fill="none" stroke={darkenColor(coll, 0.24)} strokeWidth="1.1" opacity="0.52" />
          <path d={POLO_BODY} fill="none" stroke={darkenColor(color, 0.24)} strokeWidth="1.5" opacity="0.38" />
        </>}

        {/* ─── CORPORATE ─────────────────────────────────────── */}
        {silhouette === 'corporate' && <>
          <path d={CORP_BODY} fill={`url(#${gB})`} />
          <path d={CORP_BODY} fill={`url(#${ptId})`} style={{ color: textureColor }} opacity={0.15} />
          <path d={CORP_BODY} fill={color} filter={`url(#fab${uid})`} opacity={0.15} />
          <path d={CORP_BODY} fill={`url(#${gT})`} />
          <path d={CORP_BODY} fill={`url(#${gS})`} />
          <path d={CORP_BODY} fill={`url(#${gBo})`} />
          <path d={CORP_BODY} fill={`url(#${gRm})`} />
          {cfg.sheen && <path d={CORP_BODY} fill={`url(#${gSh})`} />}

          <g clipPath={`url(#${clipId})`}>
            <path d="M 204 200 C 206 248 202 300 206 346 C 208 382 204 432 206 474"
              fill="none" stroke={lightenColor(color, 0.04)} strokeWidth="0.9" opacity="0.16" />
            <path d="M 170 212 C 168 258 172 308 170 352 C 167 392 171 434 169 476"
              fill="none" stroke={darkenColor(color, 0.04)} strokeWidth="0.8" opacity="0.14" />
            <path d="M 240 218 C 243 260 239 312 242 356 C 245 392 241 432 244 472"
              fill="none" stroke={darkenColor(color, 0.04)} strokeWidth="0.8" opacity="0.13" />
            {/* Structured chest line */}
            <path d="M 130 188 C 158 184 220 184 252 188"
              fill="none" stroke={lightenColor(color, 0.05)} strokeWidth="0.6" opacity="0.11" />
          </g>

          {/* Side seams */}
          <path d="M 56 496 L 58 178" fill="none" stroke={darkenColor(color, 0.18)} strokeWidth="1.2" opacity="0.22" />
          <path d="M 324 496 L 322 178" fill="none" stroke={darkenColor(color, 0.18)} strokeWidth="1.2" opacity="0.22" />

          {/* Hem — straight, formal */}
          <path d="M 56 496 Q 190 512 324 496" fill="none" stroke={darkenColor(color, 0.22)} strokeWidth="8" opacity="0.26" strokeLinecap="round" />
          <path d="M 60 489 Q 190 505 320 489" fill="none" stroke={lightenColor(color, 0.06)} strokeWidth="1.5" opacity="0.18" />

          {/* Wide spread collar — with volume and shadow */}
          <path d={CORP_COLLAR_SHADOW} fill={darkenColor(coll, 0.20)} opacity="0.38" />
          <path d={CORP_COLLAR_L} fill={coll} />
          <path d={CORP_COLLAR_L} fill={`url(#${gCo})`} />
          <path d={CORP_COLLAR_R} fill={darkenColor(coll, 0.10)} />
          <path d={CORP_COLLAR_R} fill={`url(#${gCo})`} opacity="0.72" />

          {/* Collar fold shadows */}
          <path d="M 128 72 L 190 84 L 252 72" fill="none" stroke={darkenColor(color, 0.28)} strokeWidth="4.0" opacity="0.20" />

          {/* Collar highlights — left outer edge lit, right in shadow */}
          <path d="M 128 72 C 148 60 170 56 188 58" fill="none" stroke={lightenColor(coll, 0.14)} strokeWidth="1.4" opacity="0.40" />
          <path d="M 252 72 C 232 60 210 56 192 58" fill="none" stroke={darkenColor(coll, 0.16)} strokeWidth="1.2" opacity="0.32" />

          {/* Collar point stitching */}
          <path d="M 90 26 C 110 20 130 16 150 14" fill="none" stroke={lightenColor(coll, 0.10)} strokeWidth="0.8" opacity="0.35" />
          <path d="M 290 26 C 270 20 250 16 230 14" fill="none" stroke={darkenColor(coll, 0.12)} strokeWidth="0.8" opacity="0.28" />

          {/* Button placket — full formal (4 buttons) */}
          <rect x="178" y="84" width="24" height="150" fill={darkenColor(color, 0.04)} opacity="0.85" />
          <rect x="178" y="84" width="24" height="150" fill="none" stroke={darkenColor(color, 0.18)} strokeWidth="1" opacity="0.55" />
          <line x1="178" y1="84" x2="178" y2="234" stroke={darkenColor(color, 0.22)} strokeWidth="0.7" opacity="0.38" />
          <line x1="202" y1="84" x2="202" y2="234" stroke={darkenColor(color, 0.22)} strokeWidth="0.7" opacity="0.38" />

          {/* 4 corporate buttons */}
          {([{ cy: 108 }, { cy: 134 }, { cy: 160 }, { cy: 186 }]).map((b, i) => (
            <g key={i}>
              <ellipse cx={191} cy={b.cy + 1.5} rx={5} ry={4} fill="rgba(0,0,0,0.18)" />
              <ellipse cx={190} cy={b.cy} rx={4.8} ry={3.8} fill={darkenColor(color, 0.32)} opacity="0.95" />
              <ellipse cx={190} cy={b.cy} rx={3.8} ry={2.9} fill={darkenColor(color, 0.24)} opacity="0.88" />
              <ellipse cx={190} cy={b.cy} rx={4.8} ry={3.8} fill="none" stroke={lightenColor(color, 0.04)} strokeWidth="0.6" opacity="0.20" />
              <circle cx={188.8} cy={b.cy - 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.16)} strokeWidth="0.55" opacity="0.62" />
              <circle cx={191.2} cy={b.cy - 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.16)} strokeWidth="0.55" opacity="0.62" />
              <circle cx={188.8} cy={b.cy + 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.16)} strokeWidth="0.55" opacity="0.62" />
              <circle cx={191.2} cy={b.cy + 0.9} r="0.70" fill="none" stroke={lightenColor(color, 0.16)} strokeWidth="0.55" opacity="0.62" />
              <ellipse cx={188.5} cy={b.cy - 1.2} rx={1.8} ry={1.0} fill="rgba(255,255,255,0.16)" />
            </g>
          ))}

          <path d={CORP_COLLAR_L} fill="none" stroke={darkenColor(coll, 0.24)} strokeWidth="1.1" opacity="0.54" />
          <path d={CORP_COLLAR_R} fill="none" stroke={darkenColor(coll, 0.24)} strokeWidth="1.1" opacity="0.54" />
          <path d={CORP_BODY}     fill="none" stroke={darkenColor(color, 0.26)} strokeWidth="1.5" opacity="0.38" />
        </>}

        {/* ─── LOGO ─────────────────────────────────────────── */}
        {logoUrl && (view === 'front' || view === 'back') && (
          <image href={logoUrl} x="158" y="196" width="64" height="64"
            preserveAspectRatio="xMidYMid meet" opacity="0.92"
            style={{ mixBlendMode: 'multiply' }} />
        )}

        {/* ─── TEXT ─────────────────────────────────────────── */}
        {customText && (view === 'front' || view === 'back') && (
          <text x="190" y="385" textAnchor="middle"
            fontFamily="'Outfit', sans-serif" fontWeight="700" fontSize="20"
            fill={light ? darkenColor(color, 0.44) : lightenColor(color, 0.64)}
            opacity="0.92" letterSpacing="1.5">
            {customText}
          </text>
        )}
      </g>
    </svg>
  );
}
