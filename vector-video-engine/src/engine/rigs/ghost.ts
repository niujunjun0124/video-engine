import type { RigContext } from './index';
import {
  INK_ESPRESSO,
  INK_FABRIC_SEAM,
  drawContinuousLimb,
  shade,
  softPaintedCell,
} from '../cel';
import { drawPortraitHead } from './portraitHead';

/**
 * Simon "Ghost" Riley (Call of Duty: Modern Warfare 2 — Classic "Loose Ends" & Origin Variants)
 * Variants:
 *  - 'ghost141': Definitive MW2 Loose Ends look (black skull balaclava, amber tactical sunglasses,
 *    olive Peltor ComTac headset + boom mic, pale grey tactical fleece with Union Jack patches,
 *    MultiCam/tan chest rig + 5.56 mag pouches + radio antenna).
 *  - 'sasYoung': Unmasked young British SAS operator (3/4 PortraitHead, dark tactical sweater).
 *  - 'captive': Mexico cartel captivity / buried alive (bruised, bloodied, intense gaze).
 *  - 'child': Age 10 Manchester chibi Simon.
 *  - 'fallenGhost': Battle-damaged Loose Ends Ghost (cracked lens, scorch marks, ember reflections).
 *
 * Poses: 'closeup' | 'combatReady' | 'aimRifle' | 'idle' | 'fallen'
 */

function drawUnionJackPatch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rot = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.beginPath();
  ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 2);
  ctx.fillStyle = '#243654';
  ctx.fill();
  ctx.save();
  ctx.clip();

  // White diagonal saltire
  ctx.strokeStyle = '#d8d4ca';
  ctx.lineWidth = h * 0.22;
  ctx.beginPath();
  ctx.moveTo(-w * 0.6, -h * 0.6);
  ctx.lineTo(w * 0.6, h * 0.6);
  ctx.moveTo(w * 0.6, -h * 0.6);
  ctx.lineTo(-w * 0.6, h * 0.6);
  ctx.stroke();

  // Crimson diagonal St. Patrick cross
  ctx.strokeStyle = '#8e2428';
  ctx.lineWidth = h * 0.1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.6, -h * 0.6);
  ctx.lineTo(w * 0.6, h * 0.6);
  ctx.moveTo(w * 0.6, -h * 0.6);
  ctx.lineTo(-w * 0.6, h * 0.6);
  ctx.stroke();

  // White central cross
  ctx.fillStyle = '#dedad0';
  ctx.fillRect(-w * 0.55, -h * 0.19, w * 1.1, h * 0.38);
  ctx.fillRect(-w * 0.16, -h * 0.55, w * 0.32, h * 1.1);

  // Crimson St. George cross
  ctx.fillStyle = '#992226';
  ctx.fillRect(-w * 0.55, -h * 0.11, w * 1.1, h * 0.22);
  ctx.fillRect(-w * 0.09, -h * 0.55, w * 0.18, h * 1.1);
  ctx.restore();

  ctx.strokeStyle = INK_ESPRESSO;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

/**
 * High-Fidelity Classic MW2 Ghost Head:
 * Matte charcoal-black balaclava + anatomical distressed white skull print +
 * dark/amber wraparound Oakley-style tactical sunglasses + olive Peltor ComTac headset + boom mic.
 */
export function drawGhostMaskedHead(
  ctx: CanvasRenderingContext2D,
  opts: {
    scale?: number;
    yaw?: number;
    frame?: number;
    crackedLens?: boolean;
    fireReflection?: number;
    warmBounceColor?: string;
    drawNeck?: boolean;
  } = {}
): void {
  const scale = opts.scale ?? 1;
  const yaw = opts.yaw ?? 0.2;
  const frame = opts.frame ?? 0;
  const shift = yaw * 14;
  const breathY = Math.sin(frame * 0.065) * 1.4;
  const fireRef = opts.fireReflection ?? 0.35;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(0, breathY);

  // 1. Peltor ComTac Headband arching over top of skull
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(-74, -18);
      c.quadraticCurveTo(-78, -112, 0, -116);
      c.quadraticCurveTo(78, -112, 74, -18);
      c.lineTo(62, -18);
      c.quadraticCurveTo(64, -96, 0, -100);
      c.quadraticCurveTo(-64, -96, -62, -18);
      c.closePath();
    },
    {
      baseTop: '#3e3d35',
      baseMid: '#2a2924',
      baseBottom: '#1a1916',
      side: 1,
      shadowColor: '#09090a',
      shadowAlpha: 0.45,
      rim: 'rgba(220, 214, 195, 0.32)',
      outline: INK_ESPRESSO,
      lineWidth: 2.8,
    }
  );

  // 2. Balaclava Neck Gaiter
  if (opts.drawNeck !== false) {
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-34, 62);
        c.lineTo(34, 62);
        c.lineTo(44, 122);
        c.lineTo(-44, 122);
        c.closePath();
      },
      {
        baseTop: '#1d2026',
        baseBottom: '#111318',
        side: 1,
        shadowColor: '#050608',
        shadowAlpha: 0.55,
        outline: INK_ESPRESSO,
        lineWidth: 2.8,
      }
    );
    // Subtle balaclava neck folds
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-26, 86);
    ctx.quadraticCurveTo(0, 94, 28, 84);
    ctx.moveTo(-30, 102);
    ctx.quadraticCurveTo(2, 110, 32, 100);
    ctx.stroke();
  }

  // 3. Main Balaclava Skull Silhouette
  const buildBalaclava = (c: CanvasRenderingContext2D) => {
    c.moveTo(-60 + shift * 0.2, -68);
    c.quadraticCurveTo(0 + shift * 0.3, -102, 60 + shift * 0.2, -68);
    c.quadraticCurveTo(68 + shift * 0.25, -4, 56 + shift * 0.35, 38);
    c.quadraticCurveTo(44 + shift * 0.45, 74, 22 + shift * 0.55, 88);
    c.lineTo(-22 + shift * 0.55, 88);
    c.quadraticCurveTo(-44 + shift * 0.45, 74, -56 + shift * 0.35, 38);
    c.quadraticCurveTo(-68 + shift * 0.25, -4, -60 + shift * 0.2, -68);
    c.closePath();
  };

  softPaintedCell(ctx, buildBalaclava, {
    baseTop: '#2a2e36',
    baseMid: '#1a1d24',
    baseBottom: '#101217',
    gradBounds: [0, -98, 0, 88],
    side: 1,
    split: shift + 12,
    shadowColor: '#050608',
    shadowAlpha: 0.52,
    shadowBlur: 10,
    rim: opts.warmBounceColor ?? 'rgba(210, 224, 240, 0.36)',
    rimWidth: 2.4,
    outline: INK_ESPRESSO,
    lineWidth: 3.4,
  });

  // 4. Clipped Anatomical White Skull Print on Balaclava (Iconic MW2 Pattern!)
  ctx.save();
  ctx.beginPath();
  buildBalaclava(ctx);
  ctx.clip();

  const cx = shift * 0.85;

  // Balaclava fabric vertical seam & brow folds
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, -98);
  ctx.lineTo(cx, -24);
  ctx.stroke();

  // Skull upper cheekbone + maxilla white paint plate
  const skullGrad = ctx.createLinearGradient(cx - 50, -6, cx + 50, 82);
  skullGrad.addColorStop(0, '#f0ede4');
  skullGrad.addColorStop(0.55, '#dedad0');
  skullGrad.addColorStop(1, '#b5b1a8');

  ctx.fillStyle = skullGrad;
  ctx.beginPath();
  // Left zygomatic arch under sunglasses -> sweeping cheek -> upper jaw
  ctx.moveTo(cx - 56, -4);
  ctx.quadraticCurveTo(cx - 42, -16, cx - 18, -10);
  ctx.lineTo(cx, -14);
  ctx.lineTo(cx + 18, -10);
  ctx.quadraticCurveTo(cx + 42, -16, cx + 56, -4);
  // Sweeping cheekbone hollows curving inward
  ctx.quadraticCurveTo(cx + 58, 18, cx + 42, 28);
  ctx.quadraticCurveTo(cx + 36, 44, cx + 38, 62);
  ctx.quadraticCurveTo(cx + 26, 82, cx, 84);
  ctx.quadraticCurveTo(cx - 26, 82, cx - 38, 62);
  ctx.quadraticCurveTo(cx - 36, 44, cx - 42, 28);
  ctx.quadraticCurveTo(cx - 58, 18, cx - 56, -4);
  ctx.closePath();
  ctx.fill();

  // Distressed cheek hollow cutouts (menacing dark gaunt skull cheeks)
  ctx.fillStyle = '#14171d';
  ctx.beginPath();
  ctx.moveTo(cx - 46, 20);
  ctx.quadraticCurveTo(cx - 28, 30, cx - 30, 52);
  ctx.quadraticCurveTo(cx - 46, 46, cx - 50, 26);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 46, 20);
  ctx.quadraticCurveTo(cx + 28, 30, cx + 30, 52);
  ctx.quadraticCurveTo(cx + 46, 46, cx + 50, 26);
  ctx.closePath();
  ctx.fill();

  // Iconic inverted-heart piriform nasal cavity
  ctx.fillStyle = '#12141a';
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.quadraticCurveTo(cx + 10, 14, cx + 8.5, 24);
  ctx.quadraticCurveTo(cx + 4, 27, cx, 21);
  ctx.quadraticCurveTo(cx - 4, 27, cx - 8.5, 24);
  ctx.quadraticCurveTo(cx - 10, 14, cx, 0);
  ctx.closePath();
  ctx.fill();

  // Grim horizontal jaw parting slit + sculpted upper & lower skull teeth
  ctx.strokeStyle = '#111318';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 30, 48);
  ctx.quadraticCurveTo(cx, 53, cx + 30, 48);
  ctx.stroke();

  // Vertical tooth dividers (6 anatomical skull teeth upper & lower)
  ctx.lineWidth = 2.1;
  for (const tx of [-22, -13, -4.5, 4.5, 13, 22]) {
    const curveY = Math.abs(tx) * 0.14;
    ctx.beginPath();
    ctx.moveTo(cx + tx, 36 + curveY);
    ctx.lineTo(cx + tx * 0.96, 63 - curveY * 0.5);
    ctx.stroke();
  }

  // Chin vertical bone cleft
  ctx.strokeStyle = 'rgba(20, 22, 28, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 12, 74);
  ctx.quadraticCurveTo(cx, 78, cx + 12, 74);
  ctx.stroke();

  // Subtle warm bounce glow across skull paint
  if (opts.warmBounceColor) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.25;
    const wg = ctx.createRadialGradient(cx - 42, 24, 6, cx - 42, 24, 90);
    wg.addColorStop(0, opts.warmBounceColor);
    wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(-90, -40, 180, 140);
    ctx.restore();
  }
  ctx.restore(); // end balaclava clip

  // 5. Dual-Sided Olive-Drab Peltor ComTac Ear Cups
  for (const earSide of [-1, 1] as const) {
    const vis = 1 - Math.max(0, earSide * yaw) * 0.55;
    const ex = earSide * 64 + shift * 0.2;
    ctx.save();
    ctx.translate(ex, -2);
    ctx.scale(vis, 1);

    // Inner dark foam cushion
    ctx.fillStyle = '#141518';
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-11, -30, 22, 60, 10);
    ctx.fill();
    ctx.stroke();

    // Sculpted olive-tan outer ear cup shell
    softPaintedCell(
      ctx,
      (c) => {
        c.roundRect(earSide > 0 ? -4 : -16, -24, 20, 48, 8);
      },
      {
        baseTop: '#7a785e',
        baseMid: '#5d5c48',
        baseBottom: '#3e3d30',
        side: 1,
        shadowColor: '#141410',
        shadowAlpha: 0.45,
        rim: 'rgba(235, 228, 200, 0.35)',
        outline: INK_ESPRESSO,
        lineWidth: 2.5,
      }
    );

    // Metallic headset wire fork
    ctx.strokeStyle = '#9aa0a6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(earSide * 6, -24);
    ctx.lineTo(earSide * 4, -36);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Iconic Wraparound Amber-Tinted Tactical Sunglasses (Oakley M-Frame / Gascan)
  const gx = cx;
  const gy = -18;
  ctx.save();
  // Frame bridge & arms
  ctx.fillStyle = '#15171c';
  ctx.strokeStyle = INK_ESPRESSO;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(gx - 58, gy - 12);
  ctx.quadraticCurveTo(gx, gy - 20, gx + 58, gy - 12);
  ctx.lineTo(gx + 55, gy + 8);
  ctx.quadraticCurveTo(gx + 34, gy + 20, gx + 10, gy + 12);
  ctx.quadraticCurveTo(gx, gy + 4, gx - 10, gy + 12);
  ctx.quadraticCurveTo(gx - 34, gy + 20, gx - 55, gy + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left & Right Amber-Bronze Tinted Lenses
  for (const lSide of [-1, 1] as const) {
    const lx = gx + lSide * 28;
    const lensBuild = (c: CanvasRenderingContext2D) => {
      c.moveTo(lx - lSide * 20, gy - 9);
      c.quadraticCurveTo(lx, gy - 13, lx + lSide * 23, gy - 8);
      c.lineTo(lx + lSide * 21, gy + 6);
      c.quadraticCurveTo(lx, gy + 15, lx - lSide * 18, gy + 7);
      c.closePath();
    };

    ctx.save();
    ctx.beginPath();
    lensBuild(ctx);
    const lg = ctx.createLinearGradient(lx - 18, gy - 12, lx + 18, gy + 14);
    lg.addColorStop(0, '#a86424');
    lg.addColorStop(0.45, '#592e12');
    lg.addColorStop(1, '#1c0f08');
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.clip();

    // Diagonal tactical specular lens gleam
    ctx.fillStyle = 'rgba(255, 232, 190, 0.34)';
    ctx.beginPath();
    ctx.moveTo(lx - 14, gy - 14);
    ctx.lineTo(lx - 3, gy - 14);
    ctx.lineTo(lx - 16, gy + 16);
    ctx.lineTo(lx - 26, gy + 16);
    ctx.closePath();
    ctx.fill();

    // Subtle fire/ember reflection glow inside lens
    if (fireRef > 0) {
      const pulse = 0.8 + Math.sin(frame * 0.24 + lSide) * 0.2;
      const fg = ctx.createRadialGradient(lx + 4, gy + 4, 1, lx + 4, gy + 4, 16);
      fg.addColorStop(0, `rgba(255, 168, 58, ${0.55 * fireRef * pulse})`);
      fg.addColorStop(1, 'rgba(255, 90, 20, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(lx - 26, gy - 16, 52, 34);
    }

    // Cracked lens spiderweb for fallenGhost
    if (opts.crackedLens && lSide === 1) {
      ctx.strokeStyle = 'rgba(255, 240, 220, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lx + 4, gy - 2);
      ctx.lineTo(lx + 16, gy - 10);
      ctx.moveTo(lx + 4, gy - 2);
      ctx.lineTo(lx - 10, gy + 9);
      ctx.moveTo(lx + 4, gy - 2);
      ctx.lineTo(lx + 14, gy + 10);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#0c0d10';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    lensBuild(ctx);
    ctx.stroke();
  }
  ctx.restore();

  // 7. Flexible Boom Microphone sweeping from left ear cup to skull jaw corner
  ctx.save();
  ctx.strokeStyle = '#1a1c20';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-64 + shift * 0.2, 16);
  ctx.quadraticCurveTo(-56 + shift * 0.4, 48, cx - 22, 50);
  ctx.stroke();
  ctx.strokeStyle = '#52565e';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Foam mic windscreen tip
  ctx.fillStyle = '#181a1f';
  ctx.strokeStyle = INK_ESPRESSO;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx - 20, 50, 7.5, 4.8, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawGhost(rc: RigContext): void {
  const { ctx, actor, scene, frame, localFrame } = rc;
  const variant = actor.variant ?? 'ghost141';
  const pose = actor.pose ?? 'combatReady';
  const p = actor.params ?? {};
  const isCloseup = pose === 'closeup';
  const isFallen = pose === 'fallen' || variant === 'fallenGhost';
  const breath = Math.sin(localFrame * 0.065) * 2.2;
  const yaw = typeof p.yaw === 'number' ? p.yaw : 0.2;

  ctx.save();
  if (pose === 'fallen') {
    ctx.translate(0, 120);
    ctx.rotate(-1.35);
  }

  // Child Manchester Q-version variant
  if (variant === 'child') {
    // Little legs & arms
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 58);
    ctx.lineTo(-14, 88);
    ctx.moveTo(14, 58);
    ctx.lineTo(14, 88);
    ctx.moveTo(-32, 6 + breath);
    ctx.lineTo(-46, 36 + breath);
    ctx.moveTo(32, 6 + breath);
    ctx.lineTo(46, 36 + breath);
    ctx.stroke();

    softPaintedCell(
      ctx,
      (c) => {
        c.roundRect(-34, -20 + breath, 68, 86, 22);
      },
      {
        baseTop: '#6b7280',
        baseBottom: '#3f4652',
        outline: INK_ESPRESSO,
        lineWidth: 3.0,
      }
    );
    ctx.translate(0, -64 + breath);
    drawPortraitHead(ctx, {
      jawShape: 'chibi',
      scale: 0.72,
      expression: 'shock',
      hairStyle: 'shortSwept',
      hairColor: '#3a2c22',
      frame,
      seed: 1995,
    });
    ctx.restore();
    return;
  }

  const isMasked = variant === 'ghost141' || variant === 'fallenGhost';
  const fleeceTop = isMasked ? '#a8aeb5' : variant === 'captive' ? '#524942' : '#3d454e';
  const fleeceBot = isMasked ? '#6c737c' : variant === 'captive' ? '#2e2722' : '#242a30';

  if (isCloseup) {
    // High-Detail Tactical Bust (Pale Grey Fleece + Collar + Chest Rig Straps + Radio Antenna + Union Jack)
    // Radio whip antenna behind left shoulder
    if (isMasked) {
      ctx.strokeStyle = '#181a1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-124, 124);
      ctx.lineTo(-146, -98);
      ctx.stroke();
    }

    // Shoulders & pale grey tactical fleece pullover
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-210, 265);
        c.quadraticCurveTo(-188, 118, -68, 96);
        c.lineTo(68, 96);
        c.quadraticCurveTo(188, 118, 210, 265);
        c.closePath();
      },
      {
        baseTop: fleeceTop,
        baseMid: shade(fleeceTop, -0.14),
        baseBottom: fleeceBot,
        side: 1,
        split: 18,
        shadowColor: '#12151a',
        shadowAlpha: 0.42,
        shadowBlur: 12,
        rim: scene.theme.rimLight,
        rimWidth: 2.6,
        outline: INK_ESPRESSO,
        lineWidth: 3.6,
      }
    );

    // High zip-up tactical fleece collar
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-64, 98);
        c.lineTo(-50, 146);
        c.lineTo(0, 168);
        c.lineTo(50, 146);
        c.lineTo(64, 98);
        c.quadraticCurveTo(0, 118, -64, 98);
        c.closePath();
      },
      {
        baseTop: shade(fleeceTop, 0.06),
        baseBottom: shade(fleeceBot, -0.1),
        outline: INK_ESPRESSO,
        lineWidth: 2.6,
      }
    );

    // Front half-zipper track
    ctx.strokeStyle = '#24272d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 168);
    ctx.lineTo(0, 260);
    ctx.stroke();

    if (isMasked) {
      // Subdued Union Jack patches on both sleeves
      drawUnionJackPatch(ctx, -158, 186, 46, 28, -0.22);
      drawUnionJackPatch(ctx, 158, 186, 46, 28, 0.22);

      // Tan/MultiCam Padded Chest Rig Shoulder Harness Straps
      for (const sDir of [-1, 1] as const) {
        softPaintedCell(
          ctx,
          (c) => {
            c.moveTo(sDir * 78, 98);
            c.lineTo(sDir * 116, 108);
            c.lineTo(sDir * 102, 265);
            c.lineTo(sDir * 60, 265);
            c.closePath();
          },
          {
            baseTop: '#8f846a',
            baseMid: '#736952',
            baseBottom: '#4f4838',
            side: 1,
            shadowColor: '#14120e',
            shadowAlpha: 0.4,
            outline: INK_ESPRESSO,
            lineWidth: 2.8,
          }
        );

        // Black tactical fastex buckle on strap
        ctx.fillStyle = '#1b1d22';
        ctx.strokeStyle = INK_ESPRESSO;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(sDir * 84 - 16, 168, 32, 24, 3);
        ctx.fill();
        ctx.stroke();
      }

      // Upper 5.56 STANAG Magazine Pouches across lower chest
      for (const px of [-54, 0, 54]) {
        softPaintedCell(
          ctx,
          (c) => {
            c.roundRect(px - 22, 214, 44, 52, 4);
          },
          {
            baseTop: '#7d745c',
            baseBottom: '#4c4637',
            outline: INK_ESPRESSO,
            lineWidth: 2.4,
          }
        );
        // Pouch flap strap
        ctx.strokeStyle = INK_FABRIC_SEAM;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - 18, 232);
        ctx.lineTo(px + 18, 232);
        ctx.stroke();
      }
    }

    ctx.translate(0, -16 + breath * 0.5);
  } else {
    // Full-Body 5.8-Head Tactical Figure (Loose Ends Classic Gear + Seamless Continuous Limbs)
    // MultiCam Combat Trousers
    drawContinuousLimb(ctx, -24, 46, -28, 114, -30, 184, 30, 26, 20, {
      baseTop: '#6e6854',
      baseBottom: '#433f32',
      creaseAtElbow: true,
    });
    drawContinuousLimb(ctx, 24, 46, 28, 114, 30, 184, 30, 26, 20, {
      baseTop: '#6e6854',
      baseBottom: '#433f32',
      creaseAtElbow: true,
    });

    // Right tactical knee pad + drop-leg holster on right thigh
    if (isMasked) {
      ctx.fillStyle = '#202226';
      ctx.strokeStyle = INK_ESPRESSO;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(14, 102, 24, 22, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Black Combat Boots
    for (const bx of [-30, 30]) {
      ctx.fillStyle = '#181a1e';
      ctx.strokeStyle = INK_ESPRESSO;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(bx - 16, 178, 34, 18, 5);
      ctx.fill();
      ctx.stroke();
    }

    // Pale Grey Tactical Fleece Torso
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-58, -82 + breath);
        c.lineTo(58, -82 + breath);
        c.lineTo(48, 54 + breath * 0.4);
        c.lineTo(-48, 54 + breath * 0.4);
        c.closePath();
      },
      {
        baseTop: fleeceTop,
        baseBottom: fleeceBot,
        side: 1,
        shadowColor: '#12151a',
        shadowAlpha: 0.38,
        rim: scene.theme.rimLight,
        outline: INK_ESPRESSO,
        lineWidth: 3.2,
      }
    );

    if (isMasked) {
      // Tactical Chest Rig + 3 Mag Pouches + Duty Belt
      softPaintedCell(
        ctx,
        (c) => {
          c.roundRect(-42, -52 + breath, 84, 84, 6);
        },
        {
          baseTop: '#877d64',
          baseBottom: '#524b3a',
          outline: INK_ESPRESSO,
          lineWidth: 2.5,
        }
      );
      for (const mx of [-24, 0, 24]) {
        ctx.fillStyle = '#635b48';
        ctx.strokeStyle = INK_ESPRESSO;
        ctx.lineWidth = 2;
        ctx.fillRect(mx - 10, -8 + breath, 20, 32);
        ctx.strokeRect(mx - 10, -8 + breath, 20, 32);
      }
      // Duty belt
      ctx.fillStyle = '#1c1e22';
      ctx.fillRect(-48, 38 + breath * 0.4, 96, 12);
      ctx.strokeRect(-48, 38 + breath * 0.4, 96, 12);
    }

    // Seamless Continuous Arms (aimRifle vs combatReady)
    if (pose === 'aimRifle') {
      drawContinuousLimb(ctx, -52, -70 + breath, -22, -26 + breath, 28, -32 + breath, 25, 21, 17, {
        baseTop: fleeceTop,
        baseBottom: fleeceBot,
        creaseAtElbow: true,
      });
      drawContinuousLimb(ctx, 52, -70 + breath, 86, -34 + breath, 108, -36 + breath, 25, 21, 17, {
        baseTop: fleeceTop,
        baseBottom: fleeceBot,
        creaseAtElbow: true,
      });
      // ACR / M4A1 Tactical Rifle Silhouette
      ctx.save();
      ctx.translate(46, -38 + breath);
      ctx.fillStyle = '#202328';
      ctx.strokeStyle = INK_ESPRESSO;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-58, -10, 148, 18, 3);
      ctx.fill();
      ctx.stroke();
      // Barrel & holographic sight
      ctx.fillRect(90, -5, 42, 7);
      ctx.strokeRect(90, -5, 42, 7);
      ctx.fillRect(-12, -22, 28, 12);
      ctx.strokeRect(-12, -22, 28, 12);
      // Curved magazine
      ctx.beginPath();
      ctx.moveTo(16, 8);
      ctx.lineTo(30, 8);
      ctx.lineTo(36, 40);
      ctx.lineTo(22, 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      const sway = Math.sin(localFrame * 0.055) * 4;
      drawContinuousLimb(ctx, -54, -70 + breath, -72, -8 + breath, -62 + sway, 48 + breath, 25, 21, 17, {
        baseTop: fleeceTop,
        baseBottom: fleeceBot,
        creaseAtElbow: true,
      });
      drawContinuousLimb(ctx, 54, -70 + breath, 72, -8 + breath, 62 - sway, 48 + breath, 25, 21, 17, {
        baseTop: fleeceTop,
        baseBottom: fleeceBot,
        creaseAtElbow: true,
      });
    }

    if (isMasked) {
      if (pose === 'aimRifle') {
        drawUnionJackPatch(ctx, -46, -54 + breath, 20, 12, 0.45);
      } else {
        drawUnionJackPatch(ctx, -62, -46 + breath, 22, 13, 0.25);
        drawUnionJackPatch(ctx, 62, -46 + breath, 22, 13, -0.25);
      }
    }

    ctx.translate(0, -142 + breath);
  }

  // Head Renderer per Ghost Stage
  const headScale = isCloseup ? 1.36 : 0.64;
  if (isMasked) {
    drawGhostMaskedHead(ctx, {
      scale: headScale,
      yaw,
      frame,
      crackedLens: isFallen || p.crackedLens === true,
      fireReflection: typeof p.fireReflection === 'number' ? p.fireReflection : isFallen ? 0.9 : 0.35,
      warmBounceColor: scene.theme.accentGlow,
    });
  } else {
    drawPortraitHead(ctx, {
      scale: headScale,
      jawShape: 'angular',
      yaw,
      ageFactor: variant === 'captive' ? 0.32 : 0.16,
      expression: variant === 'captive' ? 'angry' : 'stoic',
      skinBase: variant === 'captive' ? '#cfa082' : '#ddb292',
      hairColor: '#3b2e24',
      hairStyle: 'shortSwept',
      beardStyle: variant === 'captive' ? 'stubble' : 'none',
      scars: variant === 'captive' ? ['cheekScar', 'lipNotch'] : ['cheekScar'],
      warmBounceColor: scene.theme.accentGlow,
      warmBounceIntensity: 0.45,
      frame,
      seed: 141,
    });
  }

  ctx.restore();
}
