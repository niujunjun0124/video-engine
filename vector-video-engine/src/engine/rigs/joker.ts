import type { RigContext } from './index';
import {
  INK_ESPRESSO,
  drawCandleLightPool,
  drawContinuousLimb,
  limbEnd,
  softPaintedCell,
} from '../cel';
import { drawPortraitHead } from './portraitHead';

// 哭泣小丑 / 微笑小丑 裘克 (Joker / Weeping Clown / Smiley Face)
// Painted-Lore Cinema Edition: portrait-grade 3/4 face via drawPortraitHead + stitched smiley mask / tear makeup,
// continuous seamless limbs, soft-painted baggy patched suit, prosthetic leg, and chainsaw rocket.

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

  // Exhaust glow pool
  drawCandleLightPool(ctx, -34, 0, 56, {
    coreColor: '#fff3c4',
    midColor: '#ff7a1a',
    washColor: '#dc2626',
    intensity: 0.65,
    frame: lf,
    seed: 707,
  });

  softPaintedCell(ctx, (c) => c.roundRect(-24, -22, 130, 44, 14), {
    baseTop: '#b92b27',
    baseMid: '#8f1d24',
    baseBottom: '#4a0d12',
    gradBounds: [40, -24, 40, 24],
    split: 50,
    rim,
    outline: INK_ESPRESSO,
    lineWidth: 3.4,
  });

  ctx.fillStyle = '#eab308';
  ctx.fillRect(12, -20, 14, 40);
  ctx.fillRect(38, -20, 14, 40);

  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(106, -18);
      c.lineTo(158, 0);
      c.lineTo(106, 18);
      c.closePath();
    },
    {
      baseTop: '#e2e8f0',
      baseBottom: '#64748b',
      gradBounds: [130, -18, 130, 18],
      split: 132,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.6,
    }
  );
  ctx.restore();
}

export function drawJoker(rc: RigContext): void {
  const { ctx, actor, frame, localFrame: lf, scene } = rc;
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
  ctx.fillStyle = 'rgba(14, 10, 8, 0.46)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 78, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left baggy clown leg (continuous limb)
  const [lkx, lky] = limbEnd(-14, 6, 0.08 - stride, 78);
  const [lfx, lfy] = limbEnd(lkx, lky, -stride * 0.5, 76);
  drawContinuousLimb(ctx, -14, 6, lkx, lky, lfx, lfy, 32, 24, 18, {
    baseTop: smiley ? '#592330' : '#5b667d',
    baseBottom: smiley ? '#260d14' : '#2a303d',
    rim,
    outline: INK_ESPRESSO,
    lineWidth: 3.6,
    creaseAtElbow: true,
  });
  softPaintedCell(ctx, (c) => c.roundRect(lfx - 12, lfy - 9, 40, 17, 7), {
    baseTop: '#92400e',
    baseBottom: '#451a03',
    gradBounds: [lfx, lfy - 10, lfx, lfy + 10],
    rim,
    outline: INK_ESPRESSO,
    lineWidth: 3,
  });

  // Right prosthetic mechanical leg (义肢)
  const [rkx, rky] = limbEnd(16, 6, -0.06 + stride, 76);
  const [rfx, rfy] = limbEnd(rkx, rky, stride * 0.5, 78);
  drawContinuousLimb(ctx, 16, 6, rkx, rky, rkx, rky, 26, 20, 16, {
    baseTop: '#525866',
    baseBottom: '#262a33',
    rim,
    outline: INK_ESPRESSO,
    lineWidth: 3,
  });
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
  const drawArm = (sx: number, a1: number, a2: number, back: boolean): [number, number] => {
    const [ex, ey] = limbEnd(sx, shY, a1, 60);
    const [hx, hy] = limbEnd(ex, ey, a2, 52);
    drawContinuousLimb(ctx, sx, shY, ex, ey, hx, hy, 28, 22, 17, {
      baseTop: back ? (smiley ? '#47121c' : '#3d4557') : smiley ? '#731928' : '#606b82',
      baseBottom: back ? '#1f080d' : smiley ? '#330a12' : '#2d3340',
      rim: back ? undefined : rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.4,
      creaseAtElbow: true,
    });
    softPaintedCell(ctx, (c) => c.ellipse(hx, hy, 10, 11, -a2, 0, Math.PI * 2), {
      baseTop: '#ecd7c2',
      baseBottom: '#b8967c',
      gradBounds: [hx, hy - 10, hx, hy + 10],
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.5,
    });
    return [hx, hy];
  };

  drawArm(-38, arms[0], arms[1], true);

  // Soft-painted baggy patched clown torso
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(-42, shY);
      c.lineTo(42, shY);
      c.quadraticCurveTo(50, -30, 38, 26);
      c.lineTo(-38, 26);
      c.quadraticCurveTo(-50, -30, -42, shY);
      c.closePath();
    },
    {
      baseTop: smiley ? '#731928' : '#606b82',
      baseMid: smiley ? '#52111d' : '#475063',
      baseBottom: smiley ? '#29080f' : '#252a36',
      gradBounds: [0, shY, 0, 26],
      split: 12,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.8,
    }
  );

  // Stripes & sewn patch
  ctx.strokeStyle = smiley ? 'rgba(20, 6, 10, 0.55)' : 'rgba(230, 226, 218, 0.25)';
  ctx.lineWidth = 4;
  for (let x = -26; x <= 26; x += 17) {
    ctx.beginPath();
    ctx.moveTo(x, shY + 6);
    ctx.lineTo(x, 22);
    ctx.stroke();
  }
  softPaintedCell(ctx, (c) => c.rect(-26, -34, 22, 22), {
    baseTop: '#a16207',
    baseBottom: '#5c3406',
    gradBounds: [-26, -34, -4, -12],
    outline: INK_ESPRESSO,
    lineWidth: 2.2,
  });

  // Tattered clown collar
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(-38, shY - 2);
      c.lineTo(-16, shY + 15);
      c.lineTo(0, shY + 4);
      c.lineTo(16, shY + 15);
      c.lineTo(38, shY - 2);
      c.lineTo(32, shY - 12);
      c.lineTo(-32, shY - 12);
      c.closePath();
    },
    {
      baseTop: smiley ? '#c42b2b' : '#dedbd2',
      baseBottom: smiley ? '#6b1212' : '#9c978c',
      gradBounds: [0, shY - 12, 0, shY + 16],
      split: 10,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.8,
    }
  );

  // Portrait-grade 3/4 head via drawPortraitHead + iconic clown features
  ctx.save();
  ctx.translate(0, shY - 56);
  if (pose === 'cower') ctx.rotate(0.22);

  // Red-orange clown hair tufts behind ears
  for (const sx of [-28, 28]) {
    softPaintedCell(ctx, (c) => c.arc(sx, -8, 16, 0, Math.PI * 2), {
      baseTop: '#c2410c',
      baseBottom: '#6b1c06',
      gradBounds: [sx, -24, sx, 8],
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.8,
    });
  }

  drawPortraitHead(ctx, {
    scale: 0.45,
    jawShape: 'angular',
    yaw: 0.24,
    ageFactor: 0.34,
    expression: smiley ? 'smirk' : 'sorrow',
    skinBase: smiley ? '#ede7dc' : '#e0ddd5',
    irisColor: smiley ? '#dc2626' : '#334155',
    hairColor: '#9a3412',
    hairStyle: 'baldCap',
    beardStyle: 'none',
    warmBounceColor: scene.theme.accentGlow,
    warmBounceIntensity: 0.3,
    frame,
    seed: 602,
    drawNeck: true,
  });

  // Iconic Red Clown Nose
  softPaintedCell(ctx, (c) => c.arc(7, 2, 6.5, 0, Math.PI * 2), {
    baseTop: '#ef4444',
    baseBottom: '#7f1d1d',
    gradBounds: [7, -4, 7, 8],
    outline: INK_ESPRESSO,
    lineWidth: 2,
  });

  if (smiley) {
    // Grotesque wide stitched red smile over the mask
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(6, 6, 17, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 1.8;
    for (let sx = -6; sx <= 18; sx += 6) {
      ctx.beginPath();
      ctx.moveTo(sx, 14);
      ctx.lineTo(sx, 23);
      ctx.stroke();
    }
  } else {
    // Weeping Clown blue tear streaks under both eyes
    ctx.fillStyle = 'rgba(56, 189, 248, 0.82)';
    ctx.beginPath();
    ctx.ellipse(-4, 4, 2.6, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(16, 4, 2.6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Front arm + weapon / drooping rose
  const frontHand = drawArm(38, arms[2], arms[3], false);
  if (smiley && (pose === 'chainsaw' || pose === 'charge')) {
    drawChainsawRocket(ctx, frontHand[0] - 10, frontHand[1] - 4, lf, rim);
  } else if (pose === 'holdFlower') {
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(frontHand[0], frontHand[1]);
    ctx.lineTo(frontHand[0] + 16, frontHand[1] - 28);
    ctx.stroke();
    softPaintedCell(ctx, (c) => c.arc(frontHand[0] + 18, frontHand[1] - 30, 8, 0, Math.PI * 2), {
      baseTop: '#f43f5e',
      baseBottom: '#881337',
      gradBounds: [frontHand[0] + 18, frontHand[1] - 38, frontHand[0] + 18, frontHand[1] - 22],
      outline: INK_ESPRESSO,
      lineWidth: 2,
    });
  }

  ctx.restore();
}
