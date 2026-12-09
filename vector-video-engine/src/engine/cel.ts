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
