import type { RigContext } from './index';
import { cel, limbEnd, limbPath, tone } from '../cel';

// Supporting cast for the Hermit & Prisoner story
// variant: 'herman' (Herman Balsa — wild dark hair, goggles, leather apron, red scarf)
//          'hermanSilhouette' (burning silhouette inside the first fire)
//          'cultist' (hooded robe of the "Black Eye" believers holding a candle)
export function drawHermitCast(rc: RigContext): void {
  const { ctx, actor, localFrame: lf, scene } = rc;
  const variant = actor.variant ?? 'herman';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 72, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 'cultist') {
    const sway = Math.sin(lf * 0.05 + actor.x) * 3;
    // Long hooded robe
    cel(
      ctx,
      (c) => {
        c.moveTo(-6, -200);
        c.quadraticCurveTo(34, -204, 38, -150);
        c.quadraticCurveTo(52, -40, 64 + sway, 168);
        c.lineTo(-62 + sway, 168);
        c.quadraticCurveTo(-52, -40, -38, -150);
        c.quadraticCurveTo(-34, -198, -6, -200);
        c.closePath();
      },
      tone('#1a1424', rim, -0.5),
      { split: 8 }
    );
    // Hood opening (dark void face)
    ctx.fillStyle = '#05040a';
    ctx.beginPath();
    ctx.ellipse(4, -160, 18, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Black Eye emblem on chest
    ctx.save();
    ctx.translate(2, -70);
    ctx.strokeStyle = '#a855f7';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(0, -12, 16, 0);
    ctx.quadraticCurveTo(0, 12, -16, 0);
    ctx.stroke();
    ctx.fillStyle = '#05040a';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Hands holding candle
    const cx = 18;
    const cy = -40;
    cel(ctx, (c) => c.roundRect(cx - 5, cy - 34, 10, 34, 2), tone('#e8e0c8', rim, -0.25), { split: cx, lineWidth: 2 });
    const flick = 1 + Math.sin(lf * 0.5 + actor.x) * 0.15;
    const g = ctx.createRadialGradient(cx, cy - 42, 1, cx, cy - 42, 46 * flick);
    g.addColorStop(0, 'rgba(255, 214, 120, 0.85)');
    g.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 42, 46 * flick, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 42, 3.5, 7 * flick, 0, 0, Math.PI * 2);
    ctx.fill();
    cel(ctx, (c) => c.ellipse(cx, cy + 2, 12, 9, 0, 0, Math.PI * 2), tone('#2a2036', rim, -0.4), { split: cx, lineWidth: 2 });
    ctx.restore();
    return;
  }

  if (variant === 'hermanSilhouette') {
    // Black silhouette with ember rim, flailing in the blaze
    const s = Math.sin(lf * 0.3) * 0.2;
    ctx.fillStyle = '#0a0302';
    ctx.strokeStyle = '#ff7a1a';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ff5a00';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(0, -172, 22, 0, Math.PI * 2);
    ctx.moveTo(-34, -122);
    ctx.lineTo(34, -122);
    ctx.lineTo(28, 10);
    ctx.lineTo(18, 165);
    ctx.lineTo(-18, 165);
    ctx.lineTo(-28, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#0a0302';
    ctx.beginPath();
    ctx.moveTo(-30, -118);
    ctx.lineTo(-70, -200 + s * 60);
    ctx.moveTo(30, -118);
    ctx.lineTo(74, -190 - s * 60);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Herman Balsa
  const breath = Math.sin(lf * 0.1) * 2;
  const shY = -120 + breath;
  const skinT = tone('#ecd3bb', rim, -0.28);
  const coatT = tone('#3b4a3a', rim);
  const arms: [number, number, number, number] =
    pose === 'shout' ? [0.2, 0.7, 1.7, 1.95] : pose === 'work' ? [0.5, 1.35, 0.4, 1.25] : [0.1, 0.1, -0.1, 0.2];

  // Legs
  cel(ctx, limbPath(-12, 4, 0.03, 158, 28, 20), tone('#26231f', rim), { split: -6 });
  cel(ctx, limbPath(12, 4, -0.03, 158, 28, 20), tone('#332e29', rim), { split: 18 });
  ctx.fillStyle = '#140f0b';
  ctx.beginPath();
  ctx.roundRect(-28, 154, 32, 14, 5);
  ctx.roundRect(2, 154, 36, 14, 5);
  ctx.fill();

  const arm = (sx: number, a1: number, a2: number, back: boolean) => {
    const [ex, ey] = limbEnd(sx, shY, a1, 60);
    const [hx, hy] = limbEnd(ex, ey, a2, 54);
    const t = back ? tone('#2a352a', rim) : coatT;
    cel(ctx, limbPath(sx, shY, a1, 60, 26, 22), t, { split: sx + 5 });
    cel(ctx, limbPath(ex, ey, a2, 48, 22, 18), t, { split: ex + 4 });
    cel(ctx, (c) => c.ellipse(hx, hy, 10, 11, 0, 0, Math.PI * 2), skinT, { split: hx + 2 });
  };
  arm(-36, arms[0], arms[1], true);

  // Coat + leather apron
  cel(
    ctx,
    (c) => {
      c.moveTo(-38, shY);
      c.lineTo(38, shY);
      c.lineTo(44, 80);
      c.lineTo(-44, 80);
      c.closePath();
    },
    coatT,
    { split: 8 }
  );
  cel(
    ctx,
    (c) => {
      c.moveTo(-22, shY + 20);
      c.lineTo(22, shY + 20);
      c.lineTo(28, 110);
      c.lineTo(-28, 110);
      c.closePath();
    },
    tone('#7a4e2a', rim),
    { split: 6 }
  );
  // Red scarf
  cel(
    ctx,
    (c) => {
      c.moveTo(-24, shY - 4);
      c.quadraticCurveTo(0, shY + 14, 24, shY - 4);
      c.lineTo(20, shY + 8);
      c.lineTo(12, shY + 46);
      c.lineTo(2, shY + 12);
      c.quadraticCurveTo(-14, shY + 10, -24, shY - 4);
      c.closePath();
    },
    tone('#9b1c22', rim),
    { split: 4, lineWidth: 2 }
  );

  // Head
  ctx.save();
  ctx.translate(2, shY - 46);
  cel(
    ctx,
    (c) => {
      c.moveTo(-17, -12);
      c.quadraticCurveTo(-19, 14, -3, 25);
      c.quadraticCurveTo(10, 28, 19, 14);
      c.quadraticCurveTo(23, -6, 17, -16);
      c.quadraticCurveTo(0, -22, -17, -12);
      c.closePath();
    },
    skinT,
    { split: 9 }
  );
  // Wild dark hair
  cel(
    ctx,
    (c) => {
      c.moveTo(-22, 0);
      c.lineTo(-30, -14);
      c.lineTo(-20, -18);
      c.lineTo(-24, -32);
      c.lineTo(-8, -26);
      c.lineTo(-2, -40);
      c.lineTo(8, -28);
      c.lineTo(22, -36);
      c.lineTo(20, -20);
      c.lineTo(30, -14);
      c.lineTo(20, -8);
      c.quadraticCurveTo(4, -18, -12, -10);
      c.closePath();
    },
    tone('#2a1d14', rim, -0.4),
    { split: 4, lineWidth: 2 }
  );
  // Goggles on forehead
  for (const gx of [-6, 12]) {
    cel(ctx, (c) => c.arc(gx, -14, 6.5, 0, Math.PI * 2), tone('#a87a2e', rim), { split: gx + 2, lineWidth: 2 });
  }
  // Eyes, brows, beard stubble, mouth
  ctx.fillStyle = '#141018';
  ctx.beginPath();
  ctx.arc(-5, 2, 2.4, 0, Math.PI * 2);
  ctx.arc(11, 2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1d14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, pose === 'shout' ? -5 : -4);
  ctx.lineTo(0, pose === 'shout' ? -1 : -4);
  ctx.moveTo(6, pose === 'shout' ? -1 : -4);
  ctx.lineTo(16, pose === 'shout' ? -5 : -4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(42,29,20,0.35)';
  ctx.beginPath();
  ctx.ellipse(3, 18, 14, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#5a2a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (pose === 'shout') ctx.ellipse(4, 15, 5, 4, 0, 0, Math.PI * 2);
  else {
    ctx.moveTo(-1, 15);
    ctx.lineTo(9, 15);
  }
  ctx.stroke();
  ctx.restore();

  arm(36, arms[2], arms[3], false);
  ctx.restore();
}
