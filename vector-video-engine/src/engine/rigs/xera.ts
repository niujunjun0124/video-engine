import type { RigContext } from './index';

export function drawXera({ ctx, localFrame }: RigContext): void {
  const pulse = 1 + Math.sin(localFrame * 0.18) * 0.06;
  const floatY = Math.sin(localFrame * 0.1) * 10;

  ctx.save();
  ctx.translate(0, floatY);
  ctx.scale(pulse, pulse);

  // Radiant halo
  const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 180);
  halo.addColorStop(0, 'rgba(255, 245, 195, 0.95)');
  halo.addColorStop(0.45, 'rgba(255, 209, 92, 0.42)');
  halo.addColorStop(1, 'rgba(255, 209, 92, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 180, 0, Math.PI * 2);
  ctx.fill();

  // Floating crystalline chime shards
  ctx.shadowColor = '#ffd15c';
  ctx.shadowBlur = 20;
  const shards = [
    [0, -90, 22, 70],
    [0, 15, 18, 65],
    [-68, -42, 16, 85],
    [68, -42, 16, 85],
    [-112, -10, 12, 60],
    [112, -10, 12, 60],
  ];
  for (const [sx, sy, w, h] of shards) {
    ctx.beginPath();
    ctx.moveTo(sx, sy - h / 2);
    ctx.lineTo(sx + w / 2, sy);
    ctx.lineTo(sx, sy + h / 2);
    ctx.lineTo(sx - w / 2, sy);
    ctx.closePath();
    ctx.fillStyle = '#fff5cc';
    ctx.fill();
    ctx.strokeStyle = '#f5b82e';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}
