import type { RigContext } from './index';

interface SylvanasPalette {
  cloakBase: string;
  cloakShadow: string;
  cloakInner: string;
  armorBase: string;
  armorMid: string;
  armorShadow: string;
  trimMetal: string;
  trimShadow: string;
  skinBase: string;
  skinShadow: string;
  hairBase: string;
  hairShadow: string;
  eyeGlow: string;
  lipColor: string;
  bowBone: string;
  bowShadow: string;
  bowGlow: string;
}

function getPalette(variant: string | undefined, accent: string): SylvanasPalette {
  if (variant === 'ranger') {
    return {
      cloakBase: '#8c1d27',
      cloakShadow: '#4d0d14',
      cloakInner: '#29060a',
      armorBase: '#245242',
      armorMid: '#1a3d31',
      armorShadow: '#0f241d',
      trimMetal: '#e0b94b',
      trimShadow: '#8f6f1d',
      skinBase: '#f2cfb2',
      skinShadow: '#c79777',
      hairBase: '#f2cf72',
      hairShadow: '#b88e32',
      eyeGlow: '#4fd8ff',
      lipColor: '#b35c64',
      bowBone: '#cfa030',
      bowShadow: '#78560f',
      bowGlow: '#ffd15c',
    };
  }
  if (variant === 'banshee') {
    return {
      cloakBase: '#2b194d',
      cloakShadow: '#160b2b',
      cloakInner: '#0c051a',
      armorBase: '#37285e',
      armorMid: '#281c47',
      armorShadow: '#170f2b',
      trimMetal: '#a5b4fc',
      trimShadow: '#555e8a',
      skinBase: '#b8bad9',
      skinShadow: '#73769e',
      hairBase: '#dce0f5',
      hairShadow: '#8c93b8',
      eyeGlow: '#ff2a5f',
      lipColor: '#4c265e',
      bowBone: '#d6d3d1',
      bowShadow: '#57534e',
      bowGlow: accent,
    };
  }
  if (variant === 'redeemed') {
    return {
      cloakBase: '#232836',
      cloakShadow: '#141824',
      cloakInner: '#0b0e17',
      armorBase: '#2b3140',
      armorMid: '#1f2430',
      armorShadow: '#131722',
      trimMetal: '#8b95a8',
      trimShadow: '#495264',
      skinBase: '#cbd3e3',
      skinShadow: '#8c95ab',
      hairBase: '#dfe5f2',
      hairShadow: '#9aa3b8',
      eyeGlow: '#56b8ff',
      lipColor: '#8f6978',
      bowBone: '#9aa5b8',
      bowShadow: '#495264',
      bowGlow: '#7dd3fc',
    };
  }
  // darkLady (Legion / BfA / Shadowlands)
  return {
    cloakBase: '#241733',
    cloakShadow: '#120a1c',
    cloakInner: '#08040d',
    armorBase: '#2c3142',
    armorMid: '#1f2330',
    armorShadow: '#12151f',
    trimMetal: '#9aa5b8',
    trimShadow: '#4e5666',
    skinBase: '#919bb0',
    skinShadow: '#596378',
    hairBase: '#dce1eb',
    hairShadow: '#8892a6',
    eyeGlow: '#ff294d',
    lipColor: '#3a2242',
    bowBone: '#d4cec4',
    bowShadow: '#5e584f',
    bowGlow: accent,
  };
}

const SEAM_STROKE = '#090b12';

function drawBackQuiver(
  ctx: CanvasRenderingContext2D,
  pal: SylvanasPalette,
  rim: string
): void {
  ctx.save();
  ctx.translate(-38, -118);
  ctx.rotate(-0.46);

  ctx.beginPath();
  ctx.moveTo(-13, -44);
  ctx.lineTo(13, -44);
  ctx.lineTo(9, 70);
  ctx.lineTo(-9, 70);
  ctx.closePath();
  ctx.fillStyle = pal.armorShadow;
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Metal rim band
  ctx.fillStyle = pal.trimMetal;
  ctx.fillRect(-13, -44, 26, 8);

  // Fletched arrows
  for (const ax of [-7, 0, 7]) {
    ctx.strokeStyle = pal.trimMetal;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, -44);
    ctx.lineTo(ax, -78);
    ctx.stroke();

    ctx.fillStyle = pal.bowGlow;
    ctx.beginPath();
    ctx.moveTo(ax, -84);
    ctx.lineTo(ax - 4, -70);
    ctx.lineTo(ax + 4, -70);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawOrnateBoneBow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  isAiming: boolean,
  pal: SylvanasPalette,
  rim: string,
  localFrame: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Upper & lower sculpted bone/chitin limbs
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(1, dir);
    ctx.beginPath();
    ctx.moveTo(8, 18);
    ctx.bezierCurveTo(38, 48, 46, 82, 22, 118);
    ctx.quadraticCurveTo(6, 146, -12, 166);
    ctx.quadraticCurveTo(18, 122, 18, 76);
    ctx.quadraticCurveTo(22, 42, 0, 16);
    ctx.closePath();
    ctx.fillStyle = pal.bowBone;
    ctx.fill();

    // Inner cel shadow
    ctx.beginPath();
    ctx.moveTo(8, 18);
    ctx.quadraticCurveTo(30, 58, 18, 108);
    ctx.lineTo(12, 108);
    ctx.quadraticCurveTo(18, 56, 0, 16);
    ctx.closePath();
    ctx.fillStyle = pal.bowShadow;
    ctx.fill();

    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Metal bracket + glowing energy vein
    ctx.fillStyle = pal.armorBase;
    ctx.fillRect(10, 56, 15, 10);
    ctx.strokeStyle = pal.bowGlow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(15, 28);
    ctx.quadraticCurveTo(31, 74, 8, 138);
    ctx.stroke();
    ctx.restore();
  }

  // Grip riser
  ctx.fillStyle = pal.armorShadow;
  ctx.fillRect(-1, -22, 13, 44);
  ctx.strokeStyle = SEAM_STROKE;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-1, -22, 13, 44);

  // Glowing bowstring
  const pullX = isAiming ? -54 - Math.sin(localFrame * 0.16) * 4 : -14;
  ctx.save();
  ctx.strokeStyle = pal.bowGlow;
  ctx.shadowColor = pal.bowGlow;
  ctx.shadowBlur = 16;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, -162);
  ctx.lineTo(pullX, 0);
  ctx.lineTo(-10, 162);
  ctx.stroke();

  if (isAiming) {
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(pullX, 0);
    ctx.lineTo(96, 0);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(116, 0);
    ctx.lineTo(86, -9);
    ctx.lineTo(93, 0);
    ctx.lineTo(86, 9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

function drawArmGauntlet(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  hx: number,
  hy: number,
  pal: SylvanasPalette,
  rim: string
): void {
  // Upper arm
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = pal.armorShadow;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  // Forearm gauntlet
  ctx.strokeStyle = pal.armorBase;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  // Directional rim highlight on forearm
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ex - 4, ey - 4);
  ctx.lineTo(hx - 3, hy - 3);
  ctx.stroke();

  // Sharp elbow fin
  const angle = Math.atan2(ey - sy, ex - sx);
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-28, -2);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fillStyle = pal.trimMetal;
  ctx.fill();
  ctx.strokeStyle = SEAM_STROKE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Armored hand/fist
  ctx.beginPath();
  ctx.arc(hx, hy, 9, 0, Math.PI * 2);
  ctx.fillStyle = pal.armorMid;
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

export function drawSylvanas({ ctx, actor, scene, localFrame, progress }: RigContext): void {
  const rim = scene.theme.rimLight;
  const accent = scene.theme.accentGlow;
  const variant = actor.variant ?? 'darkLady';
  const pose = actor.pose ?? 'idle';
  const isBanshee = variant === 'banshee';
  const isRedeemed = variant === 'redeemed';
  const isAiming = pose === 'aim' || pose === 'leapAim';
  const isCommand = pose === 'command';
  const pal = getPalette(variant, accent);

  let hover = isBanshee
    ? Math.sin(localFrame * 0.1) * 10 - 14
    : Math.sin(localFrame * 0.11) * 3;
  let tiltRot = 0;

  if (pose === 'leapAim') {
    hover = -35 - Math.sin(progress * Math.PI) * 70;
    tiltRot = 0.12;
  } else if (pose === 'kneelWounded') {
    hover = 68;
  } else if (pose === 'backSpreadFall') {
    const fallT = Math.max(0, (progress - 0.35) / 0.65);
    hover = fallT * fallT * 360;
    tiltRot = fallT * -0.45;
  } else if (pose === 'walkAbyss') {
    const walkStep = Math.sin(localFrame * 0.16) * 6;
    const dropT = Math.max(0, (progress - 0.7) / 0.3);
    hover = walkStep + dropT * dropT * 320;
  }

  const capeSway = Math.sin(localFrame * 0.085) * 16 + (pose === 'backSpreadFall' ? -40 : 0);

  ctx.save();
  ctx.translate(0, hover);
  if (tiltRot !== 0) {
    ctx.rotate(tiltRot);
  }

  // 0. Banshee spectral smoke wisps behind silhouette
  if (isBanshee) {
    for (let i = -2; i <= 2; i++) {
      const wave = Math.sin(localFrame * 0.12 + i * 1.3) * 18;
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 10 - Math.abs(i) * 2;
      ctx.lineCap = 'round';
      ctx.shadowColor = accent;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(i * 28, -90);
      ctx.quadraticCurveTo(i * 44 + wave, 35, i * 56 - wave, 210);
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 0.92;
  }

  // 1. Back Quiver (omitted when redeemed / unarmored)
  if (!isRedeemed && pose !== 'walkAbyss') {
    drawBackQuiver(ctx, pal, rim);
  }

  // 2. Layered Tattered Cloak (with subtle outer rim only)
  ctx.beginPath();
  ctx.moveTo(-62, -142);
  ctx.lineTo(62, -142);
  ctx.quadraticCurveTo(106 + capeSway * 0.5, 40, 134 + capeSway, 196);
  ctx.lineTo(86 + capeSway * 0.7, 168);
  ctx.lineTo(44 + capeSway * 0.5, 208);
  ctx.lineTo(0 + capeSway * 0.4, 180);
  ctx.lineTo(-48 + capeSway * 0.5, 210);
  ctx.lineTo(-88 + capeSway * 0.7, 172);
  ctx.lineTo(-126 + capeSway, 200);
  ctx.quadraticCurveTo(-98 + capeSway * 0.5, 40, -62, -142);
  ctx.closePath();
  ctx.fillStyle = pal.cloakBase;
  ctx.fill();

  // Cloak deep shadow fold
  ctx.beginPath();
  ctx.moveTo(0, -142);
  ctx.lineTo(62, -142);
  ctx.quadraticCurveTo(106 + capeSway * 0.5, 40, 134 + capeSway, 196);
  ctx.lineTo(44 + capeSway * 0.5, 208);
  ctx.lineTo(0, 180);
  ctx.closePath();
  ctx.fillStyle = pal.cloakShadow;
  ctx.fill();

  ctx.strokeStyle = rim + 'aa';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // 3. Sculpted Legs & Thigh-High Armored Boots (asymmetrical heroic stance)
  const legSpecs = [
    { dir: -1, hipX: -16, kneeX: -24, footX: -32 },
    { dir: 1, hipX: 16, kneeX: 25, footX: 34 },
  ];
  for (const leg of legSpecs) {
    ctx.beginPath();
    ctx.moveTo(leg.hipX - 13, 24);
    ctx.quadraticCurveTo(leg.kneeX - 15, 96, leg.footX - 11, 192);
    ctx.lineTo(leg.footX + 12, 196);
    ctx.quadraticCurveTo(leg.kneeX + 14, 96, leg.hipX + 14, 24);
    ctx.closePath();
    ctx.fillStyle = leg.dir === 1 ? pal.armorShadow : pal.armorBase;
    ctx.fill();
    ctx.strokeStyle = SEAM_STROKE;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Thigh cuff & sculpted knee guard
    ctx.beginPath();
    ctx.moveTo(leg.kneeX - 13, 94);
    ctx.lineTo(leg.kneeX, 80);
    ctx.lineTo(leg.kneeX + 13, 94);
    ctx.lineTo(leg.kneeX + 9, 118);
    ctx.lineTo(leg.kneeX, 124);
    ctx.lineTo(leg.kneeX - 9, 118);
    ctx.closePath();
    ctx.fillStyle = pal.trimMetal;
    ctx.fill();
    ctx.strokeStyle = SEAM_STROKE;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // 4. Split Waist Tabard & Hip Armor Tassets
  ctx.beginPath();
  ctx.moveTo(-22, 22);
  ctx.lineTo(22, 22);
  ctx.lineTo(30, 118);
  ctx.lineTo(0, 134);
  ctx.lineTo(-30, 118);
  ctx.closePath();
  ctx.fillStyle = pal.cloakBase;
  ctx.fill();
  ctx.strokeStyle = pal.trimShadow;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(22, 14);
    ctx.lineTo(50, 22);
    ctx.lineTo(54, 72);
    ctx.lineTo(24, 62);
    ctx.closePath();
    ctx.fillStyle = dir === 1 ? pal.armorShadow : pal.armorMid;
    ctx.fill();
    ctx.strokeStyle = SEAM_STROKE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  // 5. Sculpted Corset-Cuirass Torso (hourglass curves + dark seams + directional rim)
  ctx.beginPath();
  ctx.moveTo(-46, -138);
  ctx.quadraticCurveTo(0, -148, 46, -138);
  ctx.bezierCurveTo(44, -95, 28, -56, 26, -24);
  ctx.quadraticCurveTo(36, 4, 42, 26);
  ctx.lineTo(0, 38);
  ctx.lineTo(-42, 26);
  ctx.quadraticCurveTo(-36, 4, -26, -24);
  ctx.bezierCurveTo(-28, -56, -44, -95, -46, -138);
  ctx.closePath();
  ctx.fillStyle = pal.armorBase;
  ctx.fill();

  // Cel shadow plane on right side
  ctx.beginPath();
  ctx.moveTo(4, -142);
  ctx.lineTo(46, -138);
  ctx.bezierCurveTo(44, -95, 28, -56, 26, -24);
  ctx.quadraticCurveTo(36, 4, 42, 26);
  ctx.lineTo(0, 38);
  ctx.lineTo(4, -142);
  ctx.closePath();
  ctx.fillStyle = pal.armorShadow;
  ctx.fill();

  ctx.strokeStyle = SEAM_STROKE;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Directional rim highlight on left torso edge
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-45, -136);
  ctx.bezierCurveTo(-43, -95, -27, -56, -25, -24);
  ctx.stroke();

  // Gorget collar & corset filigree
  ctx.strokeStyle = pal.trimMetal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, -134);
  ctx.quadraticCurveTo(0, -118, 26, -134);
  ctx.stroke();
  for (const ry of [-76, -56, -36]) {
    ctx.beginPath();
    ctx.moveTo(-20, ry);
    ctx.quadraticCurveTo(0, ry + 5, 20, ry);
    ctx.stroke();
  }

  // Winged belt buckle
  ctx.fillStyle = pal.trimMetal;
  ctx.beginPath();
  ctx.moveTo(-28, -10);
  ctx.lineTo(0, -2);
  ctx.lineTo(28, -10);
  ctx.lineTo(16, 10);
  ctx.lineTo(0, 18);
  ctx.lineTo(-16, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = SEAM_STROKE;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Glowing chest gem
  ctx.save();
  ctx.fillStyle = pal.bowGlow;
  ctx.shadowColor = pal.bowGlow;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(0, -116);
  ctx.lineTo(9, -100);
  ctx.lineTo(0, -84);
  ctx.lineTo(-9, -100);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 6. Articulated Arms & Gauntlets (behind pauldrons, in front of torso)
  if (isCommand) {
    drawArmGauntlet(ctx, -44, -124, -84, -84, -102, -134, pal, rim);
    drawArmGauntlet(ctx, 44, -124, 68, -74, 74, -30, pal, rim);
  } else if (isAiming) {
    drawArmGauntlet(ctx, -44, -124, -64, -84, 34, -70, pal, rim);
    drawArmGauntlet(ctx, 44, -124, 66, -96, 84, -70, pal, rim);
  } else {
    drawArmGauntlet(ctx, -44, -124, -64, -72, -58, -18, pal, rim);
    drawArmGauntlet(ctx, 44, -124, 68, -74, 74, -30, pal, rim);
  }

  // 7. Layered Spiked/Winged Gothic Pauldrons (3-tier sculpted plates)
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);

    // Lower feathered sub-plate
    ctx.beginPath();
    ctx.moveTo(38, -114);
    ctx.lineTo(98, -112);
    ctx.lineTo(82, -84);
    ctx.lineTo(42, -90);
    ctx.closePath();
    ctx.fillStyle = pal.trimShadow;
    ctx.fill();
    ctx.strokeStyle = SEAM_STROKE;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Main curved pauldron plate
    ctx.beginPath();
    ctx.moveTo(26, -142);
    ctx.quadraticCurveTo(68, -172, 108, -148);
    ctx.quadraticCurveTo(98, -116, 44, -106);
    ctx.closePath();
    ctx.fillStyle = dir === 1 ? pal.armorShadow : pal.armorBase;
    ctx.fill();
    ctx.strokeStyle = SEAM_STROKE;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top ridge spike & highlight
    ctx.beginPath();
    ctx.moveTo(32, -144);
    ctx.lineTo(74, -176);
    ctx.lineTo(86, -148);
    ctx.closePath();
    ctx.fillStyle = pal.trimMetal;
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // 8. Head, Shadowed Cowl Hood, Diadem, Swept Ears, Hair & Fierce Eyes
  ctx.save();
  ctx.translate(0, -182);

  // Outer cowl hood with pointed peak
  ctx.beginPath();
  ctx.moveTo(-42, 30);
  ctx.quadraticCurveTo(-50, -32, -8, -56);
  ctx.lineTo(0, -66);
  ctx.lineTo(8, -56);
  ctx.quadraticCurveTo(50, -32, 42, 30);
  ctx.lineTo(24, 36);
  ctx.lineTo(-24, 36);
  ctx.closePath();
  ctx.fillStyle = pal.cloakBase;
  ctx.fill();
  ctx.strokeStyle = rim + 'cc';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Deep shadow inside hood
  ctx.beginPath();
  ctx.moveTo(-29, 26);
  ctx.quadraticCurveTo(-32, -28, 0, -40);
  ctx.quadraticCurveTo(32, -28, 29, 26);
  ctx.closePath();
  ctx.fillStyle = pal.cloakInner;
  ctx.fill();

  // Long curved high-elf ears
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(20, -4);
    ctx.quadraticCurveTo(48, -16, 76, -28);
    ctx.quadraticCurveTo(50, -4, 24, 8);
    ctx.closePath();
    ctx.fillStyle = pal.skinBase;
    ctx.fill();
    ctx.strokeStyle = SEAM_STROKE;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  // Multi-strand hair locks cascading over shoulders
  ctx.fillStyle = pal.hairBase;
  ctx.beginPath();
  ctx.moveTo(-22, -16);
  ctx.quadraticCurveTo(-34, 18, -32, 54);
  ctx.lineTo(-14, 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.hairShadow;
  ctx.beginPath();
  ctx.moveTo(22, -16);
  ctx.quadraticCurveTo(34, 18, 32, 54);
  ctx.lineTo(14, 38);
  ctx.closePath();
  ctx.fill();

  // Smooth sculpted elven jawline
  ctx.beginPath();
  ctx.moveTo(-18, -18);
  ctx.lineTo(18, -18);
  ctx.quadraticCurveTo(17, 10, 0, 28);
  ctx.quadraticCurveTo(-17, 10, -18, -18);
  ctx.closePath();
  ctx.fillStyle = pal.skinBase;
  ctx.fill();

  // Cheekbone cel shadow
  ctx.beginPath();
  ctx.moveTo(2, -18);
  ctx.lineTo(18, -18);
  ctx.quadraticCurveTo(17, 10, 0, 28);
  ctx.closePath();
  ctx.fillStyle = pal.skinShadow;
  ctx.fill();

  // Metallic brow-plate / diadem
  ctx.beginPath();
  ctx.moveTo(-22, -20);
  ctx.lineTo(0, -13);
  ctx.lineTo(22, -20);
  ctx.lineTo(17, -28);
  ctx.lineTo(0, -21);
  ctx.lineTo(-17, -28);
  ctx.closePath();
  ctx.fillStyle = pal.trimMetal;
  ctx.fill();
  ctx.strokeStyle = SEAM_STROKE;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Dark tear-streak markings (Dark Lady / Banshee only)
  if (variant !== 'ranger' && !isRedeemed) {
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-9, -1);
    ctx.lineTo(-10, 13);
    ctx.moveTo(9, -1);
    ctx.lineTo(10, 13);
    ctx.stroke();
  }

  // Subtle lips
  ctx.fillStyle = pal.lipColor;
  ctx.beginPath();
  ctx.moveTo(-5, 17);
  ctx.quadraticCurveTo(0, 19, 5, 17);
  ctx.quadraticCurveTo(0, 21, -5, 17);
  ctx.fill();

  // Fierce slanted glowing eyes + white core
  ctx.save();
  ctx.fillStyle = pal.eyeGlow;
  ctx.shadowColor = pal.eyeGlow;
  ctx.shadowBlur = 16;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(4, -4);
    ctx.lineTo(14, -7);
    ctx.lineTo(12, -2);
    ctx.lineTo(5, -1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();

  // 9. Weapon & Spell Energy Layer
  if (isCommand) {
    // Crackling banshee/shadow energy orb in raised left gauntlet (-102, -134)
    ctx.save();
    ctx.translate(-102, -134);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 28;
    ctx.beginPath();
    ctx.arc(0, 0, 14 + Math.sin(localFrame * 0.2) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawOrnateBoneBow(ctx, 74, -30, 0.34, false, pal, rim, localFrame);
  } else if (pose === 'tearCrown') {
    // S16: Gripping the icy Helm of Domination overhead and tearing it apart
    const split = Math.max(0, (progress - 0.28) / 0.72) * 58;
    ctx.save();
    ctx.translate(0, -140);
    // Blinding blue-white energy between torn halves
    if (split > 2) {
      const beam = ctx.createRadialGradient(0, 0, 4, 0, 0, 90 + split * 2.5);
      beam.addColorStop(0, '#ffffff');
      beam.addColorStop(0.4, '#6be6ff');
      beam.addColorStop(1, 'rgba(107, 230, 255, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.arc(0, 0, 90 + split * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * (10 + split), 0);
      ctx.rotate(dir * split * 0.008);
      ctx.fillStyle = '#252c3d';
      ctx.strokeStyle = '#6be6ff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(dir * 36, -12);
      ctx.lineTo(dir * 26, 30);
      ctx.lineTo(0, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  } else if (pose === 'backSpreadFall' || pose === 'walkAbyss') {
    // Arms spread or walking away without bow in foreground
  } else if (isAiming) {
    drawOrnateBoneBow(ctx, 84, -70, -0.06, true, pal, rim, localFrame);
  } else {
    drawOrnateBoneBow(ctx, 74, -30, 0.26 + Math.sin(localFrame * 0.08) * 0.04, false, pal, rim, localFrame);
  }

  ctx.restore();
}
