import { mulberry32 } from './math';

/** Canonical warm ink colors distilled from Painted-Lore style (never harsh pure #000). */
export const INK_ESPRESSO = '#140e0c';
export const INK_WARM_BROWN = '#6e422e';
export const INK_FABRIC_SEAM = '#7c7872';

// 3-tone cel shading helpers (base fill, cel shadow plane, thin rim highlight)
export interface CelTone {
  base: string;
  shadow: string;
  rim: string;
}

export interface CelOpts {
  /** x position (local) where the shadow plane begins */
  split?: number;
  /** 1 = shadow on +x side (light from upper-left), -1 = shadow on -x side */
  side?: 1 | -1;
  outline?: string;
  lineWidth?: number;
  rimWidth?: number;
}

export function cel(
  ctx: CanvasRenderingContext2D,
  build: (c: CanvasRenderingContext2D) => void,
  tone: CelTone,
  opts: CelOpts = {}
): void {
  const side = opts.side ?? 1;
  const split = opts.split ?? 0;

  ctx.save();
  ctx.beginPath();
  build(ctx);
  ctx.fillStyle = tone.base;
  ctx.fill();

  // Shadow plane + rim, clipped to the shape
  ctx.save();
  ctx.clip();
  ctx.fillStyle = tone.shadow;
  ctx.beginPath();
  if (side > 0) {
    ctx.moveTo(split + 14, -3000);
    ctx.lineTo(3000, -3000);
    ctx.lineTo(3000, 3000);
    ctx.lineTo(split - 14, 3000);
  } else {
    ctx.moveTo(split - 14, -3000);
    ctx.lineTo(-3000, -3000);
    ctx.lineTo(-3000, 3000);
    ctx.lineTo(split + 14, 3000);
  }
  ctx.closePath();
  ctx.fill();

  // Rim: the shape shifted toward the shadow side leaves a lit edge on the light side
  ctx.translate(side * 3, 3);
  ctx.beginPath();
  build(ctx);
  ctx.strokeStyle = tone.rim;
  ctx.lineWidth = opts.rimWidth ?? 3;
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  build(ctx);
  ctx.strokeStyle = opts.outline ?? '#07080d';
  ctx.lineWidth = opts.lineWidth ?? 3;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Point on a limb: angle measured from straight-down, positive = toward +x (forward). */
export function limbEnd(x: number, y: number, angle: number, len: number): [number, number] {
  return [x + Math.sin(angle) * len, y + Math.cos(angle) * len];
}

/** Tapered limb segment from (x,y) along angle with widths w0 -> w1. */
export function limbPath(
  x: number,
  y: number,
  angle: number,
  len: number,
  w0: number,
  w1: number
): (c: CanvasRenderingContext2D) => void {
  return (c) => {
    const [ex, ey] = limbEnd(x, y, angle, len);
    const nx = Math.cos(angle);
    const ny = -Math.sin(angle);
    c.moveTo(x + nx * w0 * 0.5, y + ny * w0 * 0.5);
    c.lineTo(ex + nx * w1 * 0.5, ey + ny * w1 * 0.5);
    c.arc(ex, ey, w1 * 0.5, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, false);
    c.lineTo(x - nx * w0 * 0.5, y - ny * w0 * 0.5);
    c.arc(x, y, w0 * 0.5, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, false);
    c.closePath();
  };
}

export function shade(hex: string, amt: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * (1 + amt))));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * (1 + amt))));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * (1 + amt))));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/** Build a tone from a base color: shadow ~38% darker & cooler, rim from scene. */
export function tone(base: string, rim: string, dark = -0.4): CelTone {
  return { base, shadow: shade(base, dark), rim };
}

/** Jagged deterministic lightning polyline. */
export function boltPath(
  c: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segs: number,
  jitter: number,
  rng: () => number
): void {
  c.moveTo(x0, y0);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const px = x0 + (x1 - x0) * t + (rng() - 0.5) * jitter;
    const py = y0 + (y1 - y0) * t + (rng() - 0.5) * jitter * 0.4;
    c.lineTo(px, py);
  }
  c.lineTo(x1, y1);
}

/**
 * Ethan Cinematic Style: lineless soft linear-gradient shape with optional crisp 1.5px rim highlight.
 */
export function flatGrad(
  ctx: CanvasRenderingContext2D,
  build: (c: CanvasRenderingContext2D) => void,
  cStart: string,
  cEnd: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  opts: {
    rim?: string;
    rimWidth?: number;
    rimShiftX?: number;
    rimShiftY?: number;
    outline?: string;
    outlineWidth?: number;
  } = {}
): void {
  ctx.save();
  ctx.beginPath();
  build(ctx);
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, cStart);
  g.addColorStop(1, cEnd);
  ctx.fillStyle = g;
  ctx.fill();

  if (opts.rim) {
    ctx.save();
    ctx.clip();
    ctx.translate(opts.rimShiftX ?? -2, opts.rimShiftY ?? 1.5);
    ctx.beginPath();
    build(ctx);
    ctx.strokeStyle = opts.rim;
    ctx.lineWidth = opts.rimWidth ?? 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  if (opts.outline) {
    ctx.beginPath();
    build(ctx);
    ctx.strokeStyle = opts.outline;
    ctx.lineWidth = opts.outlineWidth ?? 1.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Ethan T3 Villain / Crowd Silhouette: deep black fill + crisp 1.5px glowing rim stroke.
 */
export function rimSilhouette(
  ctx: CanvasRenderingContext2D,
  build: (c: CanvasRenderingContext2D) => void,
  rimColor: string,
  rimWidth = 1.6,
  fillColor = '#07080d'
): void {
  ctx.save();
  ctx.beginPath();
  build(ctx);
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = rimWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/**
 * Ethan Flat Concentric Stage Halo: 3 crisp geometric translucent discs (no muddy blur).
 */
export function concentricHalo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rgb: string,
  alphas: [number, number, number] = [0.09, 0.16, 0.28]
): void {
  ctx.save();
  const scales = [1.0, 0.62, 0.34];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = `rgba(${rgb}, ${alphas[i]})`;
    ctx.beginPath();
    ctx.arc(x, y, radius * scales[i], 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}


// ============================================================================
// Painted-Lore Cinema Shading Primitives (Soft-Shaded Portrait + Micro-Grain)
// ============================================================================

export interface SoftPaintedOpts {
  /** Base fill gradient stops (top -> bottom or custom linear coordinates). Never use flat #fff. */
  baseTop: string;
  baseMid?: string;
  baseBottom: string;
  /** Gradient bounding box in local coordinates (default vertical -120..120) */
  gradBounds?: [number, number, number, number];
  /** Shadow plane side: 1 = shadow on +x (light from left), -1 = shadow on -x (light from right) */
  side?: 1 | -1;
  /** Local x split position where soft shadow begins */
  split?: number;
  /** Soft shadow plane color & opacity */
  shadowColor?: string;
  shadowAlpha?: number;
  /** Gaussian blur radius (px) for soft anatomical shading (default 10) */
  shadowBlur?: number;
  /** Warm subsurface-scattering terminator ribbon along the light-shadow boundary */
  sssColor?: string;
  sssWidth?: number;
  /** Soft blurred highlight on lit side */
  highlightColor?: string;
  highlightAlpha?: number;
  highlightOffsetX?: number;
  highlightOffsetY?: number;
  highlightRadius?: number;
  /** Crisp directional rim light stroke inside the lit silhouette */
  rim?: string;
  rimWidth?: number;
  /** Outer ink contour (defaults to warm espresso #140e0c) */
  outline?: string | null;
  lineWidth?: number;
  outlineAlpha?: number;
}

/**
 * 4-Layer Soft-Painted Vector Primitive:
 * 1) Multi-stop directional base gradient (no flat clip-art fills)
 * 2) Clipped soft-blurred shadow plane + optional warm SSS terminator band
 * 3) Optional blurred key highlight + crisp lit rim edge
 * 4) 4-tier warm espresso ink contour
 */
export function softPaintedCell(
  ctx: CanvasRenderingContext2D,
  build: (c: CanvasRenderingContext2D) => void,
  opts: SoftPaintedOpts
): void {
  const side = opts.side ?? 1;
  const split = opts.split ?? 0;
  const [gx0, gy0, gx1, gy1] = opts.gradBounds ?? [0, -120, 0, 120];
  const shadowBlur = opts.shadowBlur ?? 10;

  ctx.save();

  // Layer 1: Directional base gradient
  ctx.beginPath();
  build(ctx);
  const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
  g.addColorStop(0, opts.baseTop);
  if (opts.baseMid) {
    g.addColorStop(0.55, opts.baseMid);
  }
  g.addColorStop(1, opts.baseBottom);
  ctx.fillStyle = g;
  ctx.fill();

  // Layer 2: Clipped soft shadow + warm SSS terminator + highlight + rim
  ctx.save();
  ctx.clip();

  // Warm SSS terminator strip along the light/shadow split (adds lifelike painted glow to skin/cloth)
  if (opts.sssColor) {
    const sssW = opts.sssWidth ?? 22;
    ctx.save();
    ctx.filter = `blur(${Math.max(4, shadowBlur * 0.7)}px)`;
    ctx.fillStyle = opts.sssColor;
    ctx.beginPath();
    ctx.moveTo(split - sssW * 0.5, -2400);
    ctx.lineTo(split + sssW * 0.5, -2400);
    ctx.lineTo(split + sssW * 0.5 - side * 14, 2400);
    ctx.lineTo(split - sssW * 0.5 - side * 14, 2400);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Soft blurred shadow plane
  if (opts.shadowColor && (opts.shadowAlpha ?? 0.42) > 0) {
    ctx.save();
    if (shadowBlur > 0) {
      ctx.filter = `blur(${shadowBlur}px)`;
    }
    ctx.globalAlpha = opts.shadowAlpha ?? 0.42;
    ctx.fillStyle = opts.shadowColor;
    ctx.beginPath();
    if (side > 0) {
      ctx.moveTo(split + 10, -2400);
      ctx.lineTo(2400, -2400);
      ctx.lineTo(2400, 2400);
      ctx.lineTo(split - 12, 2400);
    } else {
      ctx.moveTo(split - 10, -2400);
      ctx.lineTo(-2400, -2400);
      ctx.lineTo(-2400, 2400);
      ctx.lineTo(split + 12, 2400);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Soft lit-side highlight bloom
  if (opts.highlightColor) {
    const hx = opts.highlightOffsetX ?? -side * 24;
    const hy = opts.highlightOffsetY ?? -22;
    const hr = opts.highlightRadius ?? 48;
    ctx.save();
    ctx.globalAlpha = opts.highlightAlpha ?? 0.34;
    const hg = ctx.createRadialGradient(hx, hy, 2, hx, hy, hr);
    hg.addColorStop(0, opts.highlightColor);
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Directional lit rim highlight clipped inside contour
  if (opts.rim) {
    ctx.save();
    ctx.translate(side * 2.6, 2.2);
    ctx.beginPath();
    build(ctx);
    ctx.strokeStyle = opts.rim;
    ctx.lineWidth = opts.rimWidth ?? 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Layer 3: Warm espresso ink contour
  if (opts.outline !== null) {
    ctx.save();
    if (opts.outlineAlpha !== undefined) {
      ctx.globalAlpha = opts.outlineAlpha;
    }
    ctx.beginPath();
    build(ctx);
    ctx.strokeStyle = opts.outline ?? INK_ESPRESSO;
    ctx.lineWidth = opts.lineWidth ?? 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export interface HoodShadowOpts {
  /** Top y of the face in local coordinates (default -90) */
  topY?: number;
  /** Bottom y of the face in local coordinates (default 95) */
  bottomY?: number;
  /** Fraction of face height covered by deep hood shadow (0.25..0.75, default 0.52) */
  coverage?: number;
  /** Peak darkness alpha at upper forehead (default 0.88) */
  darkness?: number;
  /** Curved central V-dip matching Assassin hood beak (px, default 18) */
  beakDip?: number;
  /** Tint RGB string (default '15, 9, 6' warm espresso) */
  rgb?: string;
}

/**
 * Signature Painted-Lore Assassin Hood Cast-Shadow Occlusion:
 * Clips to the face silhouette and casts a dramatic curved umber shadow over forehead & eyes,
 * allowing pinpoint eye catchlights to pierce through the darkness.
 */
export function drawHoodShadow(
  ctx: CanvasRenderingContext2D,
  buildFaceClip: (c: CanvasRenderingContext2D) => void,
  opts: HoodShadowOpts = {}
): void {
  const topY = opts.topY ?? -90;
  const bottomY = opts.bottomY ?? 95;
  const h = bottomY - topY;
  const cov = opts.coverage ?? 0.52;
  const darkness = opts.darkness ?? 0.88;
  const beakDip = opts.beakDip ?? 18;
  const rgb = opts.rgb ?? '15, 9, 6';
  const shadowEndY = topY + h * cov;

  ctx.save();
  ctx.beginPath();
  buildFaceClip(ctx);
  ctx.clip();

  // Curved hood beak shadow silhouette with soft blur edge
  ctx.save();
  ctx.filter = 'blur(9px)';
  const g = ctx.createLinearGradient(0, topY - 12, 0, shadowEndY + beakDip + 16);
  g.addColorStop(0, `rgba(${rgb}, ${darkness})`);
  g.addColorStop(0.62, `rgba(${rgb}, ${darkness * 0.78})`);
  g.addColorStop(0.88, `rgba(${rgb}, ${darkness * 0.25})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-260, topY - 40);
  ctx.lineTo(260, topY - 40);
  ctx.lineTo(260, shadowEndY - 8);
  ctx.quadraticCurveTo(60, shadowEndY - 4, 0, shadowEndY + beakDip);
  ctx.quadraticCurveTo(-60, shadowEndY - 4, -260, shadowEndY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export interface CandleLightOpts {
  coreColor?: string;
  midColor?: string;
  washColor?: string;
  intensity?: number;
  frame?: number;
  seed?: number;
}

/**
 * 3-Layer Concentric Screen-Blend Candle / Torch / Artifact Light Pool
 * with deterministic subtle flame flicker.
 */
export function drawCandleLightPool(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: CandleLightOpts = {}
): void {
  const f = opts.frame ?? 0;
  const s = opts.seed ?? 17;
  const flicker = 1 + Math.sin(f * 0.29 + s) * 0.045 + Math.cos(f * 0.67 + s * 2.1) * 0.025;
  const r = radius * flicker;
  const intensity = opts.intensity ?? 1;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Wide atmospheric wall/cheek color wash
  const wash = ctx.createRadialGradient(x, y, r * 0.04, x, y, r);
  wash.addColorStop(0, opts.coreColor ?? `rgba(255, 249, 214, ${0.88 * intensity})`);
  wash.addColorStop(0.22, opts.midColor ?? `rgba(255, 175, 70, ${0.46 * intensity})`);
  wash.addColorStop(0.58, opts.washColor ?? `rgba(220, 120, 42, ${0.20 * intensity})`);
  wash.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export interface ContinuousLimbOpts {
  baseTop: string;
  baseBottom: string;
  shadowColor?: string;
  rim?: string;
  outline?: string;
  lineWidth?: number;
  creaseAtElbow?: boolean;
}

/**
 * Continuous Seamless 2-Bone Bezier Limb / Sleeve:
 * Eliminates harsh cutout puppet elbow seams by stroking a unified tapered organic silhouette
 * from shoulder (x0,y0) through elbow (cx,cy) to wrist/ankle (x1,y1).
 */
export function drawContinuousLimb(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  w0: number,
  wMid: number,
  w1: number,
  opts: ContinuousLimbOpts
): void {
  const steps = 10;
  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
    const ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const halfW =
      t < 0.5
        ? (w0 + (wMid - w0) * (t * 2)) * 0.5
        : (wMid + (w1 - wMid) * ((t - 0.5) * 2)) * 0.5;
    leftPts.push([px + nx * halfW, py + ny * halfW]);
    rightPts.push([px - nx * halfW, py - ny * halfW]);
  }

  const build = (c: CanvasRenderingContext2D) => {
    c.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i < leftPts.length; i++) {
      c.lineTo(leftPts[i][0], leftPts[i][1]);
    }
    const endAng = Math.atan2(y1 - cy, x1 - cx);
    c.arc(x1, y1, w1 * 0.5, endAng + Math.PI * 0.5, endAng - Math.PI * 0.5, true);
    for (let i = rightPts.length - 1; i >= 0; i--) {
      c.lineTo(rightPts[i][0], rightPts[i][1]);
    }
    const startAng = Math.atan2(cy - y0, cx - x0);
    c.arc(x0, y0, w0 * 0.5, startAng - Math.PI * 0.5, startAng + Math.PI * 0.5, true);
    c.closePath();
  };

  softPaintedCell(ctx, build, {
    baseTop: opts.baseTop,
    baseBottom: opts.baseBottom,
    gradBounds: [x0, y0, x1, y1],
    side: 1,
    split: (x0 + cx + x1) / 3,
    shadowColor: opts.shadowColor ?? '#120c0a',
    shadowAlpha: 0.34,
    shadowBlur: 6,
    rim: opts.rim,
    rimWidth: 2,
    outline: opts.outline ?? INK_ESPRESSO,
    lineWidth: opts.lineWidth ?? 2.8,
  });

  if (opts.creaseAtElbow) {
    ctx.save();
    ctx.strokeStyle = 'rgba(20, 14, 12, 0.38)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    const mx = 0.25 * x0 + 0.5 * cx + 0.25 * x1;
    const my = 0.25 * y0 + 0.5 * cy + 0.25 * y1;
    ctx.beginPath();
    ctx.moveTo(mx - wMid * 0.22, my - 2);
    ctx.quadraticCurveTo(mx, my + 3, mx + wMid * 0.22, my - 1);
    ctx.stroke();
    ctx.restore();
  }
}

export interface BrickWallOpts {
  brickW?: number;
  brickH?: number;
  palette?: string[];
  mortarColor?: string;
  mortarWidth?: number;
  seed?: number;
}

/**
 * Deterministic Per-Brick Value-Jittered Stone/Brick Wall (distilled from Masyaf/Prison scenes).
 */
export function drawBrickWallVaried(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: BrickWallOpts = {}
): void {
  const bw = opts.brickW ?? 88;
  const bh = opts.brickH ?? 40;
  const palette = opts.palette ?? ['#333b4a', '#3b4455', '#424c5f', '#2f3644', '#485366'];
  const mortar = opts.mortarColor ?? '#141820';
  const mw = opts.mortarWidth ?? 2.4;
  const rng = mulberry32(opts.seed ?? 9103);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);

  const rows = Math.ceil(h / bh) + 1;
  const cols = Math.ceil(w / bw) + 2;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : -bw * 0.5;
    const by = y + r * bh;
    for (let c = 0; c < cols; c++) {
      const bx = x + offset + c * bw;
      const col = palette[Math.floor(rng() * palette.length)];
      ctx.fillStyle = col;
      ctx.fillRect(bx + mw * 0.5, by + mw * 0.5, bw - mw, bh - mw);

      // Subtle top bevel & bottom shadow per brick for tactile relief
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.fillRect(bx + mw * 0.5, by + mw * 0.5, bw - mw, 3);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(bx + mw * 0.5, by + bh - mw * 0.5 - 3, bw - mw, 3);
    }
  }
  ctx.restore();
}

let cachedGrainCanvas: HTMLCanvasElement | null = null;
let cachedGrainSeed = -1;

/**
 * Cached deterministic subtle film / parchment micro-grain overlay.
 * Adds organic tactile warmth to clean vector surfaces at near-zero per-frame cost.
 */
export function drawMicroGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha = 0.035,
  seed = 7717
): void {
  if (alpha <= 0 || typeof document === 'undefined') return;
  const tileSize = 128;

  if (!cachedGrainCanvas || cachedGrainSeed !== seed) {
    const tile = document.createElement('canvas');
    tile.width = tileSize;
    tile.height = tileSize;
    const tctx = tile.getContext('2d');
    if (!tctx) return;
    const img = tctx.createImageData(tileSize, tileSize);
    const rng = mulberry32(seed);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rng() * 255);
      img.data[i] = v;
      img.data[i + 1] = Math.max(0, v - 6); // slight warm bias
      img.data[i + 2] = Math.max(0, v - 14);
      img.data[i + 3] = 255;
    }
    tctx.putImageData(img, 0, 0);
    cachedGrainCanvas = tile;
    cachedGrainSeed = seed;
  }

  const pattern = ctx.createPattern(cachedGrainCanvas, 'repeat');
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
