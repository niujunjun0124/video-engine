import type { RigContext } from './index';

/**
 * Starter 3-tone cel-shaded hero rig template.
 * Duplicate this file for new characters, then register it in src/engine/rigs/index.ts.
 */
export function drawTemplateHero({ ctx, scene, localFrame }: RigContext): void {
  const rim = scene.theme.rimLight;
  const accent = scene.theme.accentGlow;
  const breath = Math.sin(localFrame * 0.12) * 3;

  ctx.save();
  ctx.translate(0, breath);

  // Cloak
  ctx.beginPath();
  ctx.moveTo(-60, -130);
  ctx.lineTo(60, -130);
  ctx.lineTo(95, 175);
  ctx.lineTo(-95, 175);
  ctx.closePath();
  ctx.fillStyle = '#171c28';
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Torso (Base + Shadow + Rim)
  ctx.beginPath();
  ctx.moveTo(-54, -130);
  ctx.lineTo(54, -130);
  ctx.lineTo(38, 25);
  ctx.lineTo(-38, 25);
  ctx.closePath();
  ctx.fillStyle = '#2d3748';
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(0, -168, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#4a5568';
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Emissive eyes
  ctx.save();
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.fillRect(-12, -172, 8, 4);
  ctx.fillRect(4, -172, 8, 4);
  ctx.restore();

  ctx.restore();
}
