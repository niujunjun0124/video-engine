import type { RigContext } from './index';

function drawFrostmourne(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.save();
  ctx.shadowColor = '#4fd8ff';
  ctx.shadowBlur = 22;

  // Jagged Runeblade
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(-16, -245);
  ctx.lineTo(0, -295);
  ctx.lineTo(16, -245);
  ctx.lineTo(12, 0);
  ctx.closePath();
  const bladeGrad = ctx.createLinearGradient(-16, 0, 16, -295);
  bladeGrad.addColorStop(0, '#2a4158');
  bladeGrad.addColorStop(0.5, '#86c8e8');
  bladeGrad.addColorStop(1, '#e6faff');
  ctx.fillStyle = bladeGrad;
  ctx.fill();

  // Glowing frost runes
  ctx.strokeStyle = '#6be6ff';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -25);
  ctx.lineTo(0, -240);
  ctx.stroke();

  // Ram-horned skull crossguard
  ctx.beginPath();
  ctx.moveTo(-54, -12);
  ctx.quadraticCurveTo(-28, 14, 0, 8);
  ctx.quadraticCurveTo(28, 14, 54, -12);
  ctx.lineTo(36, 18);
  ctx.lineTo(-36, 18);
  ctx.closePath();
  ctx.fillStyle = '#333d4b';
  ctx.fill();
  ctx.strokeStyle = '#b4e8ff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Grip
  ctx.fillStyle = '#1a202c';
  ctx.fillRect(-7, 14, 14, 58);

  ctx.restore();
  ctx.restore();
}

export function drawArthas({ ctx, scene, localFrame }: RigContext): void {
  const rim = scene.theme.rimLight;
  const breath = Math.sin(localFrame * 0.14) * 3;

  ctx.save();
  ctx.translate(0, breath);

  // Flowing frost cape
  ctx.beginPath();
  ctx.moveTo(-72, -135);
  ctx.lineTo(72, -135);
  ctx.lineTo(128, 185);
  ctx.lineTo(-105, 195);
  ctx.closePath();
  ctx.fillStyle = '#131b2c';
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Saronite armored torso
  ctx.beginPath();
  ctx.moveTo(-68, -142);
  ctx.lineTo(68, -142);
  ctx.lineTo(48, 30);
  ctx.lineTo(-48, 30);
  ctx.closePath();
  ctx.fillStyle = '#1f293b';
  ctx.fill();
  ctx.strokeStyle = '#6ecdf5';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Spiked skull pauldrons
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(28, -144);
    ctx.lineTo(98, -162);
    ctx.lineTo(112, -92);
    ctx.lineTo(48, -96);
    ctx.closePath();
    ctx.fillStyle = '#2d3b52';
    ctx.fill();
    ctx.strokeStyle = '#9ee4ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Silver hair & pale face
  ctx.save();
  ctx.translate(0, -182);
  ctx.beginPath();
  ctx.moveTo(-34, -26);
  ctx.lineTo(34, -26);
  ctx.lineTo(46, 48);
  ctx.lineTo(-46, 48);
  ctx.closePath();
  ctx.fillStyle = '#d9e4f0';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-22, -20);
  ctx.lineTo(22, -20);
  ctx.lineTo(18, 22);
  ctx.lineTo(0, 32);
  ctx.lineTo(-18, 22);
  ctx.closePath();
  ctx.fillStyle = '#c5d4e2';
  ctx.fill();

  // Glowing Death Knight eyes
  ctx.save();
  ctx.fillStyle = '#4fd8ff';
  ctx.shadowColor = '#4fd8ff';
  ctx.shadowBlur = 16;
  ctx.fillRect(-14, -4, 9, 4);
  ctx.fillRect(5, -4, 9, 4);
  ctx.restore();
  ctx.restore();

  // Frostmourne held forward in clash
  drawFrostmourne(ctx, 115, -45, 0.78 + Math.sin(localFrame * 0.25) * 0.05);

  ctx.restore();
}
