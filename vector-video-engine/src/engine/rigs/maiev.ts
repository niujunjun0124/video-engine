import type { RigContext } from './index';

export function drawMaiev({ ctx, scene, localFrame }: RigContext): void {
  const rim = scene.theme.rimLight;
  const sway = Math.sin(localFrame * 0.08) * 3;

  ctx.save();
  ctx.translate(0, sway);

  // Sawtooth silver-feather warden cloak
  ctx.beginPath();
  ctx.moveTo(-78, -140);
  ctx.lineTo(78, -140);
  ctx.lineTo(132, 165);
  ctx.lineTo(68, 138);
  ctx.lineTo(24, 175);
  ctx.lineTo(-24, 145);
  ctx.lineTo(-74, 178);
  ctx.lineTo(-130, 155);
  ctx.closePath();
  const cloakGrad = ctx.createLinearGradient(0, -140, 0, 175);
  cloakGrad.addColorStop(0, '#1c2434');
  cloakGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = cloakGrad;
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Crescent pauldrons
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(22, -138);
    ctx.bezierCurveTo(68, -162, 108, -125, 114, -72);
    ctx.quadraticCurveTo(65, -88, 28, -94);
    ctx.closePath();
    ctx.fillStyle = '#334057';
    ctx.fill();
    ctx.strokeStyle = '#9fd8ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Owl-crest Warden Helm
  ctx.save();
  ctx.translate(0, -172);
  ctx.beginPath();
  ctx.moveTo(-32, -26);
  ctx.lineTo(-42, -62);
  ctx.lineTo(-14, -36);
  ctx.lineTo(0, -56);
  ctx.lineTo(14, -36);
  ctx.lineTo(42, -62);
  ctx.lineTo(32, -26);
  ctx.lineTo(26, 28);
  ctx.lineTo(0, 42);
  ctx.lineTo(-26, 28);
  ctx.closePath();
  ctx.fillStyle = '#2d3748';
  ctx.fill();
  ctx.strokeStyle = '#b9e5ff';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Visor shadow & glowing cyan eyes
  ctx.fillStyle = '#070a12';
  ctx.fillRect(-20, -6, 40, 18);
  ctx.save();
  ctx.fillStyle = '#8ef5ff';
  ctx.shadowColor = '#8ef5ff';
  ctx.shadowBlur = 14;
  ctx.fillRect(-14, 0, 10, 4);
  ctx.fillRect(4, 0, 10, 4);
  ctx.restore();
  ctx.restore();

  // Spinning Umbra Crescent Glaive
  ctx.save();
  ctx.translate(108, 12);
  ctx.rotate(localFrame * 0.08);
  ctx.strokeStyle = '#9fe2ff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(48, -8);
    ctx.lineTo(86, 0);
    ctx.lineTo(48, 10);
    ctx.closePath();
    ctx.fillStyle = '#d4f3ff';
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}
