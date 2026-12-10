import type { RigContext } from './index';
import { cel, limbEnd, limbPath, tone } from '../cel';

// 哭泣小丑 / 小丑 裘克 (Joker / Weeping Clown / Smiley Face)
// variant: 'weeping' (sad painted tears, red nose, prosthetic right leg, patched striped clown suit)
//        | 'smiley' (grotesque stitched smiley mask, hulking posture, chainsaw rocket)

type ArmPose = [number, number, number, number];

const ARM_POSES: Record<string, ArmPose> = {
  idle: [0.16, 0.12, -0.1, 0.15],
  cower: [0.65, 2.2, -0.65, -2.2],
  holdFlower: [0.15, 0.1, 0.6, 1.45],
  maskUp: [0.15, 0.1, 0.85, 2.15],
  chainsaw: [0.55, 1.35, 1.25, 1.55],
  charge: [0.85, 1.55, 1.45, 1.75],
  fallen: [1.5, 2.1, -1.2, -1.8],
};

function drawChainsawRocket(ctx: CanvasRenderingContext2D, x: number, y: number, lf: number, rim: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18 + Math.sin(lf * 0.6) * 0.04);
  // Rocket engine body
  cel(ctx, (c) => c.roundRect(-24, -22, 128, 44, 14), tone('#8f1d24', rim), { split: 40 });
  // Yellow hazard stripes
  ctx.fillStyle = '#facc15';
  ctx.fillRect(10, -20, 14, 40);
  ctx.fillRect(36, -20, 14, 40);
  // Saw teeth nose
  cel(
    ctx,
    (c) => {
      c.moveTo(104, -18);
      c.lineTo(156, 0);
      c.lineTo(104, 18);
      c.closePath();
    },
    tone('#cbd5e1', rim, -0.35),
    { split: 130, lineWidth: 2 }
  );
  // Rocket exhaust flame
  const f = 22 + Math.sin(lf * 0.9) * 10;
  ctx.fillStyle = '#ff6a1a';
  ctx.beginPath();
  ctx.moveTo(-24, -14);
  ctx.lineTo(-24 - f, 0);
  ctx.lineTo(-24, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawJoker(rc: RigContext): void {
  const { ctx, actor, localFrame: lf, scene } = rc;
  const variant = actor.variant ?? 'weeping';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const smiley = variant === 'smiley';

  const breath = Math.sin(lf * 0.09) * 3;
  const stride = pose === 'charge' ? Math.sin(lf * 0.32) * 0.55 : 0;
  const arms = ARM_POSES[pose] ?? ARM_POSES.idle;

  ctx.save();
  if (smiley) ctx.scale(1.12, 1.12);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 78, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left leg (baggy striped clown pant)
  const [lkx, lky] = limbEnd(-14, 6, 0.08 - stride, 78);
  const [lfx, lfy] = limbEnd(lkx, lky, -stride * 0.5, 76);
  cel(ctx, limbPath(-14, 6, 0.08 - stride, 78, 32, 24), tone(smiley ? '#3b1c24' : '#4a5568', rim), { split: -8 });
  cel(ctx, limbPath(lkx, lky, -stride * 0.5, 76, 24, 18), tone(smiley ? '#3b1c24' : '#4a5568', rim), { split: lkx });
  cel(ctx, (c) => c.roundRect(lfx - 12, lfy - 10, 40, 17, 7), tone('#7c2d12', rim), { split: lfx + 8 });

  // Right leg (iconic prosthetic mechanical leg / 义肢)
  const [rkx, rky] = limbEnd(16, 6, -0.06 + stride, 76);
  const [rfx, rfy] = limbEnd(rkx, rky, stride * 0.5, 78);
  cel(ctx, limbPath(16, 6, -0.06 + stride, 76, 26, 16), tone('#525866', rim), { split: 18 });
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(rkx, rky);
  ctx.lineTo(rfx, rfy);
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(rkx, rky, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(rfx - 10, rfy - 6, 24, 10);

  const shY = -118 + breath;
  const shBack: [number, number] = [-38, shY];
  const shFront: [number, number] = [38, shY];
  const suitBase = smiley ? '#5b1420' : '#525b6e';

  const drawArm = (sh: [number, number], a1: number, a2: number, back: boolean) => {
    const [ex, ey] = limbEnd(sh[0], sh[1], a1, 60);
    const [hx, hy] = limbEnd(ex, ey, a2, 54);
    const t = tone(back ? (smiley ? '#3b0d15' : '#3a4152') : suitBase, rim);
    cel(ctx, limbPath(sh[0], sh[1], a1, 60, 28, 22), t, { split: sh[0] + 4 });
    cel(ctx, limbPath(ex, ey, a2, 48, 22, 18), t, { split: ex + 4 });
    cel(ctx, (c) => c.ellipse(hx, hy, 10, 11, -a2, 0, Math.PI * 2), tone('#e8d5c2', rim, -0.25), { split: hx + 2 });
    return [hx, hy] as [number, number];
  };

  drawArm(shBack, arms[0], arms[1], true);

  // Baggy patched clown torso
  cel(
    ctx,
    (c) => {
      c.moveTo(-42, shY);
      c.lineTo(42, shY);
      c.quadraticCurveTo(50, -30, 38, 26);
      c.lineTo(-38, 26);
      c.quadraticCurveTo(-50, -30, -42, shY);
      c.closePath();
    },
    tone(suitBase, rim),
    { split: 10 }
  );

  // Vertical stripes & sewn patch
  ctx.strokeStyle = smiley ? 'rgba(20,6,10,0.6)' : 'rgba(226,232,240,0.3)';
  ctx.lineWidth = 4;
  for (let x = -26; x <= 26; x += 17) {
    ctx.beginPath();
    ctx.moveTo(x, shY + 6);
    ctx.lineTo(x, 22);
    ctx.stroke();
  }
  ctx.fillStyle = '#92400e';
  ctx.fillRect(-26, -34, 22, 22);
  ctx.strokeStyle = '#07080d';
  ctx.lineWidth = 2;
  ctx.strokeRect(-26, -34, 22, 22);

  // Tattered clown collar
  cel(
    ctx,
    (c) => {
      c.moveTo(-36, shY - 2);
      c.lineTo(-16, shY + 14);
      c.lineTo(0, shY + 4);
      c.lineTo(16, shY + 14);
      c.lineTo(36, shY - 2);
      c.lineTo(32, shY - 12);
      c.lineTo(-32, shY - 12);
      c.closePath();
    },
    tone(smiley ? '#b91c1c' : '#cbd5e1', rim, -0.3),
    { split: 8, lineWidth: 2 }
  );

  // Head
  ctx.save();
  ctx.translate(0, shY - 46);
  if (pose === 'cower') ctx.rotate(0.24);

  // Clown tuft hair on sides (red-orange)
  cel(
    ctx,
    (c) => {
      c.arc(-26, -8, 15, 0, Math.PI * 2);
      c.arc(26, -8, 15, 0, Math.PI * 2);
    },
    tone('#b91c1c', rim, -0.35),
    { split: 0 }
  );

  // White painted face / stitched smiley mask
  cel(
    ctx,
    (c) => {
      c.ellipse(0, 0, 23, 27, 0, 0, Math.PI * 2);
    },
    tone(smiley ? '#f5efe6' : '#e6e8ef', rim, -0.22),
    { split: 8 }
  );

  // Red clown nose
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(0, 2, 6, 0, Math.PI * 2);
  ctx.fill();

  if (smiley) {
    // Glowing maniacal eyes & huge stitched grin mask
    ctx.save();
    ctx.fillStyle = '#ff2a2a';
    ctx.shadowColor = '#ff2a2a';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(-9, -6, 3.8, 0, Math.PI * 2);
    ctx.arc(9, -6, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Stitched wide red smile
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 4, 15, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.8;
    for (let sx = -10; sx <= 10; sx += 5) {
      ctx.beginPath();
      ctx.moveTo(sx, 12);
      ctx.lineTo(sx, 20);
      ctx.stroke();
    }
  } else {
    // Weeping clown sad blue tear streaks & downturned mouth
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(-9, 3, 2.5, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 3, 2.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-9, -6, 3, 0, Math.PI * 2);
    ctx.arc(9, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 20, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();

  // Front arm + weapon/prop
  const frontHand = drawArm(shFront, arms[2], arms[3], false);

  if (smiley && (pose === 'chainsaw' || pose === 'charge')) {
    drawChainsawRocket(ctx, frontHand[0] - 10, frontHand[1] - 4, lf, rim);
  } else if (pose === 'holdFlower') {
    // Small drooping rose
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(frontHand[0], frontHand[1]);
    ctx.lineTo(frontHand[0] + 16, frontHand[1] - 28);
    ctx.stroke();
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(frontHand[0] + 18, frontHand[1] - 30, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
