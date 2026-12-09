import type { RigContext } from './index';

function drawSharkClub(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Handle wrapped in tape
  ctx.fillStyle = '#3b2f2f';
  ctx.fillRect(-10, -10, 20, 46);
  ctx.strokeStyle = '#d6c7a9';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-10, i * 10);
    ctx.lineTo(10, i * 10 + 4);
    ctx.stroke();
  }

  // Plush shark body ("脆脆鲨" iconic weapon)
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.bezierCurveTo(-36, -65, -34, -145, 0, -185);
  ctx.bezierCurveTo(34, -145, 36, -65, 14, -8);
  ctx.closePath();
  ctx.fillStyle = '#5c7c99';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#18222e';
  ctx.stroke();

  // White belly
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.bezierCurveTo(-18, -60, -16, -125, 0, -160);
  ctx.bezierCurveTo(16, -125, 18, -60, 8, -14);
  ctx.closePath();
  ctx.fillStyle = '#dde6ed';
  ctx.fill();

  // Side fins
  ctx.fillStyle = '#4a6680';
  ctx.beginPath();
  ctx.moveTo(-26, -75);
  ctx.lineTo(-56, -55);
  ctx.lineTo(-22, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(26, -75);
  ctx.lineTo(56, -55);
  ctx.lineTo(22, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cute/creepy stitched mouth & button eyes on shark
  ctx.fillStyle = '#18222e';
  ctx.beginPath();
  ctx.arc(-12, -140, 4.5, 0, Math.PI * 2);
  ctx.arc(12, -140, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#18222e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, -120);
  ctx.lineTo(-7, -114);
  ctx.lineTo(0, -120);
  ctx.lineTo(7, -114);
  ctx.lineTo(14, -120);
  ctx.stroke();

  ctx.restore();
}

export function drawLeo(rc: RigContext): void {
  const { ctx, actor, localFrame } = rc;
  const variant = actor.variant ?? 'hunter'; // 'father' | 'burning' | 'hunter'
  const pose = actor.pose ?? 'idle';
  const breath = Math.sin(localFrame * 0.09) * 4;
  const sway = Math.sin(localFrame * 0.06) * 0.03;

  ctx.save();
  ctx.rotate(sway);

  // Palette by story phase
  const isFather = variant === 'father';
  const isBurning = variant === 'burning';

  const coatColor = isFather ? '#5c4636' : isBurning ? '#2e1d18' : '#2a2c36';
  const vestColor = isFather ? '#8c6b4f' : isBurning ? '#4a261b' : '#403934';
  const shirtColor = isFather ? '#e8dcc8' : isBurning ? '#9e7c66' : '#8a8275';
  const skinColor = isFather ? '#f0caa8' : isBurning ? '#a87d63' : '#7a7570';
  const glowColor = isBurning ? '#ff551a' : '#ff2e2e';

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 175, 86, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs (heavy work trousers + boots, animated stride when chasing/walking)
  const stride = pose === 'swingShark' ? Math.sin(localFrame * 0.25) * 16 : 0;
  ctx.fillStyle = '#1c1d24';
  ctx.strokeStyle = '#0d0e12';
  ctx.lineWidth = 4;
  ctx.fillRect(-46 - stride * 0.5, 52, 34, 118);
  ctx.strokeRect(-46 - stride * 0.5, 52, 34, 118);
  ctx.fillRect(12 + stride * 0.5, 52, 34, 118);
  ctx.strokeRect(12 + stride * 0.5, 52, 34, 118);

  // Boots
  ctx.fillStyle = '#141210';
  ctx.beginPath();
  ctx.roundRect(-52 - stride * 0.5, 148, 46, 26, 8);
  ctx.roundRect(8 + stride * 0.5, 148, 46, 26, 8);
  ctx.fill();

  // Hulking Torso
  ctx.save();
  ctx.translate(0, breath);

  ctx.fillStyle = coatColor;
  ctx.beginPath();
  ctx.moveTo(-78, -88);
  ctx.lineTo(78, -88);
  ctx.lineTo(62, 66);
  ctx.lineTo(-62, 66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner shirt + vest
  ctx.fillStyle = shirtColor;
  ctx.beginPath();
  ctx.moveTo(-26, -86);
  ctx.lineTo(26, -86);
  ctx.lineTo(18, 42);
  ctx.lineTo(-18, 42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = vestColor;
  ctx.beginPath();
  ctx.moveTo(-48, -84);
  ctx.lineTo(-14, -84);
  ctx.lineTo(-10, 56);
  ctx.lineTo(-46, 56);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(48, -84);
  ctx.lineTo(14, -84);
  ctx.lineTo(10, 56);
  ctx.lineTo(46, 56);
  ctx.closePath();
  ctx.fill();

  // Belt
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-62, 36, 124, 16);
  ctx.fillStyle = '#c9a255';
  ctx.fillRect(-12, 35, 24, 18);

  // Left arm
  ctx.save();
  ctx.translate(-74, -72);
  const leftArmRot =
    pose === 'reachOut' || pose === 'protect'
      ? -0.95
      : pose === 'despair'
        ? -2.1
        : 0.18 + Math.sin(localFrame * 0.08) * 0.06;
  ctx.rotate(leftArmRot);
  ctx.fillStyle = coatColor;
  ctx.beginPath();
  ctx.roundRect(-20, 0, 38, 118, 16);
  ctx.fill();
  ctx.stroke();
  // Hand
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(0, 122, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Right arm (+ Shark club when hunter; interactive reach/patHead/protect)
  ctx.save();
  ctx.translate(74, -72);
  const rightArmRot =
    pose === 'swingShark'
      ? -1.4 + Math.sin(localFrame * 0.22) * 0.55
      : pose === 'despair'
        ? 2.1
        : pose === 'patHead'
          ? -1.05 + Math.sin(localFrame * 0.16) * 0.14
          : pose === 'reachOut'
            ? -1.35 + Math.sin(localFrame * 0.1) * 0.08
            : pose === 'protect'
              ? -1.15
              : -0.15 - Math.sin(localFrame * 0.08) * 0.06;
  ctx.rotate(rightArmRot);
  ctx.fillStyle = coatColor;
  ctx.beginPath();
  ctx.roundRect(-18, 0, 38, 118, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(0, 122, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (variant === 'hunter' && pose !== 'reachOut' && pose !== 'protect') {
    drawSharkClub(ctx, 4, 120, pose === 'swingShark' ? 0.35 : 0.65);
  }
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(0, -124);
  if (pose === 'despair') {
    ctx.rotate(0.14);
  }

  // Head base
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.roundRect(-38, -48, 76, 86, 28);
  ctx.fill();
  ctx.stroke();

  if (isFather) {
    // Warm father hair + gentle eyes + beard
    ctx.fillStyle = '#4a3222';
    ctx.beginPath();
    ctx.arc(0, -28, 42, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(-14, -6, 4.5, 0, Math.PI * 2);
    ctx.arc(14, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Warm smile
    ctx.strokeStyle = '#3d2518';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 12, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    // Hunter / Burning stitched leather mask & glowing ember eyes
    ctx.fillStyle = isBurning ? '#331c14' : '#3d332c';
    ctx.beginPath();
    ctx.roundRect(-40, -50, 80, 90, 26);
    ctx.fill();
    ctx.stroke();

    // Vertical stitch seam on mask
    ctx.strokeStyle = '#14100d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.lineTo(0, 36);
    ctx.stroke();
    for (let sy = -36; sy <= 26; sy += 14) {
      ctx.beginPath();
      ctx.moveTo(-7, sy);
      ctx.lineTo(7, sy);
      ctx.stroke();
    }

    // Glowing eyes
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(-15, -6, 6.5, 0, Math.PI * 2);
    ctx.arc(15, -6, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // end head

  // Burning ember aura for burning / hunter variants
  if (!isFather) {
    for (let i = 0; i < 6; i++) {
      const a = localFrame * 0.07 + i * 1.1;
      const ex = Math.cos(a) * (65 + (i % 3) * 14);
      const ey = -40 - ((localFrame * 2.2 + i * 35) % 160);
      ctx.fillStyle = isBurning ? 'rgba(255,110,30,0.75)' : 'rgba(255,50,50,0.45)';
      ctx.beginPath();
      ctx.arc(ex, ey, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end torso
  ctx.restore();
}
