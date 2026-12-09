import type { RigContext } from './index';

export function drawJailer({ ctx, scene, localFrame }: RigContext): void {
  const rim = scene.theme.rimLight;
  const accent = scene.theme.accentGlow;
  const breathe = Math.sin(localFrame * 0.05) * 6;

  ctx.save();
  ctx.translate(0, breathe);

  // Massive looming shadow aura
  const aura = ctx.createRadialGradient(0, -140, 40, 0, -120, 420);
  aura.addColorStop(0, 'rgba(6, 10, 18, 0.92)');
  aura.addColorStop(1, 'rgba(6, 10, 18, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(-440, -560, 880, 900);

  // Colossal armored torso
  ctx.beginPath();
  ctx.moveTo(-130, -240);
  ctx.lineTo(130, -240);
  ctx.lineTo(86, 80);
  ctx.lineTo(-86, 80);
  ctx.closePath();
  ctx.fillStyle = '#090d16';
  ctx.fill();
  ctx.strokeStyle = rim + '55';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Giant jagged pauldrons
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(95, -240);
    ctx.lineTo(225, -295);
    ctx.lineTo(255, -195);
    ctx.lineTo(175, -135);
    ctx.lineTo(105, -165);
    ctx.closePath();
    ctx.fillStyle = '#0d1320';
    ctx.fill();
    ctx.strokeStyle = rim + '66';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Hollow glowing chest sigil (Domination hole)
  ctx.save();
  ctx.translate(0, -145);
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#04070d';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crowned head + cold piercing eyes
  ctx.beginPath();
  ctx.moveTo(-48, -240);
  ctx.lineTo(-56, -340);
  ctx.lineTo(-28, -390);
  ctx.lineTo(0, -355);
  ctx.lineTo(28, -390);
  ctx.lineTo(56, -340);
  ctx.lineTo(48, -240);
  ctx.closePath();
  ctx.fillStyle = '#080c14';
  ctx.fill();
  ctx.strokeStyle = rim + '66';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Piercing eyes
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 16;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * 18, -288, 9, 4, dir * -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
