import type { RigContext } from './index';
import {
  INK_ESPRESSO,
  INK_FABRIC_SEAM,
  drawCandleLightPool,
  drawContinuousLimb,
  limbEnd,
  softPaintedCell,
} from '../cel';
import { drawPortraitHead, type ExpressionType } from './portraitHead';

// 杂技演员 麦克·莫顿 (Mike Morton) / 监管者「喧嚣」(Hullabaloo)
// Painted-Lore Cinema Edition: 70% detail budget on portrait-grade 3/4 face (drawPortraitHead),
// continuous Bezier sleeves/limbs (drawContinuousLimb), 4-layer soft-painted harlequin coat (softPaintedCell),
// warm espresso ink (#140e0c), and 3 glowing signature circus bombs.

type ArmPose = [number, number, number, number];

const ARM_POSES: Record<string, ArmPose> = {
  idle: [0.14, 0.1, -0.1, 0.22],
  juggle: [-0.45, -1.65, 0.45, 1.65],
  bow: [0.35, 0.6, 1.35, 1.15],
  throwBomb: [-0.35, -0.6, 2.15, 2.45],
  kneel: [0.42, 1.35, 0.3, 1.25],
  walk: [0, 0, 0, 0],
  despair: [0.55, 2.0, -0.55, -2.0],
  stageOpen: [-1.1, -1.5, 1.1, 1.5],
};

function drawCircusBomb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  topCol: string,
  botCol: string,
  glowCol: string,
  rim: string,
  frame: number
) {
  ctx.save();
  drawCandleLightPool(ctx, x, y, 42, {
    coreColor: '#fff4d6',
    midColor: glowCol,
    washColor: glowCol,
    intensity: 0.42,
    frame,
    seed: Math.round(x),
  });
  ctx.translate(x, y);
  softPaintedCell(ctx, (c) => c.arc(0, 0, 15, 0, Math.PI * 2), {
    baseTop: topCol,
    baseBottom: botCol,
    gradBounds: [0, -16, 0, 16],
    split: 4,
    rim,
    outline: INK_ESPRESSO,
    lineWidth: 2.5,
  });
  ctx.fillStyle = '#f5efe2';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(5, 0);
  ctx.lineTo(0, 8);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawMike(rc: RigContext): void {
  const { ctx, actor, frame, localFrame: lf, scene } = rc;
  const variant = actor.variant ?? 'acrobat';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const dark = variant === 'hullabaloo';

  const walking = pose === 'walk';
  const cyc = Math.sin(lf * 0.22);
  const breath = Math.sin(lf * 0.09) * 2.5;
  const kneel = pose === 'kneel';
  const bob = walking ? -Math.abs(cyc) * 6 : pose === 'juggle' ? Math.sin(lf * 0.25) * 4 : 0;

  let arms = ARM_POSES[pose] ?? ARM_POSES.idle;
  if (walking) arms = [-cyc * 0.45, -cyc * 0.45 + 0.4, cyc * 0.45, cyc * 0.45 + 0.4];
  if (pose === 'juggle') {
    const j = Math.sin(lf * 0.28) * 0.32;
    arms = [arms[0] + j, arms[1] + j, arms[2] - j, arms[3] - j];
  }

  const expr: ExpressionType =
    pose === 'kneel' || pose === 'despair'
      ? 'sorrow'
      : dark
        ? 'smirk'
        : pose === 'throwBomb'
          ? 'angry'
          : 'warm';

  ctx.save();
  ctx.translate(0, bob);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(14, 10, 8, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 168 - bob, 74, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, kneel ? 76 : 0);

  // Continuous seamless legs (Painted-Lore no-seam Bezier limbs)
  const drawLeg = (hx: number, a1: number, a2: number, topC: string, botC: string) => {
    const [kx, ky] = limbEnd(hx, 6, a1, 78);
    const [fx, fy] = limbEnd(kx, ky, a2, 76);
    drawContinuousLimb(ctx, hx, 6, kx, ky, fx, fy, 26, 20, 15, {
      baseTop: topC,
      baseBottom: botC,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.4,
      creaseAtElbow: true,
    });
    softPaintedCell(ctx, (c) => c.roundRect(fx - 12, fy - 9, 34, 16, 6), {
      baseTop: '#2c201b',
      baseBottom: '#140e0c',
      gradBounds: [fx, fy - 10, fx, fy + 8],
      split: fx + 6,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3,
    });
  };

  const legLTop = dark ? '#261f36' : '#32374a';
  const legLBot = dark ? '#120e1c' : '#191c26';
  const legRTop = dark ? '#541b2c' : '#a8252b';
  const legRBot = dark ? '#260b14' : '#5e1216';

  if (kneel) {
    drawLeg(-10, 0.22, -1.45, legLTop, legLBot);
    drawLeg(12, 1.45, 0.02, legRTop, legRBot);
  } else if (walking) {
    drawLeg(-10, -cyc * 0.4, -cyc * 0.4 - Math.max(0, cyc) * 0.45, legLTop, legLBot);
    drawLeg(12, cyc * 0.4, cyc * 0.4 - Math.max(0, -cyc) * 0.45, legRTop, legRBot);
  } else {
    drawLeg(-12, 0.06, 0.0, legLTop, legLBot);
    drawLeg(12, -0.06, 0.02, legRTop, legRBot);
  }

  const shY = -118 + breath;
  const drawArm = (sx: number, a1: number, a2: number, back: boolean): [number, number] => {
    const [ex, ey] = limbEnd(sx, shY, a1, 58);
    const [hx, hy] = limbEnd(ex, ey, a2, 52);
    drawContinuousLimb(ctx, sx, shY, ex, ey, hx, hy, 24, 19, 15, {
      baseTop: back ? (dark ? '#231326' : '#8a1e22') : dark ? '#3b1525' : '#c43235',
      baseBottom: back ? '#120a14' : dark ? '#1a0a12' : '#70181c',
      rim: back ? undefined : rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.2,
      creaseAtElbow: true,
    });
    // Warm ivory circus glove
    softPaintedCell(ctx, (c) => c.ellipse(hx, hy, 10, 11, -a2, 0, Math.PI * 2), {
      baseTop: '#eeebe4',
      baseBottom: '#c2bcb0',
      gradBounds: [hx, hy - 10, hx, hy + 10],
      split: hx + 2,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.4,
    });
    return [hx, hy];
  };

  drawArm(-34, arms[0], arms[1], true);

  // Soft-painted split harlequin circus coat
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(-38, shY);
      c.lineTo(0, shY);
      c.lineTo(0, 24);
      c.lineTo(-34, 24);
      c.closePath();
    },
    {
      baseTop: dark ? '#421628' : '#c43235',
      baseMid: dark ? '#2a0e1b' : '#9c2226',
      baseBottom: dark ? '#17080f' : '#631417',
      gradBounds: [0, shY, 0, 24],
      split: -12,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.8,
    }
  );
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(0, shY);
      c.lineTo(38, shY);
      c.lineTo(34, 24);
      c.lineTo(0, 24);
      c.closePath();
    },
    {
      baseTop: dark ? '#252136' : '#eeebe4',
      baseMid: dark ? '#181524' : '#d8d3c8',
      baseBottom: dark ? '#0f0d18' : '#b8b0a2',
      gradBounds: [0, shY, 0, 24],
      split: 16,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.8,
    }
  );

  // Harlequin diamonds & T3 fabric seam lines
  ctx.fillStyle = dark ? '#7f1d1d' : '#262936';
  for (let row = 0; row < 3; row++) {
    const dy = shY + 28 + row * 34;
    ctx.beginPath();
    ctx.moveTo(17, dy - 10);
    ctx.lineTo(26, dy);
    ctx.lineTo(17, dy + 10);
    ctx.lineTo(8, dy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = INK_FABRIC_SEAM;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, shY + 12);
  ctx.lineTo(0, 22);
  ctx.stroke();

  // Golden pom-pom buttons
  for (let i = 0; i < 3; i++) {
    softPaintedCell(ctx, (c) => c.arc(0, shY + 30 + i * 32, 6, 0, Math.PI * 2), {
      baseTop: dark ? '#fb7185' : '#fde047',
      baseBottom: dark ? '#881337' : '#b45309',
      gradBounds: [0, shY + 24 + i * 32, 0, shY + 36 + i * 32],
      outline: INK_ESPRESSO,
      lineWidth: 2,
    });
  }

  // Soft-painted ruffled circus collar (warm ivory, never pure #fff)
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(-40, shY - 4);
      for (let i = 0; i <= 6; i++) {
        c.lineTo(-40 + i * 13.3, shY + (i % 2 === 0 ? 15 : 0));
      }
      c.lineTo(40, shY - 12);
      c.lineTo(-40, shY - 12);
      c.closePath();
    },
    {
      baseTop: dark ? '#d4d1dc' : '#eeebe4',
      baseBottom: dark ? '#9a95a8' : '#c2bcb0',
      gradBounds: [0, shY - 14, 0, shY + 16],
      split: 12,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.8,
    }
  );

  // Portrait-grade 3/4 head via drawPortraitHead (70% detail budget!)
  const headTilt = pose === 'kneel' || pose === 'despair' ? 0.16 : pose === 'bow' ? 0.22 : 0;
  ctx.save();
  ctx.translate(0, shY - 56);
  ctx.rotate(headTilt);
  drawPortraitHead(ctx, {
    scale: 0.44,
    jawShape: 'sharpV',
    yaw: 0.28,
    ageFactor: dark ? 0.18 : 0.04,
    expression: expr,
    skinBase: dark ? '#dcd7e0' : '#eac5a6',
    irisColor: dark ? '#e11d48' : '#2563eb',
    hairColor: dark ? '#c4b183' : '#d6a447',
    hairStyle: 'shortSwept',
    beardStyle: 'none',
    warmBounceColor: scene.theme.accentGlow,
    warmBounceIntensity: 0.28,
    frame,
    seed: 501,
    drawNeck: true,
  });

  // Signature painted red diamond mark under right eye + cracked porcelain in Hullabaloo form
  ctx.fillStyle = dark ? '#be123c' : '#dc2626';
  ctx.beginPath();
  ctx.moveTo(14, 8);
  ctx.lineTo(18, 13);
  ctx.lineTo(14, 18);
  ctx.lineTo(10, 13);
  ctx.closePath();
  ctx.fill();

  if (dark) {
    ctx.strokeStyle = 'rgba(20, 14, 12, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(10, -24);
    ctx.lineTo(15, -6);
    ctx.lineTo(9, 10);
    ctx.lineTo(16, 22);
    ctx.stroke();
  }

  // Tilted circus jester cap with golden bell
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(-22, -32);
      c.lineTo(-6, -62);
      c.lineTo(20, -34);
      c.closePath();
    },
    {
      baseTop: dark ? '#6e1129' : '#d63031',
      baseBottom: dark ? '#2b0610' : '#7f1d1d',
      gradBounds: [0, -62, 0, -32],
      split: 2,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.8,
    }
  );
  softPaintedCell(ctx, (c) => c.arc(-6, -63, 6, 0, Math.PI * 2), {
    baseTop: '#fef08a',
    baseBottom: '#b45309',
    gradBounds: [-6, -70, -6, -56],
    outline: INK_ESPRESSO,
    lineWidth: 2,
  });
  ctx.restore();

  // Front arm
  const frontHand = drawArm(34, arms[2], arms[3], false);

  // Orbiting 3 signature colored circus bombs
  if (pose === 'juggle' || pose === 'stageOpen' || dark) {
    const specs: [string, string, string][] = [
      ['#f87171', '#991b1b', '#ef4444'],
      ['#7dd3fc', '#0369a1', '#38bdf8'],
      ['#fef08a', '#b45309', '#facc15'],
    ];
    for (let i = 0; i < 3; i++) {
      const a = lf * 0.11 + (i * Math.PI * 2) / 3;
      const bx = Math.cos(a) * 90;
      const by = shY - 72 + Math.sin(a) * 34;
      drawCircusBomb(ctx, bx, by, specs[i][0], specs[i][1], specs[i][2], rim, frame);
    }
  } else if (pose === 'throwBomb') {
    drawCircusBomb(ctx, frontHand[0] + 10, frontHand[1] - 6, '#f87171', '#991b1b', '#ef4444', rim, frame);
  }

  ctx.restore();
}
