import type { RigContext } from './index';
import { flatGrad, limbEnd, limbPath } from '../cel';
import { clamp } from '../math';

function drawGrappleUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  shootLen = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Leather gauntlet bracer + brass tension spool + steel rail
  flatGrad(ctx, (c) => { c.roundRect(-14, -7.5, 26, 15, 3); }, '#755847', '#2e1f17', -14, -7.5, 12, 7.5, { rim: '#d9bfa9', rimWidth: 1.1 });
  // Brass winch reel & rivets
  flatGrad(ctx, (c) => { c.arc(-2, 0, 5, 0, Math.PI * 2); }, '#f0cf82', '#8f6726', -7, -5, 3, 5);
  ctx.fillStyle = '#24180c';
  ctx.beginPath();
  ctx.arc(-2, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Articulated 3-prong barbed steel hook head
  ctx.strokeStyle = '#e6f0fa';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(26, 0);
  ctx.moveTo(24, 0);
  ctx.lineTo(16, -10);
  ctx.lineTo(13, -7);
  ctx.moveTo(24, 0);
  ctx.lineTo(16, 10);
  ctx.lineTo(13, 7);
  ctx.stroke();

  // Fired braided steel wire + glowing flying triple claw
  if (shootLen > 0) {
    ctx.strokeStyle = 'rgba(232, 242, 252, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(18 + shootLen, 0);
    ctx.stroke();

    ctx.save();
    ctx.translate(18 + shootLen, 0);
    ctx.strokeStyle = '#ffffff';
    ctx.shadowColor = '#ffd875';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.lineTo(10, 0);
    ctx.lineTo(-14, 12);
    ctx.moveTo(-10, 0);
    ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  }
  ctx.restore();
}

function drawBareFoot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  skinTop: string,
  skinBot: string,
  bandaged: boolean
): void {
  // Ankle linen wrap
  if (bandaged) {
    flatGrad(ctx, (c) => { c.rect(x - 6, y - 16, 12, 10); }, '#eef3f8', '#9ea9b8', x - 6, y - 16, x + 6, y - 6);
    ctx.strokeStyle = 'rgba(80,92,108,0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 12);
    ctx.lineTo(x + 6, y - 9);
    ctx.stroke();
  }
  // Sculpted bare foot arch & toes
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(x - 7, y - 5);
      c.quadraticCurveTo(x + 2, y - 6, x + 15, y);
      c.quadraticCurveTo(x + 18, y + 4, x + 13, y + 5.5);
      c.lineTo(x - 7, y + 5);
      c.closePath();
    },
    skinTop,
    skinBot,
    x - 7,
    y - 6,
    x + 17,
    y + 6
  );
}

export function drawEmil(rc: RigContext): void {
  const { ctx, actor, scene, frame, localFrame, progress } = rc;
  const variant = actor.variant ?? 'asylum';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight || '#cfe2f5';

  const breath = Math.sin(frame * 0.095 + 1.1) * 2.2;
  const walkCycle =
    pose === 'walk' || pose === 'walkAwayHold'
      ? Math.sin(frame * 0.22)
      : pose === 'runEscape'
        ? Math.sin(frame * 0.42)
        : 0;
  const strapWave = Math.sin(frame * 0.17) * 9 + (pose === 'runEscape' || pose === 'grappleLeap' ? 16 : 0);

  // Tattered asylum palette
  const tunicTop = variant === 'dogPit' ? '#7a838f' : '#b8c3cf';
  const tunicMid = variant === 'dogPit' ? '#525963' : '#8591a0';
  const tunicBot = variant === 'dogPit' ? '#323842' : '#4d5766';
  const pantTop = '#3e4756';
  const pantBot = '#171c26';
  const skinTop = '#f0d5c5';
  const skinBot = '#a8806c';
  const hairTop = '#2f3442';
  const hairBot = '#0b0d13';
  const strapTop = '#f2f5f9';
  const strapBot = '#9da8b8';

  const hasStraps = variant === 'asylum' || variant === 'dogPit';
  const hasGrapple = variant === 'free' || variant === 'manor';

  // ==================== BACK-VIEW POSE (Split Merge & Dawn Walk-Away) ====================
  if (pose === 'backView' || pose === 'walkAwayHold') {
    const step = pose === 'walkAwayHold' ? Math.sin(frame * 0.16 + 0.4) * 5.5 : 0;
    const bob = pose === 'walkAwayHold' ? Math.abs(Math.sin(frame * 0.16 + 0.4)) * 2.5 : 0;
    ctx.save();
    ctx.translate(0, -bob);

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 35, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Slim tattered asylum trousers + ankle wraps + bare feet
    flatGrad(ctx, (c) => { c.rect(-15, -138 + step * 0.4, 12, 130); }, pantTop, pantBot, -15, -138, -3, -8, { rim, rimWidth: 1.4 });
    flatGrad(ctx, (c) => { c.rect(4, -138 - step * 0.4, 12, 130); }, pantTop, pantBot, 4, -138, 16, -8, { rim, rimWidth: 1.4 });
    ctx.fillStyle = '#e5ecf4';
    ctx.fillRect(-15, -18 + step * 0.4, 12, 8);
    ctx.fillRect(4, -18 - step * 0.4, 12, 8);
    flatGrad(ctx, (c) => { c.ellipse(-9, -2, 8, 4, 0, 0, Math.PI * 2); }, skinTop, skinBot, -17, -6, -1, 2);
    flatGrad(ctx, (c) => { c.ellipse(10, -2, 8, 4, 0, 0, Math.PI * 2); }, skinTop, skinBot, 2, -6, 18, 2);

    // Sculpted asylum tunic back with ragged tattered hem & shoulder seams
    flatGrad(
      ctx,
      (c) => {
        c.moveTo(-27, -220);
        c.lineTo(27, -220);
        c.lineTo(21, -130);
        c.lineTo(10, -138);
        c.lineTo(0, -126);
        c.lineTo(-11, -137);
        c.lineTo(-22, -128);
        c.closePath();
      },
      tunicTop,
      tunicBot,
      -27,
      -220,
      27,
      -126,
      { rim, rimWidth: 1.6 }
    );
    // Cloth fold creases
    ctx.strokeStyle = 'rgba(20, 26, 36, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, -214);
    ctx.lineTo(-9, -138);
    ctx.moveTo(11, -214);
    ctx.lineTo(8, -138);
    ctx.stroke();

    // Heavy straitjacket buckle straps on back (asylum variant)
    if (hasStraps) {
      flatGrad(ctx, (c) => { c.moveTo(-24, -206); c.lineTo(22, -162); c.lineTo(18, -154); c.lineTo(-28, -198); c.closePath(); }, strapTop, strapBot, -28, -206, 22, -154);
      flatGrad(ctx, (c) => { c.moveTo(24, -206); c.lineTo(-22, -162); c.lineTo(-18, -154); c.lineTo(28, -198); c.closePath(); }, strapTop, strapBot, -22, -206, 28, -154);
      ctx.fillStyle = '#d4ae5c';
      ctx.fillRect(-5, -184, 10, 10);
    }

    // Arms + wrist grapple cuffs
    const leftOut = pose === 'walkAwayHold' ? -0.34 : -0.09;
    flatGrad(ctx, limbPath(-25, -212, leftOut, 82, 12.5, 8.5), skinTop, skinBot, -54, -212, -16, -130);
    flatGrad(ctx, limbPath(25, -212, 0.1, 82, 12.5, 8.5), skinTop, skinBot, 16, -212, 38, -130);

    // Messy layered black hair (back) + tilted white bandage + trailing bandage ribbon
    flatGrad(
      ctx,
      (c) => {
        c.moveTo(0, -278);
        c.bezierCurveTo(-28, -276, -30, -242, -22, -226);
        c.lineTo(-12, -234);
        c.lineTo(-4, -224);
        c.lineTo(5, -234);
        c.lineTo(16, -224);
        c.bezierCurveTo(30, -242, 28, -276, 0, -278);
        c.closePath();
      },
      hairTop,
      hairBot,
      -28,
      -278,
      28,
      -224,
      { rim: '#7b8fa8', rimWidth: 1.5 }
    );
    ctx.strokeStyle = '#eef4fa';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-23, -258);
    ctx.lineTo(23, -248);
    ctx.stroke();
    // Fluttering bandage knot tail
    ctx.strokeStyle = 'rgba(235, 242, 250, 0.85)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-18, -254);
    ctx.quadraticCurveTo(-30, -242, -34 + strapWave * 0.25, -226);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // ==================== SIDE / 3/4 CINEMATIC ACTING POSES ====================
  let hipY = -142;
  let torsoLean = 0.08;
  let headTilt = 0.08;
  let backArmA = -0.18;
  let backForeA = 0.1;
  let frontArmA = 0.22;
  let frontForeA = 0.35;
  let legLA = -0.08;
  let kneeLA = 0.1;
  let legRA = 0.1;
  let kneeRA = 0.06;
  let dropY = 0;
  let jitterX = 0;
  let jitterY = 0;

  if (pose === 'crouchCage' || pose === 'headacheCollapse') {
    dropY = 70;
    torsoLean = 0.45;
    headTilt = 0.55;
    legLA = 0.86;
    kneeLA = -1.1;
    legRA = 0.68;
    kneeRA = -0.95;
    frontArmA = 0.65;
    frontForeA = 2.0;
    backArmA = 0.55;
    backForeA = 1.85;
    if (pose === 'headacheCollapse') {
      jitterX = Math.sin(frame * 1.4) * 3;
      jitterY = Math.cos(frame * 1.9) * 2;
    }
  } else if (pose === 'electroStruggle') {
    dropY = 48;
    torsoLean = -0.22;
    headTilt = -0.35;
    jitterX = Math.sin(frame * 2.7) * 5;
    jitterY = Math.cos(frame * 3.1) * 3;
    frontArmA = 0.18;
    frontForeA = 0.65;
    backArmA = -0.12;
    backForeA = 0.55;
    legLA = 0.6;
    kneeLA = -0.45;
    legRA = 0.55;
    kneeRA = -0.4;
  } else if (pose === 'crouchSnarl') {
    dropY = 46;
    torsoLean = 0.42;
    headTilt = -0.1;
    legLA = 0.62;
    kneeLA = -0.58;
    legRA = -0.22;
    kneeRA = 0.15;
    frontArmA = 0.95;
    frontForeA = 0.65;
    backArmA = -0.35;
    backForeA = 0.2;
  } else if (pose === 'calmFreeze') {
    const t = clamp(localFrame / 28);
    dropY = 46 * (1 - t * 0.4);
    torsoLean = 0.42 * (1 - t * 0.6);
    headTilt = 0.28 * t;
    frontArmA = 0.95 * (1 - t * 0.75);
    frontForeA = 0.65 * (1 - t * 0.5);
  } else if (pose === 'kneelClutch' || pose === 'soothed' || pose === 'tendWound') {
    dropY = 52;
    torsoLean = 0.22;
    headTilt = pose === 'tendWound' ? 0.16 : 0.34;
    legLA = 0.82;
    kneeLA = -1.25;
    legRA = -0.18;
    kneeRA = 0.92;
    frontArmA = 0.88;
    frontForeA = pose === 'tendWound' ? 1.15 : 1.05;
    backArmA = 0.68;
    backForeA = 0.95;
  } else if (pose === 'runEscape') {
    torsoLean = 0.28;
    headTilt = 0.08;
    legLA = walkCycle * 0.62;
    kneeLA = Math.max(0, -walkCycle) * 0.45;
    legRA = -walkCycle * 0.62;
    kneeRA = Math.max(0, walkCycle) * 0.45;
    frontArmA = -walkCycle * 0.45 + 0.2;
    frontForeA = 0.75;
    backArmA = walkCycle * 0.45 - 0.1;
    backForeA = 0.5;
  } else if (pose === 'anxiousShrink') {
    const turn = clamp((localFrame - 35) / 25);
    torsoLean = 0.22 - turn * 0.14;
    headTilt = 0.32 - turn * 0.35;
    frontArmA = 0.35;
    frontForeA = 1.45 - turn * 0.6;
  } else if (pose === 'grappleDash' || pose === 'grappleLeap') {
    torsoLean = 0.44;
    headTilt = -0.12;
    frontArmA = 1.35;
    frontForeA = 1.42;
    backArmA = -0.65;
    backForeA = -0.4;
    legLA = -0.52;
    kneeLA = -0.35;
    legRA = 0.42;
    kneeRA = -0.75;
    if (pose === 'grappleLeap') {
      dropY = -Math.sin(clamp(progress) * Math.PI) * 140;
    }
  } else if (pose === 'recoilMemory') {
    torsoLean = -0.18;
    headTilt = -0.25;
    frontArmA = 0.95;
    frontForeA = 1.65;
    backArmA = -0.35;
    backForeA = 0.6;
    jitterX = Math.sin(frame * 1.8) * 3.5;
  } else if (pose === 'injuredKneel') {
    dropY = 52;
    torsoLean = 0.3;
    headTilt = 0.38;
    legLA = 0.82;
    kneeLA = -1.25;
    legRA = -0.18;
    kneeRA = 0.92;
    frontArmA = 0.35;
    frontForeA = 1.25;
    backArmA = 0.25;
    backForeA = 0.15;
  }

  ctx.save();
  ctx.translate(jitterX, jitterY);

  // Ground shadow
  if (pose !== 'grappleLeap') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 42, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const rootY = hipY + dropY + breath * 0.45;
  const shX = Math.sin(torsoLean) * 80;
  const shY = rootY - Math.cos(torsoLean) * 80;

  // Back leg + tattered trouser cuff + bare foot
  const [bKneeX, bKneeY] = limbEnd(-4, rootY + 6, legLA, 68);
  const [bFootX, bFootY] = limbEnd(bKneeX, bKneeY, legLA + kneeLA, 66);
  flatGrad(ctx, limbPath(-4, rootY + 6, legLA, 68, 16.5, 12.5), pantBot, '#10141c', -16, rootY, bKneeX + 12, bKneeY);
  flatGrad(ctx, limbPath(bKneeX, bKneeY, legLA + kneeLA, 66, 12.5, 8.5), pantBot, '#10141c', bKneeX, bKneeY, bFootX, bFootY);
  drawBareFoot(ctx, bFootX, bFootY, skinBot, '#785846', false);

  // Back arm + grapple cuff if free/manor
  const [bElbX, bElbY] = limbEnd(shX - 5, shY + 9, backArmA, 44);
  const [bHandX, bHandY] = limbEnd(bElbX, bElbY, backForeA, 40);
  flatGrad(ctx, limbPath(shX - 5, shY + 9, backArmA, 44, 13, 9.5), skinBot, '#7c5a48', shX - 18, shY, bElbX + 12, bElbY);
  flatGrad(ctx, limbPath(bElbX, bElbY, backForeA, 40, 9.5, 7.5), skinBot, '#7c5a48', bElbX, bElbY, bHandX, bHandY);

  // Front leg + knee patch + bare foot + ankle bandage
  const [fKneeX, fKneeY] = limbEnd(6, rootY + 6, legRA, 68);
  const [fFootX, fFootY] = limbEnd(fKneeX, fKneeY, legRA + kneeRA, 66);
  flatGrad(ctx, limbPath(6, rootY + 6, legRA, 68, 17.5, 13), pantTop, pantBot, -6, rootY, fKneeX + 14, fKneeY, { rim, rimWidth: 1.6 });
  flatGrad(ctx, limbPath(fKneeX, fKneeY, legRA + kneeRA, 66, 13, 8.5), pantTop, pantBot, fKneeX - 6, fKneeY, fFootX + 10, fFootY, { rim, rimWidth: 1.6 });
  // Subtle knee linen wrap
  ctx.fillStyle = 'rgba(228, 236, 245, 0.72)';
  ctx.fillRect(fKneeX - 7, fKneeY - 5, 14, 8);
  drawBareFoot(ctx, fFootX, fFootY, skinTop, skinBot, true);

  // Iron ankle shackle & dragging broken chain (dogPit variant!)
  if (variant === 'dogPit') {
    ctx.strokeStyle = '#9aa8b8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(fFootX, fFootY - 6, 7, 0, Math.PI * 2);
    ctx.moveTo(fFootX - 6, fFootY - 4);
    ctx.quadraticCurveTo(fFootX - 38, fFootY + 12, fFootX - 64, fFootY + 3);
    ctx.stroke();
  }

  // Torn sculpted asylum tunic with collar notch, chest seam & frayed jagged lower hem
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(shX - 21, shY + 2);
      c.lineTo(shX + 23, shY + 5);
      c.quadraticCurveTo(21, (shY + rootY) * 0.55, 19, rootY + 14);
      c.lineTo(11, rootY + 6);
      c.lineTo(3, rootY + 18);
      c.lineTo(-6, rootY + 7);
      c.lineTo(-14, rootY + 17);
      c.lineTo(-21, rootY + 5);
      c.closePath();
    },
    tunicTop,
    tunicBot,
    shX - 21,
    shY,
    23,
    rootY + 18,
    { rim, rimWidth: 1.7, rimShiftX: -2 }
  );
  // Subtle torn neckline exposing collarbone
  flatGrad(ctx, (c) => { c.moveTo(shX - 6, shY + 2); c.lineTo(shX + 14, shY + 4); c.lineTo(shX + 5, shY + 18); c.closePath(); }, skinTop, skinBot, shX - 6, shY + 2, shX + 14, shY + 18);
  // Cloth folds & worn asylum chest stripe
  ctx.strokeStyle = 'rgba(20, 28, 38, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(shX - 6, shY + 18);
  ctx.lineTo(-4, rootY + 8);
  ctx.moveTo(shX + 8, shY + 22);
  ctx.lineTo(10, rootY + 9);
  ctx.stroke();

  // Heavy multi-layer asylum straitjacket straps with brass D-rings & buckles
  if (hasStraps) {
    flatGrad(
      ctx,
      (c) => {
        c.moveTo(shX - 19, shY + 15);
        c.lineTo(shX + 21, shY + 41);
        c.lineTo(shX + 19, shY + 52);
        c.lineTo(shX - 21, shY + 26);
        c.closePath();
      },
      strapTop,
      strapBot,
      shX - 21,
      shY + 15,
      shX + 21,
      shY + 52,
      { rim: '#ffffff', rimWidth: 1.1 }
    );
    flatGrad(
      ctx,
      (c) => {
        c.moveTo(shX + 21, shY + 13);
        c.lineTo(shX - 19, shY + 47);
        c.lineTo(shX - 17, shY + 58);
        c.lineTo(shX + 23, shY + 24);
        c.closePath();
      },
      strapTop,
      strapBot,
      shX - 19,
      shY + 13,
      shX + 23,
      shY + 58,
      { rim: '#ffffff', rimWidth: 1.1 }
    );
    // Horizontal waist restraint cinch + brass buckle frame
    flatGrad(ctx, (c) => { c.rect(-18, rootY - 8, 37, 9); }, strapTop, strapBot, -18, rootY - 8, 19, rootY + 1);
    ctx.strokeStyle = '#e2be68';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(shX - 3, shY + 30, 10, 10);
    ctx.strokeRect(2, rootY - 8, 9, 9);
  }

  // Flowing cut restraint strap ribbons trailing in the wind (free / manor)
  if (hasGrapple) {
    ctx.strokeStyle = 'rgba(232, 240, 248, 0.82)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-14, rootY - 4);
    ctx.quadraticCurveTo(-36, rootY + 16 + strapWave, -52, rootY + 38 - strapWave * 0.4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200, 212, 226, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, rootY - 12);
    ctx.quadraticCurveTo(-28, rootY + 6 + strapWave * 0.7, -42, rootY + 24);
    ctx.stroke();
  }

  // Sculpted neck & refined side-profile head + multi-wrap forehead bandage + windswept layered black hair
  const headX = shX + Math.sin(headTilt) * 14 + 4;
  const headY = shY - 27;
  flatGrad(ctx, (c) => { c.rect(shX - 4.5, shY - 15, 10, 19); }, skinTop, skinBot, shX - 4.5, shY - 15, shX + 5.5, shY + 4);

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headTilt);

  // Back messy hair spikes
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-10, -24);
      c.lineTo(-26, -12);
      c.lineTo(-21, -4);
      c.lineTo(-29, 8);
      c.lineTo(-18, 12);
      c.lineTo(-22, 22);
      c.lineTo(-8, 14);
      c.closePath();
    },
    '#202430',
    hairBot,
    -29,
    -24,
    -8,
    22
  );

  // Sculpted anime-editorial male profile (brow ridge, sharp nose, clean jawline)
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-14, -21);
      c.quadraticCurveTo(14, -23, 16, -5);
      c.lineTo(21.5, 3.5);
      c.lineTo(17, 6);
      c.lineTo(17.5, 9.5);
      c.lineTo(15, 12);
      c.quadraticCurveTo(15, 18.5, 6, 21.5);
      c.quadraticCurveTo(-11, 21, -15, 6);
      c.closePath();
    },
    skinTop,
    skinBot,
    -15,
    -22,
    22,
    22,
    { rim: '#fae4d7', rimWidth: 1.5, rimShiftX: -1.6 }
  );

  // Multi-wrap white gauze forehead bandage + faint crimson scar edge + trailing knot tail
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-19, -15);
      c.lineTo(19, -8);
      c.lineTo(17, 2);
      c.lineTo(-20, -4);
      c.closePath();
    },
    '#f4f7fb',
    '#adb8c7',
    -20,
    -15,
    19,
    2,
    { rim: '#ffffff', rimWidth: 1 }
  );
  // Overlapping bandage wrap fold line + tiny crimson stain accent
  ctx.strokeStyle = 'rgba(110, 125, 145, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.lineTo(18, -3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(195, 42, 54, 0.55)';
  ctx.beginPath();
  ctx.ellipse(9, -3, 3.5, 1.8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Fluttering bandage tail behind head
  ctx.strokeStyle = 'rgba(235, 242, 250, 0.85)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-19, -9);
  ctx.quadraticCurveTo(-30, -4, -36 - strapWave * 0.2, 10 + strapWave * 0.25);
  ctx.stroke();

  // Sharp windswept layered jet-black anime bangs (6 sculpted locks + cool blue specular rim!)
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-23, 5);
      c.bezierCurveTo(-29, -24, 0, -36, 22, -17);
      c.lineTo(27, -4);
      c.lineTo(18, -10);
      c.lineTo(16, 4);
      c.lineTo(10, -8);
      c.lineTo(5, 7);
      c.lineTo(-1, -7);
      c.lineTo(-7, 9);
      c.lineTo(-13, -5);
      c.lineTo(-19, 15);
      c.closePath();
    },
    hairTop,
    hairBot,
    -28,
    -36,
    27,
    15,
    { rim: '#869db8', rimWidth: 1.6 }
  );
  // Crisp anime hair highlight wisps
  ctx.strokeStyle = 'rgba(170, 198, 228, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10, -25);
  ctx.quadraticCurveTo(4, -27, 16, -15);
  ctx.moveTo(-18, -14);
  ctx.quadraticCurveTo(-12, -18, -4, -14);
  ctx.stroke();
  ctx.restore();

  // Front arm: torn short asylum sleeve + muscular slender forearm + multi-wrap linen bandage + grapple gauntlet
  const [fElbX, fElbY] = limbEnd(shX + 5, shY + 10, frontArmA, 44);
  const [fHandX, fHandY] = limbEnd(fElbX, fElbY, frontForeA, 42);
  const [fSleeveX, fSleeveY] = limbEnd(shX + 5, shY + 10, frontArmA, 22);
  flatGrad(ctx, limbPath(shX + 5, shY + 10, frontArmA, 44, 13.5, 9.5), skinTop, skinBot, shX - 6, shY + 8, fElbX + 14, fElbY + 10, { rim, rimWidth: 1.4 });
  flatGrad(ctx, limbPath(shX + 5, shY + 10, frontArmA, 22, 15.5, 13), tunicMid, tunicBot, shX - 8, shY + 6, fSleeveX + 12, fSleeveY + 8);
  flatGrad(ctx, limbPath(fElbX, fElbY, frontForeA, 42, 9.5, 7.5), skinTop, skinBot, fElbX - 6, fElbY, fHandX + 8, fHandY);

  // Overlapping forearm bandage wraps
  const mx = (fElbX + fHandX) * 0.5;
  const my = (fElbY + fHandY) * 0.5;
  ctx.strokeStyle = '#eef4fa';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(mx - 6, my - 5);
  ctx.lineTo(mx + 6, my + 2);
  ctx.moveTo(mx - 4, my + 3);
  ctx.lineTo(mx + 7, my + 9);
  ctx.stroke();

  // Articulated wrist grapple launcher
  if (hasGrapple) {
    const shoot =
      pose === 'grappleDash' || pose === 'grappleLeap'
        ? Math.sin(clamp(progress * 1.4) * Math.PI) * 280
        : 0;
    drawGrappleUnit(ctx, fHandX, fHandY, frontForeA - Math.PI * 0.5, shoot);
  }

  // Glinting matching silver ring
  if (variant === 'free' || variant === 'manor') {
    ctx.fillStyle = '#fff9e6';
    ctx.shadowColor = '#ffd875';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(fHandX + 2, fHandY + 1, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Glowing crimson pain cracks on Emil when injuredKneel (draining away during Empathy!)
  if (pose === 'injuredKneel') {
    const fade = 1 - clamp((localFrame - 16) / 36);
    if (fade > 0.02) {
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.88 * fade})`;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(shX, shY + 18);
      ctx.lineTo(shX + 14, shY + 34);
      ctx.lineTo(shX - 4, shY + 52);
      ctx.moveTo(shX + 10, shY + 26);
      ctx.lineTo(shX + 24, shY + 20);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  ctx.restore();
}
