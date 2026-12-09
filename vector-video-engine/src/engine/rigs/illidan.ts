import type { RigContext } from './index';
import { clamp, easeOutCubic } from '../math';

function drawWarglaive(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale = 1,
  glowColor = '#39ff14'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.save();
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 24;

  // Dual curved Azzinoth blades
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);

    // Outer serrated crescent blade
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.bezierCurveTo(65, -44, 150, -34, 215, 22);
    ctx.bezierCurveTo(175, 16, 130, 8, 95, 20);
    ctx.lineTo(106, 2);
    ctx.bezierCurveTo(75, -10, 42, -6, 14, 10);
    ctx.closePath();

    const grad = ctx.createLinearGradient(14, -36, 210, 22);
    grad.addColorStop(0, '#0d3b26');
    grad.addColorStop(0.55, '#19a957');
    grad.addColorStop(1, '#b8ffcf');
    ctx.fillStyle = grad;
    ctx.fill();

    // Cel shadow bevel
    ctx.beginPath();
    ctx.moveTo(20, 4);
    ctx.bezierCurveTo(75, -14, 140, -10, 198, 18);
    ctx.bezierCurveTo(150, 10, 90, 6, 20, 10);
    ctx.closePath();
    ctx.fillStyle = 'rgba(4, 24, 16, 0.55)';
    ctx.fill();

    // Sharp rim highlight
    ctx.strokeStyle = '#d9ffe8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(22, -12);
    ctx.bezierCurveTo(78, -42, 152, -32, 212, 20);
    ctx.stroke();

    ctx.restore();
  }

  // Center panda-rune handguard
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(22, -6);
  ctx.lineTo(16, 16);
  ctx.lineTo(0, 22);
  ctx.lineTo(-16, 16);
  ctx.lineTo(-22, -6);
  ctx.closePath();
  ctx.fillStyle = '#242b33';
  ctx.fill();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Emissive fel core
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fillStyle = glowColor;
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawBatWing(
  ctx: CanvasRenderingContext2D,
  dir: number,
  spread: number,
  rimColor: string
) {
  ctx.save();
  ctx.scale(dir, 1);
  ctx.rotate(-0.22 + spread * 0.35);

  // Membrane
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(85, -145, 220, -195, 345, -120);
  ctx.quadraticCurveTo(295, -55, 315, 25);
  ctx.quadraticCurveTo(235, -8, 220, 72);
  ctx.quadraticCurveTo(150, 28, 125, 95);
  ctx.quadraticCurveTo(65, 45, 18, 82);
  ctx.closePath();

  const wGrad = ctx.createLinearGradient(0, -140, 320, 80);
  wGrad.addColorStop(0, '#161124');
  wGrad.addColorStop(0.55, '#2b1c3d');
  wGrad.addColorStop(1, '#120d1d');
  ctx.fillStyle = wGrad;
  ctx.fill();

  // Tattered edge highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // 4-fingered wing bones
  ctx.strokeStyle = '#4a3566';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(95, -110, 210, -145);
  ctx.lineTo(342, -118);
  ctx.stroke();

  const ribs = [
    [210, -145, 312, 22],
    [165, -115, 218, 68],
    [115, -75, 125, 90],
  ];
  ctx.lineWidth = 4;
  for (const [x1, y1, x2, y2] of ribs) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawIllidan({ ctx, actor, scene, localFrame, progress }: RigContext): void {
  const variant = actor.variant ?? 'demon';
  const rim = scene.theme.rimLight;
  const accent = scene.theme.accentGlow;
  const breath = Math.sin(localFrame * 0.12) * 4;
  const isKneeling = variant === 'imprisoned';
  const hasWings = variant === 'demon' || variant === 'duel' || variant === 'shatter';
  const hasHorns = variant !== 'imprisoned';

  // 1. Wings behind torso
  if (hasWings) {
    const spread =
      variant === 'demon'
        ? easeOutCubic(clamp(progress * 1.4))
        : variant === 'shatter'
        ? 0.5 + easeOutCubic(clamp((progress - 0.35) * 3)) * 0.65
        : 0.72;
    ctx.save();
    ctx.translate(0, -125 + breath * 0.5);
    drawBatWing(ctx, -1, spread, rim);
    drawBatWing(ctx, 1, spread, rim);
    ctx.restore();
  }

  // 2. Lower body / legs
  ctx.save();
  if (isKneeling) {
    // Kneeling armored trousers
    ctx.beginPath();
    ctx.moveTo(-48, 12);
    ctx.lineTo(48, 12);
    ctx.lineTo(74, 118);
    ctx.lineTo(-78, 118);
    ctx.closePath();
    ctx.fillStyle = '#191d2b';
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // Heroic stance with demon hooves & sash
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.beginPath();
      ctx.moveTo(10, 14);
      ctx.lineTo(46, 14);
      ctx.lineTo(66, 125);
      ctx.lineTo(54, 196);
      ctx.lineTo(24, 196);
      ctx.lineTo(30, 122);
      ctx.lineTo(8, 56);
      ctx.closePath();
      ctx.fillStyle = '#181a26';
      ctx.fill();
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    // Center waist cloth
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.lineTo(26, 8);
    ctx.lineTo(18, 122);
    ctx.lineTo(0, 142);
    ctx.lineTo(-18, 122);
    ctx.closePath();
    ctx.fillStyle = '#2d1c38';
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // 3. Sculpted V-taper torso
  ctx.save();
  ctx.translate(0, breath);

  ctx.beginPath();
  ctx.moveTo(-64, -142);
  ctx.quadraticCurveTo(0, -158, 64, -142);
  ctx.lineTo(42, 16);
  ctx.lineTo(-42, 16);
  ctx.closePath();
  const skinGrad = ctx.createLinearGradient(-60, -140, 60, 10);
  skinGrad.addColorStop(0, '#6a5b8a');
  skinGrad.addColorStop(0.55, '#4b3f6b');
  skinGrad.addColorStop(1, '#2a2240');
  ctx.fillStyle = skinGrad;
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Cel shadow pectoral & abs lines
  ctx.strokeStyle = 'rgba(18, 12, 32, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-48, -92);
  ctx.quadraticCurveTo(-18, -82, 0, -96);
  ctx.quadraticCurveTo(18, -82, 48, -92);
  ctx.moveTo(0, -96);
  ctx.lineTo(0, 4);
  ctx.stroke();

  // Glowing fel arcane tattoos
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.lineWidth = 3.2;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(14, -124);
    ctx.lineTo(44, -112);
    ctx.lineTo(28, -74);
    ctx.lineTo(36, -32);
    ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 4. Arms & Weapons
  const roarLift = variant === 'demon' ? easeOutCubic(clamp(progress * 1.3)) : 0;
  const shatterLift =
    variant === 'shatter' ? easeOutCubic(clamp((progress - 0.35) * 4)) : 0;
  const armRaise = Math.max(roarLift, shatterLift);

  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * 62, -132);
    const baseAngle = isKneeling
      ? dir * 0.55
      : variant === 'duel'
      ? dir === 1
        ? -1.05
        : 0.45
      : dir * (0.65 - armRaise * 1.45);
    ctx.rotate(baseAngle);

    // Upper arm
    ctx.beginPath();
    ctx.roundRect(-16, 0, 32, 86, 12);
    ctx.fillStyle = '#483c66';
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Forearm wraps
    ctx.beginPath();
    ctx.roundRect(-14, 78, 28, 72, 10);
    ctx.fillStyle = '#1b1d28';
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Warglaives
    if (variant === 'demon' || variant === 'duel') {
      drawWarglaive(ctx, 0, 146, dir * 0.42, 0.95, accent);
    }

    ctx.restore();
  }

  // 5. Head, Horns, Hair, Blindfold
  ctx.save();
  ctx.translate(0, -178);

  // Flowing dark night-elf hair
  ctx.beginPath();
  ctx.moveTo(-28, -28);
  ctx.quadraticCurveTo(-56, 20, -44, 72);
  ctx.lineTo(44, 72);
  ctx.quadraticCurveTo(56, 20, 28, -28);
  ctx.closePath();
  ctx.fillStyle = '#0d0c14';
  ctx.fill();

  // Sharp elf ears
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 22, -6);
    ctx.lineTo(dir * 62, -22);
    ctx.lineTo(dir * 26, 10);
    ctx.closePath();
    ctx.fillStyle = '#5c4e7c';
    ctx.fill();
  }

  // Ribbed Demon Horns
  if (hasHorns) {
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.beginPath();
      ctx.moveTo(16, -24);
      ctx.bezierCurveTo(46, -64, 98, -76, 108, -124);
      ctx.bezierCurveTo(86, -86, 48, -88, 26, -42);
      ctx.closePath();
      ctx.fillStyle = '#252130';
      ctx.fill();
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Horn bone rings
      ctx.strokeStyle = '#5a5070';
      ctx.lineWidth = 1.6;
      for (let i = 1; i <= 6; i++) {
        const rx = 24 + i * 11;
        const ry = -34 - i * 11;
        ctx.beginPath();
        ctx.moveTo(rx - 5, ry + 6);
        ctx.lineTo(rx + 6, ry - 4);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Face silhouette
  ctx.beginPath();
  ctx.moveTo(-24, -26);
  ctx.lineTo(24, -26);
  ctx.lineTo(22, 8);
  ctx.lineTo(0, 28);
  ctx.lineTo(-22, 8);
  ctx.closePath();
  ctx.fillStyle = '#625484';
  ctx.fill();

  // Iconic black blindfold + fluttering tails
  const tailWave = Math.sin(localFrame * 0.25) * 14;
  ctx.fillStyle = '#101219';
  ctx.fillRect(-26, -12, 52, 16);
  ctx.beginPath();
  ctx.moveTo(24, -8);
  ctx.quadraticCurveTo(68, -14 + tailWave, 108, 6 + tailWave);
  ctx.lineTo(102, 18 + tailWave);
  ctx.quadraticCurveTo(64, 2 + tailWave, 24, 4);
  ctx.closePath();
  ctx.fill();

  // Emissive fel eyes piercing blindfold
  ctx.save();
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(-10, -4, 7, 3, -0.15, 0, Math.PI * 2);
  ctx.ellipse(10, -4, 7, 3, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
  ctx.restore();
}
