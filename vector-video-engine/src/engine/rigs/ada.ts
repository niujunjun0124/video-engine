import type { RigContext } from './index';
import { flatGrad, limbEnd, limbPath, concentricHalo } from '../cel';
import { clamp, easeOutCubic } from '../math';

function drawHeartLockWhistle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  glow = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  if (glow > 0) {
    concentricHalo(ctx, 8, 0, 28 + glow * 22, '255, 214, 112', [0.12 * glow, 0.22 * glow, 0.36 * glow]);
  }
  // Engraved silver whistle body with mouthpiece bevel & ring loop
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-12, -3.5);
      c.lineTo(11, -5.5);
      c.arc(11, 1, 6.5, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineTo(-12, 4);
      c.closePath();
    },
    '#f4f8fc',
    '#687687',
    -12,
    -6,
    18,
    8,
    { rim: '#ffffff', rimWidth: 1.1 }
  );
  // Whistle air slot & dark acoustic chamber
  ctx.fillStyle = '#151c26';
  ctx.fillRect(-3, -5, 5, 2.6);
  ctx.strokeStyle = '#d4b26a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-13, 0.5, 2.6, 0, Math.PI * 2);
  ctx.stroke();

  // Chain links to heart-shaped padlock
  ctx.beginPath();
  ctx.moveTo(-14, 3);
  ctx.lineTo(-16, 10);
  ctx.stroke();

  ctx.save();
  ctx.translate(-16, 15);
  // Padlock shackle arch
  ctx.strokeStyle = '#f5d98c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -4.5, 3.2, Math.PI, 0);
  ctx.stroke();
  // Sculpted golden heart padlock
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(0, 7.5);
      c.bezierCurveTo(-10, 1.5, -10, -6.5, 0, -2);
      c.bezierCurveTo(10, -6.5, 10, 1.5, 0, 7.5);
      c.closePath();
    },
    '#fae19e',
    '#a17228',
    -9,
    -6,
    9,
    8,
    { rim: '#fff9e0', rimWidth: 0.9 }
  );
  // Tiny keyhole
  ctx.fillStyle = '#24180c';
  ctx.beginPath();
  ctx.arc(0, 1, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-0.7, 1.5, 1.4, 2.8);
  ctx.restore();
  ctx.restore();
}

function drawDetailedHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  skinTop: string,
  skinBot: string,
  hasRing: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-3, -4);
      c.lineTo(8, -4.5);
      c.quadraticCurveTo(12, -4, 11, -1);
      c.lineTo(13, 1.5);
      c.quadraticCurveTo(11, 4.5, 6, 4.5);
      c.lineTo(-3, 3.5);
      c.closePath();
    },
    skinTop,
    skinBot,
    -3,
    -5,
    13,
    5
  );
  if (hasRing) {
    ctx.fillStyle = '#fff9e6';
    ctx.shadowColor = '#ffd875';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(7, 1, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

export function drawAda(rc: RigContext): void {
  const { ctx, actor, scene, frame, localFrame, progress } = rc;
  const variant = actor.variant ?? 'asylum';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight || '#d1e3f5';

  const breath = Math.sin(frame * 0.085) * 2.0;
  const walkCycle =
    pose === 'walk' || pose === 'walkAwayHold'
      ? Math.sin(frame * 0.22)
      : pose === 'run'
        ? Math.sin(frame * 0.38)
        : 0;
  const hairWind = Math.sin(frame * 0.12) * 3.5 + (pose === 'run' ? 12 : 0);

  // Rich Victorian palette by variant
  const dressTop = variant === 'clinic' ? '#dad2c6' : variant === 'scholar' ? '#8c96a6' : '#bec8d4';
  const dressMid = variant === 'clinic' ? '#a69a8d' : variant === 'scholar' ? '#5c6675' : '#8593a3';
  const dressBot = variant === 'clinic' ? '#6b6057' : variant === 'scholar' ? '#363d49' : '#4a5666';
  const bodiceTop = variant === 'clinic' ? '#8a7a6c' : variant === 'scholar' ? '#3c4352' : '#434d5e';
  const bodiceBot = variant === 'clinic' ? '#4a3f37' : '#1e2430';
  const laceCol = '#eef3f8';
  const skinTop = '#f4d4c0';
  const skinBot = '#b88a72';
  const hairTop = '#875b45';
  const hairMid = '#5c3929';
  const hairBot = '#2d1911';
  const hairRim = '#dab093';
  const hasRing = variant === 'clinic' || variant === 'manor';

  // ==================== BACK-VIEW POSE (Split Merge & Dawn Walk-Away) ====================
  if (pose === 'backView' || pose === 'walkAwayHold') {
    const step = pose === 'walkAwayHold' ? Math.sin(frame * 0.16) * 5.5 : 0;
    const bob = pose === 'walkAwayHold' ? Math.abs(Math.sin(frame * 0.16)) * 2.5 : 0;
    ctx.save();
    ctx.translate(0, -bob);

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 38, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Victorian laced ankle boots
    flatGrad(ctx, (c) => { c.roundRect(-14, -36 + step * 0.4, 11, 38, 3); }, '#252a36', '#0c0e14', -14, -36, -3, 2, { rim, rimWidth: 1.2 });
    flatGrad(ctx, (c) => { c.roundRect(4, -36 - step * 0.4, 11, 38, 3); }, '#252a36', '#0c0e14', 4, -36, 15, 2, { rim, rimWidth: 1.2 });

    // Multi-panel Victorian skirt with bustle drape & hem trim
    flatGrad(
      ctx,
      (c) => {
        c.moveTo(-16, -148);
        c.lineTo(16, -148);
        c.bezierCurveTo(28, -110, 38, -60, 46, -20);
        c.quadraticCurveTo(0, -14, -46, -20);
        c.bezierCurveTo(-38, -60, -28, -110, -16, -148);
        c.closePath();
      },
      dressTop,
      dressBot,
      -44,
      -148,
      44,
      -18,
      { rim, rimWidth: 1.7 }
    );
    // Skirt pleat shadow ribs
    ctx.strokeStyle = 'rgba(18, 24, 34, 0.32)';
    ctx.lineWidth = 2;
    for (const sx of [-18, -5, 7, 19]) {
      ctx.beginPath();
      ctx.moveTo(sx * 0.55, -144);
      ctx.quadraticCurveTo(sx * 1.15, -82, sx * 1.65, -20);
      ctx.stroke();
    }
    // Lower skirt lace hem band
    ctx.strokeStyle = 'rgba(235, 242, 250, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-44, -26);
    ctx.quadraticCurveTo(0, -20, 44, -26);
    ctx.stroke();

    // Hourglass corset bodice back + lacing
    flatGrad(
      ctx,
      (c) => {
        c.moveTo(-24, -214);
        c.lineTo(24, -214);
        c.quadraticCurveTo(18, -176, 15, -146);
        c.lineTo(-15, -146);
        c.quadraticCurveTo(-18, -176, -24, -214);
        c.closePath();
      },
      bodiceTop,
      bodiceBot,
      -24,
      -214,
      24,
      -146,
      { rim, rimWidth: 1.5 }
    );
    // Corset back ribbon lacing
    ctx.strokeStyle = 'rgba(230, 215, 185, 0.55)';
    ctx.lineWidth = 1.2;
    for (let ly = -196; ly <= -156; ly += 8) {
      ctx.beginPath();
      ctx.moveTo(-5, ly);
      ctx.lineTo(5, ly + 5);
      ctx.moveTo(5, ly);
      ctx.lineTo(-5, ly + 5);
      ctx.stroke();
    }

    // Waist cinch belt & back bow
    flatGrad(ctx, (c) => { c.roundRect(-17, -151, 34, 8, 2); }, '#4a3326', '#21150f', -17, -151, 17, -143);

    // Sleeves + arms
    const rightOut = pose === 'walkAwayHold' ? 0.34 : 0.08;
    // Puffed upper sleeves
    flatGrad(ctx, (c) => { c.ellipse(-25, -198, 10, 14, 0.2, 0, Math.PI * 2); }, dressTop, dressMid, -35, -212, -15, -184);
    flatGrad(ctx, (c) => { c.ellipse(25, -198, 10, 14, -0.2, 0, Math.PI * 2); }, dressTop, dressMid, 15, -212, 35, -184);
    flatGrad(ctx, limbPath(-24, -196, -0.1, 68, 10, 7), dressMid, dressBot, -36, -196, -12, -128);
    flatGrad(ctx, limbPath(24, -196, rightOut, 70, 10, 7), dressMid, dressBot, 14, -196, 52, -128);

    // Multi-layered cascading chestnut curls (back)
    flatGrad(
      ctx,
      (c) => {
        c.moveTo(0, -280);
        c.bezierCurveTo(-32, -278, -38, -230, -32, -176);
        c.quadraticCurveTo(-20, -162, -10, -176);
        c.quadraticCurveTo(0, -158, 12, -176);
        c.quadraticCurveTo(24, -164, 32, -180);
        c.bezierCurveTo(38, -230, 32, -278, 0, -280);
        c.closePath();
      },
      hairTop,
      hairBot,
      -34,
      -280,
      34,
      -164,
      { rim: hairRim, rimWidth: 1.8 }
    );
    // Wavy curl rib lines + silver hair comb
    ctx.strokeStyle = 'rgba(218, 176, 147, 0.42)';
    ctx.lineWidth = 1.4;
    for (const hx of [-15, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(hx * 0.7, -264);
      ctx.bezierCurveTo(hx - 6, -232, hx + 6, -206, hx, -176);
      ctx.stroke();
    }
    // Ornate silver Victorian hair clip
    ctx.strokeStyle = '#eef5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -246, 11, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // ==================== SIDE / 3/4 CINEMATIC ACTING POSES ====================
  let hipY = -146;
  let torsoLean = 0.04;
  let headTilt = 0.04;
  let backArmA = -0.15;
  let backForeA = 0.12;
  let frontArmA = 0.18;
  let frontForeA = 0.36;
  let legL = -0.06;
  let legR = 0.08;
  let kneelDrop = 0;

  if (pose === 'walk') {
    torsoLean = 0.09;
    legL = walkCycle * 0.32;
    legR = -walkCycle * 0.32;
    frontArmA = -walkCycle * 0.25 + 0.1;
    backArmA = walkCycle * 0.25 - 0.1;
  } else if (pose === 'run') {
    torsoLean = 0.24;
    headTilt = 0.1;
    legL = walkCycle * 0.56;
    legR = -walkCycle * 0.56;
    frontArmA = 0.65;
    frontForeA = 1.0;
    backArmA = -0.45;
    backForeA = 0.35;
  } else if (pose === 'whistleBlow') {
    torsoLean = 0.03;
    headTilt = -0.05;
    frontArmA = 0.45;
    frontForeA = 2.15;
    backArmA = -0.18;
    backForeA = 0.2;
  } else if (pose === 'empathyTake') {
    const wince = Math.sin(clamp((localFrame - 18) / 24) * Math.PI) * 0.12;
    torsoLean = -0.08 - wince;
    headTilt = -0.1 - wince;
    frontArmA = 0.5;
    frontForeA = 2.05;
    backArmA = -0.25;
    backForeA = 0.65;
  } else if (pose === 'holdClipboard') {
    torsoLean = 0.08;
    headTilt = 0.22;
    frontArmA = 0.38;
    frontForeA = 1.15;
    backArmA = 0.25;
    backForeA = 0.95;
  } else if (pose === 'kneelSoothe') {
    kneelDrop = 56;
    torsoLean = 0.22;
    headTilt = 0.25;
    frontArmA = 0.78;
    frontForeA = 0.98;
    backArmA = 0.28;
    backForeA = 0.55;
  } else if (pose === 'slumpDoor') {
    kneelDrop = 78;
    torsoLean = -0.1;
    headTilt = 0.32;
    frontArmA = 0.2;
    frontForeA = 1.05;
    backArmA = -0.15;
    backForeA = 0.5;
  } else if (pose === 'holdArchive' || pose === 'handEnvelope') {
    torsoLean = 0.1;
    headTilt = 0.12;
    frontArmA = 0.68;
    frontForeA = 1.18;
    backArmA = 0.48;
    backForeA = 1.02;
  } else if (pose === 'embrace') {
    torsoLean = 0.16;
    headTilt = 0.14;
    frontArmA = 0.85;
    frontForeA = 1.35;
    backArmA = 0.6;
    backForeA = 1.1;
  } else if (pose === 'cutRestraint') {
    torsoLean = 0.18;
    headTilt = 0.16;
    frontArmA = 0.72;
    frontForeA = 1.1;
  }

  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const rootY = hipY + kneelDrop + breath * 0.45;
  const shX = Math.sin(torsoLean) * 76;
  const shY = rootY - Math.cos(torsoLean) * 76;

  // Back arm + lace cuff + articulated hand
  const [bElbX, bElbY] = limbEnd(shX - 4, shY + 10, backArmA, 42);
  const [bHandX, bHandY] = limbEnd(bElbX, bElbY, backForeA, 38);
  flatGrad(ctx, limbPath(shX - 4, shY + 10, backArmA, 42, 12, 8.5), dressBot, '#252c36', shX - 16, shY, bElbX + 12, bElbY);
  flatGrad(ctx, limbPath(bElbX, bElbY, backForeA, 38, 8.5, 6.5), skinBot, '#7a5746', bElbX, bElbY, bHandX, bHandY);
  drawDetailedHand(ctx, bHandX, bHandY, backForeA - Math.PI * 0.5, skinBot, '#7a5746', false);

  // Victorian heeled boots peeking below hem
  const [footLX, footLY] = limbEnd(-7, rootY + 62, legL, Math.max(24, 82 - kneelDrop * 0.72));
  const [footRX, footRY] = limbEnd(8, rootY + 62, legR, Math.max(24, 82 - kneelDrop * 0.72));
  flatGrad(ctx, limbPath(-7, rootY + 62, legL, Math.max(24, 82 - kneelDrop * 0.72), 13, 8.5), '#1d222c', '#0a0c12', -20, rootY + 60, footLX + 10, footLY);
  flatGrad(ctx, limbPath(8, rootY + 62, legR, Math.max(24, 82 - kneelDrop * 0.72), 13, 8.5), '#262d3a', '#0c0f16', 0, rootY + 60, footRX + 12, footRY, { rim, rimWidth: 1.4 });
  // Sculpted boot toe & low heel
  flatGrad(ctx, (c) => { c.moveTo(footRX - 6, footRY - 2); c.lineTo(footRX + 15, footRY + 2); c.lineTo(footRX + 14, footRY + 7); c.lineTo(footRX - 7, footRY + 7); c.closePath(); }, '#202633', '#0a0c12', footRX - 7, footRY - 2, footRX + 15, footRY + 7);

  // Inner dark petticoat under-layer
  const skirtSway = walkCycle * 11 + Math.sin(frame * 0.06) * 2.5;
  const skirtBotY = Math.min(-8, rootY + 132 - kneelDrop * 0.45);
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-16, rootY + 8);
      c.lineTo(18, rootY + 8);
      c.lineTo(44 + skirtSway, skirtBotY + 3);
      c.lineTo(-42 + skirtSway * 0.4, skirtBotY + 3);
      c.closePath();
    },
    '#2a3240',
    '#121720',
    -40,
    rootY,
    44,
    skirtBotY + 4
  );

  // Flowing multi-layered Victorian outer skirt (graceful bustle curve + draped folds)
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-17, rootY + 3);
      c.lineTo(17, rootY + 3);
      c.bezierCurveTo(28 + skirtSway * 0.4, rootY + 42, 36 + skirtSway * 0.8, skirtBotY - 30, 42 + skirtSway, skirtBotY - 2);
      c.quadraticCurveTo(6 + skirtSway * 0.5, skirtBotY + 5, -39 + skirtSway * 0.35, skirtBotY - 3);
      c.bezierCurveTo(-34, skirtBotY - 45, -28, rootY + 45, -17, rootY + 3);
      c.closePath();
    },
    dressTop,
    dressBot,
    -38,
    rootY,
    44,
    skirtBotY,
    { rim, rimWidth: 1.7, rimShiftX: -2.2 }
  );

  // Draped apron overlay panel & delicate vertical shadow pleats
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-8, rootY + 5);
      c.lineTo(16, rootY + 5);
      c.quadraticCurveTo(26 + skirtSway * 0.5, (rootY + skirtBotY) * 0.55, 22 + skirtSway * 0.8, skirtBotY - 22);
      c.quadraticCurveTo(2 + skirtSway * 0.4, skirtBotY - 12, -16 + skirtSway * 0.25, skirtBotY - 26);
      c.closePath();
    },
    dressMid,
    dressBot,
    -16,
    rootY + 5,
    26,
    skirtBotY - 14
  );
  // Crisp bottom lace hem trim
  ctx.strokeStyle = 'rgba(235, 243, 252, 0.52)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-38 + skirtSway * 0.35, skirtBotY - 8);
  ctx.quadraticCurveTo(4 + skirtSway * 0.5, skirtBotY - 1, 40 + skirtSway, skirtBotY - 7);
  ctx.stroke();

  // Tailored waist belt + brass buckle + surgical kit + chain & ornate skeleton key
  flatGrad(ctx, (c) => { c.roundRect(-18, rootY - 4, 37, 9, 2); }, '#523729', '#241710', -18, rootY - 4, 19, rootY + 5);
  ctx.fillStyle = '#e5be6e';
  ctx.fillRect(3, rootY - 3, 7, 7);
  if (variant === 'asylum' || variant === 'manor') {
    // Detailed leather surgical tool pouch on left hip with gleaming silver forceps peeking out
    flatGrad(ctx, (c) => { c.roundRect(-27, rootY + 4, 18, 26, 4); }, '#6b4532', '#2c1b12', -27, rootY + 4, -9, rootY + 30, { rim: '#c49678', rimWidth: 1.1 });
    ctx.strokeStyle = '#e6eff8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-22, rootY + 4);
    ctx.lineTo(-24, rootY - 6);
    ctx.moveTo(-16, rootY + 4);
    ctx.lineTo(-15, rootY - 5);
    ctx.stroke();

    // Right hip hanging chain links + detailed vintage skeleton key
    ctx.strokeStyle = 'rgba(220, 232, 245, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, rootY + 5);
    ctx.quadraticCurveTo(24 + skirtSway * 0.2, rootY + 30, 18 + skirtSway * 0.3, rootY + 54);
    ctx.stroke();
    // Skeleton key head + teeth
    const kx = 18 + skirtSway * 0.3;
    const ky = rootY + 58;
    ctx.strokeStyle = '#e8c474';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(kx, ky, 4.5, 0, Math.PI * 2);
    ctx.moveTo(kx, ky + 4.5);
    ctx.lineTo(kx, ky + 15);
    ctx.moveTo(kx, ky + 11);
    ctx.lineTo(kx + 4, ky + 11);
    ctx.moveTo(kx, ky + 14);
    ctx.lineTo(kx + 4, ky + 14);
    ctx.stroke();
  }

  // Hourglass tailored Victorian bodice with princess seams & subtle buttons
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(shX - 18, shY + 4);
      c.lineTo(shX + 20, shY + 6);
      c.quadraticCurveTo(19, (shY + rootY) * 0.55, 16, rootY + 2);
      c.lineTo(-16, rootY + 2);
      c.quadraticCurveTo(-18, (shY + rootY) * 0.55, shX - 18, shY + 4);
      c.closePath();
    },
    bodiceTop,
    bodiceBot,
    shX - 18,
    shY,
    20,
    rootY,
    { rim, rimWidth: 1.6, rimShiftX: -2 }
  );
  // Bodice seam & miniature golden buttons
  ctx.fillStyle = '#e2be74';
  for (let b = 0; b < 4; b++) {
    const t = 0.25 + b * 0.19;
    ctx.beginPath();
    ctx.arc(shX + (6 - shX) * t + 7, shY + (rootY - shY) * t, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Layered Victorian ruffled jabot / high lace collar
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(shX - 12, shY - 2);
      c.lineTo(shX + 14, shY - 1);
      c.lineTo(shX + 18, shY + 12);
      c.quadraticCurveTo(shX + 10, shY + 28, shX + 3, shY + 32);
      c.quadraticCurveTo(shX - 6, shY + 26, shX - 11, shY + 10);
      c.closePath();
    },
    laceCol,
    '#9aa9ba',
    shX - 12,
    shY - 2,
    shX + 18,
    shY + 32,
    { rim: '#ffffff', rimWidth: 1.1 }
  );
  // Tiny dark velvet cravat brooch at throat
  ctx.fillStyle = '#8c2230';
  ctx.beginPath();
  ctx.ellipse(shX + 4, shY + 10, 3.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Graceful neck + sculpted head & multi-layer chestnut wavy hair
  const headX = shX + Math.sin(headTilt) * 14 + 3;
  const headY = shY - 28;
  flatGrad(ctx, (c) => { c.rect(shX - 4.5, shY - 16, 10, 19); }, skinTop, skinBot, shX - 4.5, shY - 16, shX + 5.5, shY + 3);
  // Subtle chin shadow on neck
  ctx.fillStyle = 'rgba(70, 42, 34, 0.35)';
  ctx.beginPath();
  ctx.moveTo(shX - 4, shY - 15);
  ctx.lineTo(shX + 6, shY - 15);
  ctx.lineTo(shX + 6, shY - 9);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headTilt);

  // Hair Layer 1: Deep back volume shadow wave
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-6, -26);
      c.bezierCurveTo(-34, -22, -42 - hairWind * 0.4, 14, -30 - hairWind, 48);
      c.quadraticCurveTo(-18 - hairWind * 0.6, 56, -8 - hairWind * 0.3, 40);
      c.lineTo(6, 14);
      c.closePath();
    },
    hairMid,
    hairBot,
    -38,
    -26,
    8,
    54
  );

  // Hair Layer 2: Mid lush cascading curls behind shoulder
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-4, -25);
      c.bezierCurveTo(-28, -20, -34 - hairWind * 0.3, 12, -22 - hairWind * 0.8, 42);
      c.quadraticCurveTo(-10 - hairWind * 0.4, 46, -2, 26);
      c.closePath();
    },
    hairTop,
    hairMid,
    -34,
    -25,
    2,
    46,
    { rim: hairRim, rimWidth: 1.5 }
  );

  // Sculpted anime-editorial profile silhouette (refined forehead, delicate nose, lips hint, slender chin — no cartoon eyes)
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-12, -21);
      c.quadraticCurveTo(13, -23, 16, -6);
      c.lineTo(20.5, 2.5); // sculpted nose bridge & tip
      c.lineTo(16.5, 4.5);
      c.lineTo(17.5, 8.5); // subtle upper lip contour
      c.lineTo(15.5, 11);
      c.quadraticCurveTo(15.5, 17.5, 6.5, 21); // graceful chin
      c.quadraticCurveTo(-8, 21, -13.5, 8);
      c.closePath();
    },
    skinTop,
    skinBot,
    -14,
    -22,
    21,
    21,
    { rim: '#fff5ec', rimWidth: 1.5, rimShiftX: -1.6 }
  );

  // Hair Layer 3: Layered voluminous crown & multi-tuft bangs
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-18, -8);
      c.bezierCurveTo(-16, -34, 18, -35, 22, -10);
      c.lineTo(18, 2);
      c.lineTo(14, -7);
      c.lineTo(10, 5);
      c.lineTo(5, -6);
      c.lineTo(-1, 14); // side lock framing cheek
      c.lineTo(-6, -2);
      c.lineTo(-12, 22); // graceful ear-framing curl
      c.lineTo(-19, 8);
      c.closePath();
    },
    '#996a52',
    hairBot,
    -19,
    -35,
    22,
    22,
    { rim: hairRim, rimWidth: 1.6 }
  );

  // Glossy silk hair highlight ribbons & vintage silver hairpin
  ctx.strokeStyle = 'rgba(242, 210, 186, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-7, -24);
  ctx.quadraticCurveTo(6, -26, 15, -13);
  ctx.moveTo(-14, -14);
  ctx.quadraticCurveTo(-20, 4, -16, 26);
  ctx.stroke();

  ctx.strokeStyle = '#eef5ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-2, -14);
  ctx.stroke();
  ctx.restore();

  // Front arm: puffed Victorian shoulder sleeve -> fitted forearm sleeve -> white lace cuff -> detailed hand
  const [fElbX, fElbY] = limbEnd(shX + 4, shY + 10, frontArmA, 42);
  const [fHandX, fHandY] = limbEnd(fElbX, fElbY, frontForeA, 40);
  // Puffed shoulder cap
  flatGrad(ctx, (c) => { c.ellipse(shX + 5, shY + 14, 11, 13, frontArmA, 0, Math.PI * 2); }, dressTop, dressMid, shX - 6, shY + 1, shX + 16, shY + 27, { rim, rimWidth: 1.3 });
  flatGrad(ctx, limbPath(shX + 4, shY + 10, frontArmA, 42, 12.5, 8.5), dressTop, dressBot, shX - 8, shY + 8, fElbX + 14, fElbY + 10, { rim, rimWidth: 1.4 });
  // Fitted lower sleeve + wrist lace cuff
  const [fCuffX, fCuffY] = limbEnd(fElbX, fElbY, frontForeA, 32);
  flatGrad(ctx, limbPath(fElbX, fElbY, frontForeA, 32, 8.5, 7), dressMid, dressBot, fElbX - 6, fElbY, fCuffX + 6, fCuffY, { rim, rimWidth: 1.2 });
  flatGrad(ctx, limbPath(fCuffX, fCuffY, frontForeA, 8, 8.5, 7.5), laceCol, '#a4b2c2', fCuffX - 6, fCuffY - 6, fHandX + 6, fHandY + 6);
  drawDetailedHand(ctx, fHandX, fHandY, frontForeA - Math.PI * 0.5, skinTop, skinBot, hasRing);

  // Props in front hand
  if (pose === 'whistleBlow' || pose === 'empathyTake') {
    drawHeartLockWhistle(ctx, fHandX + 6, fHandY - 2, pose === 'empathyTake' ? 1 : 0.72);
  } else if (pose === 'holdClipboard') {
    ctx.save();
    ctx.translate(fHandX + 4, fHandY - 4);
    ctx.rotate(-0.3);
    flatGrad(ctx, (c) => { c.roundRect(-14, -20, 28, 36, 3); }, '#5c4030', '#2e1f17', -14, -20, 14, 16, { rim: '#c4a482', rimWidth: 1 });
    ctx.fillStyle = '#eef1f5';
    ctx.fillRect(-10, -14, 20, 26);
    ctx.fillStyle = 'rgba(40,50,65,0.45)';
    ctx.fillRect(-7, -9, 14, 2);
    ctx.fillRect(-7, -4, 11, 2);
    ctx.fillRect(-7, 1, 13, 2);
    ctx.restore();
  } else if (pose === 'holdArchive') {
    ctx.save();
    ctx.translate(fHandX + 6, fHandY);
    ctx.rotate(-0.15);
    flatGrad(ctx, (c) => { c.roundRect(-18, -24, 38, 48, 3); }, '#a88459', '#594228', -18, -24, 20, 24, { rim: '#f0d8a8', rimWidth: 1.4 });
    ctx.fillStyle = 'rgba(25, 18, 12, 0.55)';
    ctx.fillRect(-10, -10, 22, 4);
    ctx.fillRect(-10, -2, 16, 3);
    ctx.strokeStyle = '#d9b56c';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-14, -20, 30, 40);
    ctx.restore();
  } else if (pose === 'handEnvelope') {
    ctx.save();
    ctx.translate(fHandX + 10, fHandY - 2);
    ctx.rotate(-0.1);
    flatGrad(ctx, (c) => { c.rect(-19, -12, 38, 24); }, '#222630', '#0c0e14', -19, -12, 19, 12, { rim: '#9ca8ba', rimWidth: 1.2 });
    ctx.strokeStyle = 'rgba(160,175,195,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-19, -12);
    ctx.lineTo(0, 2);
    ctx.lineTo(19, -12);
    ctx.stroke();
    ctx.fillStyle = '#c81e2b';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 1, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  } else if (pose === 'cutRestraint') {
    const snip = Math.sin(easeOutCubic(clamp(progress * 2)) * Math.PI) * 0.25;
    ctx.save();
    ctx.translate(fHandX + 8, fHandY);
    ctx.strokeStyle = '#eef5ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(24, -10 + snip * 28);
    ctx.moveTo(-6, 0);
    ctx.lineTo(24, 10 - snip * 28);
    ctx.stroke();
    ctx.restore();
  }

  // Pain transfer cracks on Ada during empathyTake
  if (pose === 'empathyTake' && localFrame > 16) {
    const a = clamp((localFrame - 16) / 20);
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.85 * a})`;
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(shX + 4, shY + 12);
    ctx.lineTo(shX - 8, shY + 26);
    ctx.lineTo(shX + 2, shY + 38);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}
