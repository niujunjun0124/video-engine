import type { RigContext } from './index';
import { clamp, lerp } from '../math';

function drawDetailedEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  openness: number,
  pupilScale: number,
  irisColor: string,
  glowIntensity: number,
  frost: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  const h = Math.max(1.5, 18 * openness);

  // Eye socket shadow
  ctx.fillStyle = 'rgba(10, 8, 18, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, h + 10, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Sclera / glowing base
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-34, 2);
  ctx.quadraticCurveTo(0, -h, 34, -4);
  ctx.quadraticCurveTo(0, h * 0.9, -34, 2);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = glowIntensity > 0.4 ? irisColor : '#e8eef5';
  ctx.fillRect(-38, -26, 76, 52);

  // Iris + contracted pupil
  ctx.fillStyle = irisColor;
  ctx.shadowColor = irisColor;
  ctx.shadowBlur = 18 * glowIntensity;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = glowIntensity > 0.65 ? '#fff5f7' : '#090d16';
  ctx.beginPath();
  ctx.arc(0, 0, 6.5 * pupilScale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Upper & lower lash line
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-36, 2);
  ctx.quadraticCurveTo(0, -h, 36, -5);
  ctx.stroke();

  if (frost) {
    ctx.strokeStyle = 'rgba(220, 245, 255, 0.85)';
    ctx.lineWidth = 2;
    for (let i = -24; i <= 24; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, -h * 0.6);
      ctx.lineTo(i + 3, -h * 0.6 - 7);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawSylvanasCloseup({
  ctx,
  actor,
  localFrame,
  progress,
}: RigContext): void {
  const pose = actor.pose ?? 'splitCloseup';

  if (pose === 'splitCloseup') {
    // S02: Extreme close-up portrait, right side warm golden sunlight -> left-to-right shadow sweep -> red eyes
    const sweep = clamp((progress - 0.15) / 0.72);
    const redIgnite = clamp((progress - 0.55) / 0.35);

    ctx.save();
    // Hair back mass + wind-blown strands
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sway = Math.sin(localFrame * 0.09 + i * 0.8) * 16;
      ctx.strokeStyle = side === 1 && sweep < 0.7 ? '#e6be60' : '#aeb6cc';
      ctx.lineWidth = 10 + (i % 3) * 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * (90 + (i % 4) * 18), -120 + (i % 5) * 20);
      ctx.quadraticCurveTo(
        side * (165 + (i % 3) * 25) + sway,
        20 + i * 12,
        side * (135 + (i % 4) * 30) + sway * 1.4,
        220
      );
      ctx.stroke();
    }

    // Face silhouette
    ctx.beginPath();
    ctx.moveTo(-125, -155);
    ctx.lineTo(125, -155);
    ctx.quadraticCurveTo(132, 35, 0, 178);
    ctx.quadraticCurveTo(-132, 35, -125, -155);
    ctx.closePath();

    // Base warm elf skin on right, pale undead on left, with sweeping shadow boundary
    ctx.save();
    ctx.clip();

    // Warm golden right half
    const warmGrad = ctx.createLinearGradient(-130, -100, 130, 120);
    warmGrad.addColorStop(0, '#c79777');
    warmGrad.addColorStop(0.55, '#f2cfb2');
    warmGrad.addColorStop(1, '#ffd9a0');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(-150, -180, 300, 380);

    // Cold undead shadow sweeping from left (-150) to right (+150)
    const sweepX = lerp(-130, 155, sweep);
    const coldGrad = ctx.createLinearGradient(-150, 0, sweepX + 36, 0);
    coldGrad.addColorStop(0, '#4f5870');
    coldGrad.addColorStop(0.75, '#8a94ad');
    coldGrad.addColorStop(1, 'rgba(138, 148, 173, 0)');
    ctx.fillStyle = coldGrad;
    ctx.fillRect(-150, -180, sweepX + 186, 380);

    // Nose bridge & cheekbone shading
    ctx.fillStyle = 'rgba(15, 18, 30, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(-14, 52);
    ctx.lineTo(4, 56);
    ctx.closePath();
    ctx.fill();

    // Dark banshee tear streaks emerging with shadow
    if (sweep > 0.15) {
      ctx.globalAlpha = clamp((sweep - 0.15) * 1.4);
      ctx.strokeStyle = '#3b0764';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-58, -10);
      ctx.lineTo(-64, 65);
      if (sweep > 0.65) {
        ctx.moveTo(58, -10);
        ctx.lineTo(64, 65);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Lips
    ctx.fillStyle = sweep > 0.5 ? '#3a2242' : '#b35c64';
    ctx.beginPath();
    ctx.moveTo(-36, 102);
    ctx.quadraticCurveTo(0, 114, 36, 102);
    ctx.quadraticCurveTo(0, 128, -36, 102);
    ctx.fill();

    ctx.restore();

    // Eyes: Left eye already cold/reddish as shadow hits, Right eye shifts blue -> fierce glowing red
    const leftRed = clamp(sweep * 1.4);
    const rightRed = redIgnite;
    drawDetailedEye(
      ctx,
      -58,
      -26,
      -1,
      1,
      1 - leftRed * 0.25,
      leftRed > 0.35 ? '#ff294d' : '#4fd8ff',
      0.4 + leftRed * 0.6,
      false
    );
    drawDetailedEye(
      ctx,
      58,
      -26,
      1,
      1,
      1 - rightRed * 0.25,
      rightRed > 0.35 ? '#ff294d' : '#4fd8ff',
      0.35 + rightRed * 0.65,
      false
    );

    // Brows
    ctx.strokeStyle = '#1f2330';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-98, -56);
    ctx.quadraticCurveTo(-58, -72 + redIgnite * 10, -24, -50 + redIgnite * 12);
    ctx.moveTo(98, -56);
    ctx.quadraticCurveTo(58, -72 + redIgnite * 10, 24, -50 + redIgnite * 12);
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (pose === 'wakeSnowCloseup') {
    // S13: Lying in snow, eyes snapping open in terror -> frost eyelashes -> cold white breath -> ruthless determination
    const openT = clamp(progress / 0.22);
    const pupilShrink = lerp(1.1, 0.55, clamp((progress - 0.15) / 0.35));
    const deter = clamp((progress - 0.58) / 0.35);

    ctx.save();
    // Snow bed behind head
    ctx.fillStyle = '#dce8f5';
    ctx.beginPath();
    ctx.ellipse(0, 20, 260, 210, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pale face
    ctx.beginPath();
    ctx.moveTo(-125, -155);
    ctx.lineTo(125, -155);
    ctx.quadraticCurveTo(132, 35, 0, 178);
    ctx.quadraticCurveTo(-132, 35, -125, -155);
    ctx.closePath();
    ctx.fillStyle = '#9aa4ba';
    ctx.fill();

    // Tear streaks
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-58, -10);
    ctx.lineTo(-64, 65);
    ctx.moveTo(58, -10);
    ctx.lineTo(64, 65);
    ctx.stroke();

    // Eyes with frost
    drawDetailedEye(ctx, -58, -26, -1, openT, pupilShrink, '#ff294d', 0.95, true);
    drawDetailedEye(ctx, 58, -26, 1, openT, pupilShrink, '#ff294d', 0.95, true);

    // Brows shifting from shocked high arch to cold furrowed determination
    ctx.strokeStyle = '#181c28';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-98, -56);
    ctx.quadraticCurveTo(-58, lerp(-82, -58, deter), -24, lerp(-58, -40, deter));
    ctx.moveTo(98, -56);
    ctx.quadraticCurveTo(58, lerp(-82, -58, deter), 24, lerp(-58, -40, deter));
    ctx.stroke();

    // Gasping lips -> cold thin line
    ctx.fillStyle = '#2d1a36';
    ctx.beginPath();
    ctx.ellipse(0, 108, 28, lerp(16, 5, deter), 0, 0, Math.PI * 2);
    ctx.fill();

    // Cold white breath mist
    if (progress > 0.22 && progress < 0.78) {
      const bt = (progress - 0.22) / 0.56;
      ctx.save();
      ctx.globalAlpha = Math.sin(bt * Math.PI) * 0.55;
      const mist = ctx.createRadialGradient(0, 110 - bt * 45, 8, 0, 110 - bt * 45, 70 + bt * 95);
      mist.addColorStop(0, 'rgba(235, 248, 255, 0.9)');
      mist.addColorStop(1, 'rgba(235, 248, 255, 0)');
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.arc(0, 110 - bt * 45, 70 + bt * 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Blinding white flash fading out at start
    if (progress < 0.25) {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 1 - progress / 0.25;
      ctx.fillRect(-1000, -700, 2000, 1400);
    }

    ctx.restore();
    return;
  }

  if (pose === 'tearDespairCloseup') {
    // S18: Kneeling in despair, red glow fading to sorrowful blue, single tear rolling down cheek
    const healT = clamp((progress - 0.22) / 0.45);
    const tearT = clamp((progress - 0.5) / 0.45);

    ctx.save();
    // Silver hair falling forward
    ctx.fillStyle = '#cfd6e6';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 75, -145);
      ctx.quadraticCurveTo(dir * 135, 10, dir * 105, 185);
      ctx.lineTo(dir * 55, 165);
      ctx.closePath();
      ctx.fill();
    }

    // Pale face
    ctx.beginPath();
    ctx.moveTo(-115, -145);
    ctx.lineTo(115, -145);
    ctx.quadraticCurveTo(122, 35, 0, 168);
    ctx.quadraticCurveTo(-122, 35, -115, -145);
    ctx.closePath();
    ctx.fillStyle = '#bcc4d9';
    ctx.fill();

    // Eyes shifting from red to sorrowful clear blue
    const eyeCol = healT < 0.5 ? '#ff294d' : '#56b8ff';
    drawDetailedEye(ctx, -54, -22, -1, 0.85, 0.85, eyeCol, 1 - healT * 0.45, false);
    drawDetailedEye(ctx, 54, -22, 1, 0.85, 0.85, eyeCol, 1 - healT * 0.45, false);

    // Sorrowful upturned inner brows
    ctx.strokeStyle = '#333b4f';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-88, -46);
    ctx.quadraticCurveTo(-54, -58, -22, -64);
    ctx.moveTo(88, -46);
    ctx.quadraticCurveTo(54, -58, 22, -64);
    ctx.stroke();

    // Single clear tear rolling down left cheek
    if (tearT > 0) {
      const ty = lerp(-6, 86, tearT);
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 230, 255, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-54, -6);
      ctx.lineTo(-56, ty);
      ctx.stroke();

      ctx.fillStyle = '#e0f4ff';
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(-56, ty, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Parted trembling lips
    ctx.fillStyle = '#7c5368';
    ctx.beginPath();
    ctx.ellipse(0, 98, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
