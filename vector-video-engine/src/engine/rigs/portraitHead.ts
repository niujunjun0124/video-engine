import type { RigContext } from './index';
import {
  INK_ESPRESSO,
  INK_FABRIC_SEAM,
  INK_WARM_BROWN,
  drawContinuousLimb,
  drawHoodShadow,
  shade,
  softPaintedCell,
} from '../cel';
import { clamp, mulberry32 } from '../math';

export type JawShape = 'sharpV' | 'angular' | 'heavySquare' | 'softOval' | 'chibi';
export type ExpressionType = 'stoic' | 'angry' | 'sorrow' | 'warm' | 'shock' | 'smirk';
export type BeardStyle = 'none' | 'stubble' | 'shortBeard' | 'fullBeard' | 'elderBeard';
export type HairStyle = 'shortSwept' | 'longFlow' | 'elderSwept' | 'baldCap' | 'none';
export type ScarType = 'lipNotch' | 'foreheadSlash' | 'cheekScar';

export interface HoodSpec {
  color: string;
  shadowColor?: string;
  trimColor?: string;
  /** Fraction of face height covered by dramatic hood cast shadow (0.3..0.68, default 0.52) */
  shadowCoverage?: number;
  /** Pointed central Assassin beak depth (px, default 22) */
  beakDepth?: number;
}

export interface PortraitHeadOptions {
  /** Head scale multiplier (1.0 = ~160px tall hero portrait head) */
  scale?: number;
  /** Skull & jaw silhouette archetype */
  jawShape?: JawShape;
  /** 2.5D head turn yaw: -1 (left 3/4) .. 0 (frontal) .. +1 (right 3/4). Default 0.24 (heroic 3/4) */
  yaw?: number;
  /** Subtle head pitch: -0.4 (up) .. +0.4 (down) */
  pitch?: number;
  /** Age progression factor 0 (youth) -> 1 (elderly): auto-adds creases, folds, under-eye shadows & graying */
  ageFactor?: number;
  /** Emotional expression preset */
  expression?: ExpressionType;
  /** Base skin tone hex (default warm Mediterranean olive-peach '#d9a582') */
  skinBase?: string;
  /** Iris color hex (default deep warm umber '#3d2415') */
  irisColor?: string;
  /** Hair color hex (default espresso brown '#231b16') */
  hairColor?: string;
  hairStyle?: HairStyle;
  beardStyle?: BeardStyle;
  /** Canon facial scars */
  scars?: ScarType[];
  /** Optional dramatic hooded cloak with cast brow shadow */
  hood?: HoodSpec;
  /** Optional flat Renaissance beret/cap */
  capColor?: string;
  /** Speaking mouth openness 0..1 */
  mouthOpen?: number;
  /** Override eye openness 0..1 (otherwise driven by natural auto-blink) */
  eyeOpenness?: number;
  /** Gaze offset (-1..+1) */
  gazeX?: number;
  gazeY?: number;
  /** Light shadow side: 1 = shadow on +x (lit from left), -1 = shadow on -x (lit from right) */
  lightSide?: 1 | -1;
  /** Optional dynamic warm rim/bounce light (e.g. Apple of Eden or candle glow) */
  warmBounceColor?: string;
  warmBounceIntensity?: number;
  /** Frame counter for living micro-performance (auto-blink, micro gaze, breathing) */
  frame?: number;
  /** Deterministic seed for blink phase and beard/hair strand placement */
  seed?: number;
  /** Draw neck trapezoid with chin cast shadow (default true) */
  drawNeck?: boolean;
}

/** Build polygonal skull/jaw silhouette path tailored to character age and archetype. */
function buildSkullPath(
  c: CanvasRenderingContext2D,
  jawShape: JawShape,
  yaw: number
): void {
  const shift = yaw * 10;
  if (jawShape === 'chibi') {
    c.ellipse(shift * 0.4, -4, 72, 66, 0, 0, Math.PI * 2);
    return;
  }
  if (jawShape === 'heavySquare') {
    // Wide jowly statesman/villain jaw (e.g. Uberto / Borgia)
    c.moveTo(-58 + shift * 0.2, -74);
    c.quadraticCurveTo(0 + shift * 0.3, -96, 58 + shift * 0.2, -74);
    c.lineTo(66 + shift * 0.25, 16);
    c.quadraticCurveTo(64 + shift * 0.3, 66, 30 + shift * 0.5, 84);
    c.lineTo(-30 + shift * 0.5, 84);
    c.quadraticCurveTo(-64 + shift * 0.3, 66, -66 + shift * 0.25, 16);
    c.closePath();
    return;
  }
  if (jawShape === 'softOval') {
    c.moveTo(-54 + shift * 0.2, -68);
    c.quadraticCurveTo(0 + shift * 0.3, -92, 54 + shift * 0.2, -68);
    c.quadraticCurveTo(62 + shift * 0.25, 18, 36 + shift * 0.45, 62);
    c.quadraticCurveTo(shift * 0.65, 88, -36 + shift * 0.45, 62);
    c.quadraticCurveTo(-62 + shift * 0.25, 18, -54 + shift * 0.2, -68);
    c.closePath();
    return;
  }
  if (jawShape === 'angular') {
    // Masculine cheekbone + chiseled chin shelf (smooth organic transition)
    c.moveTo(-56 + shift * 0.2, -70);
    c.quadraticCurveTo(0 + shift * 0.3, -95, 56 + shift * 0.2, -70);
    c.quadraticCurveTo(63 + shift * 0.25, -8, 53 + shift * 0.35, 36);
    c.quadraticCurveTo(44 + shift * 0.45, 68, 20 + shift * 0.55, 84);
    c.lineTo(-20 + shift * 0.55, 84);
    c.quadraticCurveTo(-44 + shift * 0.45, 68, -53 + shift * 0.35, 36);
    c.quadraticCurveTo(-63 + shift * 0.25, -8, -56 + shift * 0.2, -70);
    c.closePath();
    return;
  }
  // 'sharpV': Tapered youthful heroic jaw
  c.moveTo(-55 + shift * 0.2, -70);
  c.quadraticCurveTo(0 + shift * 0.3, -94, 55 + shift * 0.2, -70);
  c.lineTo(58 + shift * 0.25, 6);
  c.quadraticCurveTo(46 + shift * 0.4, 54, 14 + shift * 0.6, 84);
  c.lineTo(-14 + shift * 0.6, 84);
  c.quadraticCurveTo(-46 + shift * 0.4, 54, -58 + shift * 0.25, 6);
  c.closePath();
}

/** Deterministic natural blink factor (1 = open, 0.08 = closed for ~4 frames every 3.5-5s). */
function computeBlinkOpenness(frame: number, seed: number): number {
  const period = 108 + (seed % 47);
  const phase = (frame + seed * 13) % period;
  if (phase === 0 || phase === 3) return 0.42;
  if (phase === 1 || phase === 2) return 0.08;
  return 1;
}

/** Draw one soulful realistic almond eye with warm cream sclera, lid shadow, catchlight, and organic brow. */
function drawAlmondEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sideDir: -1 | 1,
  scaleX: number,
  openness: number,
  irisColor: string,
  hairColor: string,
  expression: ExpressionType,
  ageFactor: number,
  gazeX: number,
  gazeY: number,
  isChibi: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, 1);

  if (isChibi) {
    const r = 11;
    const h = Math.max(1.8, r * openness);
    ctx.fillStyle = INK_ESPRESSO;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.85, h, 0, 0, Math.PI * 2);
    ctx.fill();
    if (openness > 0.35) {
      ctx.fillStyle = '#faf6ee';
      ctx.beginPath();
      ctx.arc(-3 + gazeX * 1.5, -3 + gazeY * 1.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const eyeW = 16.5;
  const baseH = expression === 'shock' ? 8.6 : expression === 'angry' ? 5.8 : 6.8;
  const eyeH = Math.max(1.2, baseH * openness);

  // 1. Soft orbital socket shadow
  ctx.save();
  ctx.filter = 'blur(4px)';
  ctx.fillStyle = `rgba(92, 50, 32, ${0.28 + ageFactor * 0.16})`;
  ctx.beginPath();
  ctx.ellipse(0, 1, eyeW + 5, eyeH + 6, sideDir * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Almond eye aperture clipped sclera + iris + pupil + pinpoint catchlight
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-eyeW, 1);
  ctx.quadraticCurveTo(0, -eyeH * 1.45, eyeW, 0.5);
  ctx.quadraticCurveTo(0, eyeH * 1.25, -eyeW, 1);
  ctx.closePath();
  ctx.clip();

  // Warm muted cream sclera (never harsh pure #ffffff)
  ctx.fillStyle = '#d8cfc8';
  ctx.fillRect(-eyeW - 2, -eyeH * 2, eyeW * 2 + 4, eyeH * 4);

  // Iris & pupil
  const ix = gazeX * 3.2;
  const iy = gazeY * 1.8;
  const irisR = expression === 'shock' ? 4.8 : 5.7;
  const ig = ctx.createRadialGradient(ix, iy + 1.5, 1, ix, iy, irisR);
  ig.addColorStop(0, shade(irisColor, 0.25));
  ig.addColorStop(0.7, irisColor);
  ig.addColorStop(1, '#180f0a');
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0d0907';
  ctx.beginPath();
  ctx.arc(ix, iy, irisR * 0.48, 0, Math.PI * 2);
  ctx.fill();

  // Upper-lid cast shadow across top of sclera & iris
  const lidGrad = ctx.createLinearGradient(0, -eyeH * 1.3, 0, 1.5);
  lidGrad.addColorStop(0, 'rgba(20, 12, 8, 0.58)');
  lidGrad.addColorStop(1, 'rgba(20, 12, 8, 0)');
  ctx.fillStyle = lidGrad;
  ctx.fillRect(-eyeW - 2, -eyeH * 1.6, eyeW * 2 + 4, eyeH * 1.8);

  // Pinpoint catchlight (the #1 soul trigger — pierces even deep hood shadow!)
  if (openness > 0.3) {
    ctx.fillStyle = '#f8f2e8';
    ctx.beginPath();
    ctx.arc(ix - 2.1, iy - 1.8, 1.75, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Thick espresso upper lash line (heavier mid-to-outer)
  ctx.strokeStyle = INK_ESPRESSO;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-eyeW - 0.5, 1.2);
  ctx.quadraticCurveTo(0, -eyeH * 1.45, eyeW + 1, 0.4);
  ctx.stroke();

  // Delicate muted lower lid hint
  ctx.strokeStyle = 'rgba(92, 53, 34, 0.42)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-eyeW * 0.72, 2.2);
  ctx.quadraticCurveTo(0, eyeH * 1.2, eyeW * 0.78, 1.8);
  ctx.stroke();

  // 4. Upper eyelid crease arc
  ctx.strokeStyle = 'rgba(92, 53, 34, 0.62)';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-eyeW * 0.82, -eyeH * 0.85 - 2.8);
  ctx.quadraticCurveTo(0, -eyeH * 1.55 - 4.2, eyeW * 0.86, -eyeH * 0.75 - 2.4);
  ctx.stroke();

  // Under-eye age bag line when ageFactor > 0.25
  if (ageFactor > 0.25) {
    ctx.strokeStyle = `rgba(110, 66, 46, ${clamp((ageFactor - 0.2) * 0.55)})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-eyeW * 0.68, eyeH + 4.8);
    ctx.quadraticCurveTo(0, eyeH + 8.5, eyeW * 0.72, eyeH + 4.2);
    ctx.stroke();
  }

  // 5. Sculpted filled polygon eyebrow (never a single thin stroke)
  const innerDrop =
    expression === 'angry'
      ? 5.5
      : expression === 'stoic'
        ? 2.2
        : expression === 'sorrow'
          ? -3.5
          : expression === 'shock'
            ? -5.5
            : 0;
  const outerDrop = expression === 'sorrow' ? 3.5 : expression === 'warm' ? -1.5 : 0;
  const browY = -eyeH - 10.5;
  const innerX = -sideDir * (eyeW + 1.5);
  const outerX = sideDir * (eyeW + 4.5);

  ctx.fillStyle = ageFactor > 0.78 ? '#b8b6b2' : hairColor;
  ctx.beginPath();
  ctx.moveTo(innerX, browY + innerDrop - 3.2);
  ctx.quadraticCurveTo(0, browY - 5.2 + (innerDrop + outerDrop) * 0.25, outerX, browY + outerDrop + 0.5);
  ctx.quadraticCurveTo(0, browY - 0.4 + (innerDrop + outerDrop) * 0.25, innerX, browY + innerDrop + 2.8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Parameterized Painted-Lore Portrait Head Engine:
 * Combines 70%-detail portrait anatomy, 2.5D yaw foreshortening, soft-blurred shading + SSS,
 * age progression, facial hair, scars, dramatic Assassin hood cast shadows, and living micro-acting.
 */
export function drawPortraitHead(
  ctx: CanvasRenderingContext2D,
  opts: PortraitHeadOptions = {}
): void {
  const scale = opts.scale ?? 1;
  const jawShape = opts.jawShape ?? 'angular';
  const isChibi = jawShape === 'chibi';
  const yaw = clamp(opts.yaw ?? 0.24, -1, 1);
  const pitch = clamp(opts.pitch ?? 0, -0.5, 0.5);
  const age = clamp(opts.ageFactor ?? 0.15, 0, 1);
  const expression = opts.expression ?? 'stoic';
  const skinBase = opts.skinBase ?? '#d9a582';
  const irisColor = opts.irisColor ?? '#3d2415';
  const hairColor = opts.hairColor ?? '#231b16';
  const hairStyle = opts.hairStyle ?? 'shortSwept';
  const beardStyle = opts.beardStyle ?? 'none';
  const lightSide = opts.lightSide ?? 1;
  const frame = opts.frame ?? 0;
  const seed = opts.seed ?? 1476;
  const mouthOpen = clamp(opts.mouthOpen ?? 0, 0, 1);

  // Subtle living micro-performance
  const breathY = Math.sin(frame * 0.065 + seed) * 1.4;
  const microTilt = Math.sin(frame * 0.032 + seed * 0.7) * 0.012;
  const autoBlink = computeBlinkOpenness(frame, seed);
  const eyeOpenness = opts.eyeOpenness !== undefined ? opts.eyeOpenness : autoBlink;
  const gazeX = opts.gazeX ?? Math.sin(frame * 0.025 + seed) * 0.28 + yaw * 0.25;
  const gazeY = opts.gazeY ?? pitch * 0.25;

  const faceCenterX = yaw * 24;
  const pitchY = pitch * 18;
  const skinLit = shade(skinBase, 0.08);
  const skinMid = skinBase;
  const skinDark = shade(skinBase, -0.14);

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(0, breathY);
  ctx.rotate(microTilt);

  // 0. Back hair / hood inner dark recess behind head
  if (opts.hood) {
    const beak = opts.hood.beakDepth ?? 22;
    ctx.save();
    ctx.fillStyle = '#140d0a';
    ctx.beginPath();
    ctx.moveTo(-88, 108);
    ctx.quadraticCurveTo(-92, -16, -70, -88);
    ctx.quadraticCurveTo(0, -138 - beak * 0.3, 70, -88);
    ctx.quadraticCurveTo(92, -16, 88, 108);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (hairStyle === 'longFlow' || hairStyle === 'elderSwept') {
    const backCol = age > 0.8 ? '#d0d0ce' : hairColor;
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-66, -42);
        c.quadraticCurveTo(-82, 32, -62, 108);
        c.lineTo(62, 108);
        c.quadraticCurveTo(82, 32, 66, -42);
        c.closePath();
      },
      {
        baseTop: shade(backCol, 0.08),
        baseBottom: shade(backCol, -0.25),
        side: lightSide,
        split: faceCenterX,
        shadowColor: '#0e0a09',
        shadowAlpha: 0.42,
        outline: INK_ESPRESSO,
        lineWidth: 3.0,
      }
    );
  }

  // 1. Neck trapezoid with soft chin cast-shadow gradient
  if (opts.drawNeck !== false && !isChibi) {
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-27, 66);
        c.lineTo(27, 66);
        c.lineTo(35, 118);
        c.lineTo(-35, 118);
        c.closePath();
      },
      {
        baseTop: shade(skinBase, -0.28),
        baseMid: shade(skinBase, -0.14),
        baseBottom: skinBase,
        gradBounds: [0, 68, 0, 118],
        side: lightSide,
        split: 4,
        shadowColor: '#2b170e',
        shadowAlpha: 0.45,
        shadowBlur: 7,
        outline: INK_ESPRESSO,
        lineWidth: 2.6,
      }
    );
  }

  // 2. Ears (foreshortened by 2.5D yaw)
  if (!opts.hood) {
    for (const earSide of [-1, 1] as const) {
      const earVis = 1 - Math.max(0, earSide * yaw) * 0.72;
      if (earVis < 0.25) continue;
      const ex = earSide * (isChibi ? 68 : 60) + yaw * 6;
      const ey = (isChibi ? 4 : 6) + pitchY * 0.4;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(earVis, 1);
      softPaintedCell(
        ctx,
        (c) => {
          c.ellipse(0, 0, 10, 18, earSide * 0.12, 0, Math.PI * 2);
        },
        {
          baseTop: skinMid,
          baseBottom: shade(skinBase, -0.18),
          side: lightSide,
          shadowColor: '#5c311d',
          shadowAlpha: 0.38,
          shadowBlur: 4,
          outline: INK_ESPRESSO,
          lineWidth: 2.3,
        }
      );
      ctx.strokeStyle = 'rgba(110, 66, 46, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-earSide * 1.5, 1, 5.5, -1.1, 1.3);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 3. Main Face Silhouette — Soft-Painted Skin + SSS Terminator + Warm Rim Bounce
  const faceBuild = (c: CanvasRenderingContext2D) => buildSkullPath(c, jawShape, yaw);
  softPaintedCell(ctx, faceBuild, {
    baseTop: skinLit,
    baseMid: skinMid,
    baseBottom: skinDark,
    gradBounds: [0, -88, 0, 88],
    side: lightSide,
    split: faceCenterX + lightSide * 12,
    shadowColor: '#6b3a24',
    shadowAlpha: 0.34,
    shadowBlur: 12,
    sssColor: 'rgba(196, 76, 46, 0.26)',
    sssWidth: 20,
    highlightColor: shade(skinBase, 0.24),
    highlightAlpha: 0.28,
    highlightOffsetX: faceCenterX - lightSide * 18,
    highlightOffsetY: -20 + pitchY,
    highlightRadius: 56,
    rim: opts.warmBounceColor
      ? opts.warmBounceColor
      : `rgba(255, 224, 186, ${0.32 + (opts.warmBounceIntensity ?? 0) * 0.45})`,
    rimWidth: 2.4 + (opts.warmBounceIntensity ?? 0) * 1.6,
    outline: INK_ESPRESSO,
    lineWidth: 3.1,
  });

  // 4. Clipped Internal Facial Planes, Beard, Scars, Age Lines & Warm Bounce Wash
  ctx.save();
  ctx.beginPath();
  faceBuild(ctx);
  ctx.clip();

  // Subtle cheekbone hollows (stronger with age)
  if (!isChibi) {
    ctx.save();
    ctx.filter = 'blur(7px)';
    ctx.fillStyle = `rgba(138, 78, 52, ${0.18 + age * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(faceCenterX - 38, 28 + pitchY, 16, 22, 0.25, 0, Math.PI * 2);
    ctx.ellipse(faceCenterX + 38, 28 + pitchY, 16, 22, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Dynamic warm key/artifact bounce wash across lit cheek & jaw
  if (opts.warmBounceColor && (opts.warmBounceIntensity ?? 0.5) > 0) {
    const bi = opts.warmBounceIntensity ?? 0.5;
    const bx = -lightSide * 58;
    const bg = ctx.createRadialGradient(bx, 10, 6, bx, 10, 125);
    bg.addColorStop(0, opts.warmBounceColor);
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = bi * 0.48;
    ctx.fillStyle = bg;
    ctx.fillRect(-100, -110, 200, 220);
    ctx.restore();
  }

  // Facial hair (stubble / shortBeard / fullBeard / elderBeard)
  if (!isChibi && beardStyle !== 'none') {
    const rng = mulberry32(seed + 409);
    const isElderBeard = beardStyle === 'elderBeard' || (age > 0.82 && beardStyle === 'fullBeard');

    // Organic cheek-to-jaw sculpted beard contour (follows sideburns -> cheek curve -> chin)
    const buildBeardMask = (c: CanvasRenderingContext2D) => {
      c.moveTo(faceCenterX - 66, 2 + pitchY);
      c.quadraticCurveTo(faceCenterX - 48, 32 + pitchY, faceCenterX - 24, 38 + pitchY);
      c.quadraticCurveTo(faceCenterX, 34 + pitchY, faceCenterX + 24, 38 + pitchY);
      c.quadraticCurveTo(faceCenterX + 48, 32 + pitchY, faceCenterX + 66, 2 + pitchY);
      c.lineTo(faceCenterX + 68, 96);
      c.lineTo(faceCenterX - 68, 96);
      c.closePath();
    };

    if (isElderBeard) {
      const bg = ctx.createLinearGradient(0, 26, 0, 96);
      bg.addColorStop(0, '#e0dfdc');
      bg.addColorStop(0.65, '#c6c5c2');
      bg.addColorStop(1, '#9ea0a2');
      ctx.fillStyle = bg;
      ctx.beginPath();
      buildBeardMask(ctx);
      ctx.fill();
    } else {
      const density = beardStyle === 'stubble' ? 0.26 : beardStyle === 'shortBeard' ? 0.56 : 0.84;
      ctx.save();
      ctx.beginPath();
      buildBeardMask(ctx);
      ctx.clip();

      const bg = ctx.createLinearGradient(0, 12 + pitchY, 0, 92);
      bg.addColorStop(0, `rgba(36, 26, 22, ${density * 0.55})`);
      bg.addColorStop(0.4, `rgba(30, 22, 18, ${density})`);
      bg.addColorStop(1, `rgba(22, 16, 14, ${Math.min(0.95, density * 1.12)})`);
      ctx.fillStyle = bg;
      ctx.fillRect(-100, 0, 200, 110);

      // Tight directional beard & silver strands strictly clipped inside beard mask
      const strandCount = beardStyle === 'stubble' ? 75 : beardStyle === 'shortBeard' ? 120 : 180;
      const silverRatio = clamp((age - 0.34) * 0.95, 0, 0.55);
      ctx.lineCap = 'round';
      for (let i = 0; i < strandCount; i++) {
        const sx = faceCenterX + (rng() - 0.5) * 114;
        const sy = 16 + pitchY + rng() * 72;
        if (Math.abs(sx - faceCenterX) < 17 && sy > 36 + pitchY && sy < 52 + pitchY) continue;
        const isSilver = rng() < silverRatio;
        ctx.strokeStyle = isSilver ? 'rgba(176, 180, 186, 0.62)' : 'rgba(20, 15, 13, 0.72)';
        ctx.lineWidth = isSilver ? 0.95 : 1.15;
        const lean = (faceCenterX - sx) * 0.04;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + lean, sy + 4.5 + rng() * 5.5);
        ctx.stroke();
      }
      ctx.restore();

      // Soft cheek-edge beard fade so transition to skin feels painterly
      ctx.save();
      ctx.filter = 'blur(3.5px)';
      ctx.strokeStyle = `rgba(34, 24, 20, ${density * 0.45})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(faceCenterX - 62, 6 + pitchY);
      ctx.quadraticCurveTo(faceCenterX - 46, 33 + pitchY, faceCenterX - 24, 38 + pitchY);
      ctx.moveTo(faceCenterX + 62, 6 + pitchY);
      ctx.quadraticCurveTo(faceCenterX + 46, 33 + pitchY, faceCenterX + 24, 38 + pitchY);
      ctx.stroke();
      ctx.restore();
    }

    // Mustache sculpted arc above mouth
    const mCol = isElderBeard ? '#d8d7d4' : hairColor;
    ctx.fillStyle = mCol;
    ctx.globalAlpha = beardStyle === 'stubble' ? 0.45 : 0.94;
    ctx.beginPath();
    ctx.moveTo(faceCenterX - 25, 42 + pitchY);
    ctx.quadraticCurveTo(faceCenterX, 31 + pitchY, faceCenterX + 25, 42 + pitchY);
    ctx.quadraticCurveTo(faceCenterX, 39 + pitchY, faceCenterX - 25, 42 + pitchY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Age creases: forehead horizontal lines, glabella '11', nasolabial folds
  if (!isChibi && age > 0.22) {
    const lineA = clamp((age - 0.18) * 0.68, 0, 0.62);
    ctx.strokeStyle = INK_WARM_BROWN;
    ctx.lineCap = 'round';

    // 3 subtle horizontal forehead creases
    ctx.lineWidth = 1.05;
    ctx.globalAlpha = lineA * 0.85;
    for (let i = 0; i < 3; i++) {
      const fy = -54 + i * 9 + pitchY;
      const fw = 28 - i * 3;
      ctx.beginPath();
      ctx.moveTo(faceCenterX - fw, fy);
      ctx.quadraticCurveTo(faceCenterX, fy - 2.2, faceCenterX + fw, fy + 0.5);
      ctx.stroke();
    }

    // Glabella '11' frown lines
    ctx.globalAlpha = lineA;
    ctx.beginPath();
    ctx.moveTo(faceCenterX - 4.5, -24 + pitchY);
    ctx.lineTo(faceCenterX - 3.5, -13 + pitchY);
    ctx.moveTo(faceCenterX + 4.5, -24 + pitchY);
    ctx.lineTo(faceCenterX + 3.5, -13 + pitchY);
    ctx.stroke();

    // Sweeping nasolabial folds
    ctx.globalAlpha = lineA * 0.9;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(faceCenterX - 15, 22 + pitchY);
    ctx.quadraticCurveTo(faceCenterX - 26, 38 + pitchY, faceCenterX - 24, 56 + pitchY);
    ctx.moveTo(faceCenterX + 15, 22 + pitchY);
    ctx.quadraticCurveTo(faceCenterX + 26, 38 + pitchY, faceCenterX + 24, 56 + pitchY);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 5. Lineless Sculpted Nose (Zero hard bridge outline! Soft value planes + 3 broken base strokes)
  if (!isChibi) {
    const nx = faceCenterX + yaw * 4;
    const ny = 18 + pitchY;

    // Soft side-plane shadows flanking bridge
    ctx.save();
    ctx.filter = 'blur(4.5px)';
    ctx.fillStyle = 'rgba(126, 70, 44, 0.36)';
    ctx.beginPath();
    ctx.moveTo(nx + lightSide * 3, -12 + pitchY);
    ctx.lineTo(nx + lightSide * 11, ny + 2);
    ctx.lineTo(nx + lightSide * 3, ny + 4);
    ctx.closePath();
    ctx.fill();

    // Soft warm bridge highlight strip
    ctx.fillStyle = `rgba(244, 206, 174, 0.52)`;
    ctx.beginPath();
    ctx.ellipse(nx - lightSide * 1.5, 2 + pitchY, 3.6, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3 minimal broken warm-brown strokes at nose base
    ctx.strokeStyle = INK_WARM_BROWN;
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // Left & right alae wings ( )
    ctx.moveTo(nx - 10, ny - 2);
    ctx.quadraticCurveTo(nx - 12.5, ny + 2, nx - 8.5, ny + 4);
    ctx.moveTo(nx + 10, ny - 2);
    ctx.quadraticCurveTo(nx + 12.5, ny + 2, nx + 8.5, ny + 4);
    // Columella tip underline
    ctx.moveTo(nx - 4.2, ny + 4.8);
    ctx.quadraticCurveTo(nx, ny + 6.4, nx + 4.2, ny + 4.8);
    ctx.stroke();

    // Subtle comma nostrils
    ctx.fillStyle = '#4a2819';
    ctx.beginPath();
    ctx.ellipse(nx - 5.2, ny + 3.2, 2.1, 1.15, 0.25, 0, Math.PI * 2);
    ctx.ellipse(nx + 5.2, ny + 3.2, 2.1, 1.15, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Mouth & Lips (Closed sculpted lips OR speaking cavity + unbroken off-white upper tooth bar)
  const mx = faceCenterX + yaw * 2;
  const my = (isChibi ? 28 : 44) + pitchY;
  if (isChibi) {
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (expression === 'warm' || expression === 'smirk') {
      ctx.moveTo(mx - 10, my - 2);
      ctx.quadraticCurveTo(mx, my + 8, mx + 10, my - 2);
    } else if (expression === 'shock') {
      ctx.fillStyle = '#24110c';
      ctx.ellipse(mx, my + 2, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(mx - 7, my + 1);
      ctx.lineTo(mx + 7, my + 1);
    }
    ctx.stroke();
  } else if (mouthOpen > 0.08) {
    const mw = 17 + mouthOpen * 4;
    const mh = 3.5 + mouthOpen * 10;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mx - mw, my);
    ctx.quadraticCurveTo(mx, my - 3.5, mx + mw, my);
    ctx.quadraticCurveTo(mx, my + mh * 1.4, mx - mw, my);
    ctx.closePath();
    ctx.fillStyle = '#24110c';
    ctx.fill();
    ctx.clip();
    // Single unbroken thin off-white upper tooth bar (never individual tooth dividers)
    ctx.fillStyle = '#e7dfd4';
    ctx.fillRect(mx - mw * 0.72, my - 2.5, mw * 1.44, 4.2);
    ctx.restore();

    ctx.strokeStyle = '#5c2d20';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(mx - mw, my);
    ctx.quadraticCurveTo(mx, my - 3.5, mx + mw, my);
    ctx.stroke();
  } else {
    const cornerDip =
      expression === 'warm' || expression === 'smirk'
        ? -2.8
        : expression === 'sorrow' || expression === 'angry'
          ? 2.8
          : 1.2;
    const smirkSkew = expression === 'smirk' ? -3.5 : 0;

    // Upper lip terracotta-rose fill
    ctx.fillStyle = shade(skinBase, -0.24);
    ctx.beginPath();
    ctx.moveTo(mx - 17, my + cornerDip);
    ctx.quadraticCurveTo(mx - 5, my - 4.5, mx, my - 2.6);
    ctx.quadraticCurveTo(mx + 5, my - 4.5, mx + 17, my + cornerDip + smirkSkew);
    ctx.quadraticCurveTo(mx, my + 1.5, mx - 17, my + cornerDip);
    ctx.closePath();
    ctx.fill();

    // Crisp parting line
    ctx.strokeStyle = '#3d1d14';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx - 17, my + cornerDip);
    ctx.quadraticCurveTo(mx, my + 1.2, mx + 17, my + cornerDip + smirkSkew);
    ctx.stroke();

    // Soft under-lip dimple shadow
    ctx.save();
    ctx.filter = 'blur(3px)';
    ctx.fillStyle = 'rgba(92, 50, 32, 0.36)';
    ctx.beginPath();
    ctx.ellipse(mx, my + 8.5, 10, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Canon Scars (lipNotch / foreheadSlash / cheekScar)
  for (const scar of opts.scars ?? []) {
    ctx.save();
    ctx.lineCap = 'round';
    if (scar === 'lipNotch') {
      ctx.strokeStyle = 'rgba(72, 34, 24, 0.72)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(mx + 7, my - 5);
      ctx.lineTo(mx + 11, my + 5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(242, 214, 190, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(mx + 6.2, my - 4.8);
      ctx.lineTo(mx + 10.2, my + 5.2);
      ctx.stroke();
    } else if (scar === 'foreheadSlash') {
      ctx.strokeStyle = 'rgba(110, 62, 42, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(faceCenterX + 12, -60 + pitchY);
      ctx.lineTo(faceCenterX + 28, -32 + pitchY);
      ctx.stroke();
      ctx.strokeStyle = '#ead0b6';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(faceCenterX + 11.4, -60.4 + pitchY);
      ctx.lineTo(faceCenterX + 27.4, -32.4 + pitchY);
      ctx.stroke();
    } else if (scar === 'cheekScar') {
      ctx.strokeStyle = '#ead0b6';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(faceCenterX - 30, 12 + pitchY);
      ctx.lineTo(faceCenterX - 16, 30 + pitchY);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore(); // end face clip

  // 8. Dramatic Hood Cast Shadow (applied BEFORE eyes so catchlights can glint subtly, then subtle dim)
  if (opts.hood) {
    drawHoodShadow(ctx, faceBuild, {
      topY: -94,
      bottomY: 88,
      coverage: opts.hood.shadowCoverage ?? 0.52,
      beakDip: (opts.hood.beakDepth ?? 22) * 0.82,
      darkness: 0.86,
    });
  }

  // 9. Eyes (with 2.5D yaw foreshortening)
  const eyeY = (isChibi ? 2 : -10) + pitchY;
  const eyeSpread = isChibi ? 24 : 25.5;
  const leftScaleX = 1 - Math.max(0, -yaw) * 0.28;
  const rightScaleX = 1 - Math.max(0, yaw) * 0.28;
  const leftEyeX = faceCenterX - eyeSpread * leftScaleX;
  const rightEyeX = faceCenterX + eyeSpread * rightScaleX;

  drawAlmondEye(
    ctx,
    leftEyeX,
    eyeY,
    -1,
    leftScaleX,
    eyeOpenness,
    irisColor,
    hairColor,
    expression,
    age,
    gazeX,
    gazeY,
    isChibi
  );
  drawAlmondEye(
    ctx,
    rightEyeX,
    eyeY,
    1,
    rightScaleX,
    eyeOpenness,
    irisColor,
    hairColor,
    expression,
    age,
    gazeX,
    gazeY,
    isChibi
  );

  // Subtle seamless hood shadow veil over upper face & eye sclera (starts above forehead, zero seam)
  if (opts.hood) {
    ctx.save();
    ctx.beginPath();
    faceBuild(ctx);
    ctx.clip();
    const veil = ctx.createLinearGradient(0, -100, 0, 16);
    veil.addColorStop(0, 'rgba(14, 8, 6, 0.48)');
    veil.addColorStop(0.65, 'rgba(14, 8, 6, 0.24)');
    veil.addColorStop(1, 'rgba(14, 8, 6, 0)');
    ctx.fillStyle = veil;
    ctx.fillRect(-100, -105, 200, 128);
    ctx.restore();
  }

  // 10. Front Hair OR Hood Frame OR Renaissance Cap
  if (opts.hood) {
    const hCol = opts.hood.color;
    const beak = opts.hood.beakDepth ?? 22;
    const buildHoodOuter = (c: CanvasRenderingContext2D) => {
      // Flared Assassin hood shell draping organically down onto the shoulders
      c.moveTo(-98, 114);
      c.quadraticCurveTo(-96, -8, -74, -88);
      c.quadraticCurveTo(0, -142 - beak * 0.3, 74, -88);
      c.quadraticCurveTo(96, -8, 98, 114);
      c.lineTo(64, 112);
      c.quadraticCurveTo(66, 8, 56, -64);
      // Sculpted pointed eagle-beak inner aperture over forehead
      c.quadraticCurveTo(22, -74, faceCenterX * 0.35, -54 + beak);
      c.quadraticCurveTo(-22, -74, -56, -64);
      c.quadraticCurveTo(-66, 8, -64, 112);
      c.closePath();
    };

    softPaintedCell(ctx, buildHoodOuter, {
      baseTop: shade(hCol, 0.06),
      baseMid: hCol,
      baseBottom: opts.hood.shadowColor ?? shade(hCol, -0.18),
      gradBounds: [-40, -135, 40, 112],
      side: lightSide,
      split: 12,
      shadowColor: '#26201c',
      shadowAlpha: 0.32,
      shadowBlur: 11,
      rim: opts.hood.trimColor ?? 'rgba(255, 248, 232, 0.55)',
      rimWidth: 2.5,
      outline: INK_ESPRESSO,
      lineWidth: 3.4,
    });

    // Subtle 3D radial hood panel seams strictly clipped INSIDE the hood contour
    ctx.save();
    ctx.beginPath();
    buildHoodOuter(ctx);
    ctx.clip();
    ctx.strokeStyle = INK_FABRIC_SEAM;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(faceCenterX * 0.35, -54 + beak);
    ctx.quadraticCurveTo(0, -96, 0, -130);
    ctx.moveTo(-54, -56);
    ctx.quadraticCurveTo(-68, -74, -50, -104);
    ctx.moveTo(54, -56);
    ctx.quadraticCurveTo(68, -74, 50, -104);
    ctx.stroke();
    ctx.restore();
  } else if (opts.capColor) {
    // Wide flat Renaissance statesman beret (e.g. Uberto Alberti)
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-76, -54);
        c.quadraticCurveTo(-84, -92, 0, -100);
        c.quadraticCurveTo(84, -92, 76, -54);
        c.quadraticCurveTo(0, -68, -76, -54);
        c.closePath();
      },
      {
        baseTop: shade(opts.capColor, 0.14),
        baseBottom: shade(opts.capColor, -0.22),
        side: lightSide,
        shadowColor: '#1a0f0a',
        shadowAlpha: 0.42,
        outline: INK_ESPRESSO,
        lineWidth: 3.0,
      }
    );
  } else if (hairStyle !== 'none') {
    const hBase = age > 0.8 ? '#d8d7d4' : hairColor;
    const buildHairCrown = (c: CanvasRenderingContext2D) => {
      if (hairStyle === 'baldCap') {
        c.moveTo(-62, -48);
        c.quadraticCurveTo(-68, -24, -58, -4);
        c.lineTo(-52, -16);
        c.quadraticCurveTo(-56, -34, -48, -50);
        c.closePath();
        c.moveTo(62, -48);
        c.quadraticCurveTo(68, -24, 58, -4);
        c.lineTo(52, -16);
        c.quadraticCurveTo(56, -34, 48, -50);
        c.closePath();
      } else {
        c.moveTo(-62, -26);
        c.quadraticCurveTo(-72, -88, 0, -104);
        c.quadraticCurveTo(72, -88, 62, -26);
        c.lineTo(53, -46);
        c.quadraticCurveTo(28, -68, 8, -52);
        c.quadraticCurveTo(-16, -72, -46, -48);
        c.closePath();
      }
    };

    softPaintedCell(ctx, buildHairCrown, {
      baseTop: shade(hBase, 0.1),
      baseBottom: shade(hBase, -0.2),
      side: lightSide,
      shadowColor: '#0e0a08',
      shadowAlpha: 0.35,
      shadowBlur: 7,
      outline: INK_ESPRESSO,
      lineWidth: 2.9,
    });

    // Cranial-flow silver/specular hair strands strictly clipped inside the hair silhouette
    if (hairStyle !== 'baldCap') {
      const silverAlpha = age > 0.3 ? clamp((age - 0.25) * 0.85, 0.22, 0.72) : 0.18;
      ctx.save();
      ctx.beginPath();
      buildHairCrown(ctx);
      ctx.clip();
      ctx.strokeStyle =
        age > 0.35
          ? `rgba(182, 186, 192, ${silverAlpha})`
          : `rgba(255, 240, 224, ${silverAlpha})`;
      ctx.lineWidth = 1.35;
      ctx.lineCap = 'round';
      for (const [x0, y0, cx, cy, x1, y1] of [
        [-44, -68, -18, -90, 12, -86],
        [-30, -76, 4, -95, 36, -80],
        [-14, -84, 20, -92, 48, -64],
        [-52, -52, -32, -74, -4, -76],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Ready-to-use Showcase / Reusable Painted-Lore Character Rig (`rigId: 'portraitHero'`).
 * Variants: 'youngAssassin' | 'masterAssassin' | 'elder' | 'nobleVillain' | 'chibiChild'
 * Accepts actor.params overrides for yaw, ageFactor, expression, mouthOpen, skinBase, hoodColor, etc.
 */
export function drawPortraitHero(rc: RigContext): void {
  const { ctx, actor, scene, frame, localFrame } = rc;
  const variant = actor.variant ?? 'masterAssassin';
  const p = actor.params ?? {};
  const isCloseup = actor.pose === 'closeup';
  const breath = Math.sin(localFrame * 0.065) * 2.2;
  const warmBounce = scene.theme.accentGlow;

  ctx.save();

  if (isCloseup) {
    // Bust / shoulders + large high-detail PortraitHead
    const shoulderColor =
      variant === 'nobleVillain'
        ? '#8b1e22'
        : variant === 'elder'
          ? '#4b3b30'
          : variant === 'masterAssassin'
            ? '#3c3e45'
            : '#ddd7cc';

    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-175, 250);
        c.quadraticCurveTo(-155, 118, -56, 98);
        c.lineTo(56, 98);
        c.quadraticCurveTo(155, 118, 175, 250);
        c.closePath();
      },
      {
        baseTop: shade(shoulderColor, 0.1),
        baseBottom: shade(shoulderColor, -0.25),
        side: 1,
        shadowColor: '#120c0a',
        shadowAlpha: 0.42,
        outline: INK_ESPRESSO,
        lineWidth: 3.6,
      }
    );

    // Laced V-neck collar & diagonal leather baldric
    ctx.strokeStyle = '#e4dfd5';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, 108);
    ctx.lineTo(0, 174);
    ctx.lineTo(26, 108);
    ctx.stroke();

    if (variant === 'masterAssassin' || variant === 'youngAssassin') {
      softPaintedCell(
        ctx,
        (c) => {
          c.moveTo(-112, 102);
          c.lineTo(-76, 98);
          c.lineTo(68, 250);
          c.lineTo(26, 250);
          c.closePath();
        },
        {
          baseTop: '#4a2e1f',
          baseBottom: '#2b1910',
          outline: INK_ESPRESSO,
          lineWidth: 2.6,
        }
      );
    }

    ctx.translate(0, -18 + breath * 0.6);
  } else {
    // Full-body 5.8-head stylized figure with continuous IK sleeves (no cutout elbow seams)
    const coatCol =
      variant === 'nobleVillain'
        ? '#8b1e22'
        : variant === 'elder'
          ? '#524034'
          : variant === 'masterAssassin'
            ? '#474952'
            : '#e6e1d7';

    // Legs
    drawContinuousLimb(ctx, -20, 48, -22, 112, -24, 176, 26, 22, 18, {
      baseTop: '#2c2725',
      baseBottom: '#1c1817',
    });
    drawContinuousLimb(ctx, 20, 48, 22, 112, 24, 176, 26, 22, 18, {
      baseTop: '#2c2725',
      baseBottom: '#1c1817',
    });

    // Torso coat
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-50, -78 + breath);
        c.lineTo(50, -78 + breath);
        c.lineTo(42, 56 + breath * 0.4);
        c.lineTo(-42, 56 + breath * 0.4);
        c.closePath();
      },
      {
        baseTop: shade(coatCol, 0.08),
        baseBottom: shade(coatCol, -0.2),
        side: 1,
        shadowColor: '#140e0c',
        shadowAlpha: 0.36,
        outline: INK_ESPRESSO,
        lineWidth: 3.2,
      }
    );

    // Seamless continuous arms
    const armSway = Math.sin(localFrame * 0.055) * 6;
    drawContinuousLimb(ctx, -46, -66 + breath, -62, -6 + breath, -54 + armSway, 52 + breath, 24, 20, 16, {
      baseTop: shade(coatCol, 0.04),
      baseBottom: shade(coatCol, -0.22),
      creaseAtElbow: true,
    });
    drawContinuousLimb(ctx, 46, -66 + breath, 62, -6 + breath, 54 - armSway, 52 + breath, 24, 20, 16, {
      baseTop: shade(coatCol, 0.04),
      baseBottom: shade(coatCol, -0.22),
      creaseAtElbow: true,
    });

    ctx.translate(0, -138 + breath);
  }

  const headScale = isCloseup ? 1.38 : 0.62;
  const preset: PortraitHeadOptions =
    variant === 'youngAssassin'
      ? {
          jawShape: 'sharpV',
          ageFactor: 0.08,
          expression: 'stoic',
          scars: ['lipNotch'],
          hood: { color: '#e8e4dc', trimColor: '#a81d18', shadowCoverage: 0.54, beakDepth: 22 },
        }
      : variant === 'elder'
        ? {
            jawShape: 'angular',
            ageFactor: 0.92,
            expression: 'sorrow',
            hairStyle: 'elderSwept',
            beardStyle: 'elderBeard',
            scars: ['foreheadSlash', 'lipNotch'],
          }
        : variant === 'nobleVillain'
          ? {
              jawShape: 'heavySquare',
              ageFactor: 0.72,
              expression: 'smirk',
              hairStyle: 'baldCap',
              capColor: '#5c3c28',
            }
          : variant === 'chibiChild'
            ? {
                jawShape: 'chibi',
                ageFactor: 0,
                expression: 'warm',
                hairStyle: 'shortSwept',
              }
            : {
                jawShape: 'angular',
                ageFactor: 0.52,
                expression: 'stoic',
                hairStyle: 'shortSwept',
                beardStyle: 'fullBeard',
                scars: ['foreheadSlash', 'lipNotch'],
              };

  drawPortraitHead(ctx, {
    ...preset,
    scale: headScale,
    yaw: typeof p.yaw === 'number' ? p.yaw : 0.24,
    pitch: typeof p.pitch === 'number' ? p.pitch : 0,
    ageFactor: typeof p.ageFactor === 'number' ? p.ageFactor : preset.ageFactor,
    expression: typeof p.expression === 'string' ? (p.expression as ExpressionType) : preset.expression,
    mouthOpen: typeof p.mouthOpen === 'number' ? p.mouthOpen : 0,
    warmBounceColor: warmBounce,
    warmBounceIntensity: typeof p.warmBounceIntensity === 'number' ? p.warmBounceIntensity : 0.45,
    frame,
    seed: typeof p.seed === 'number' ? p.seed : 1476,
  });

  ctx.restore();
}
