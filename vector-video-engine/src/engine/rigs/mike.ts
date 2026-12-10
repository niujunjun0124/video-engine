import type { RigContext } from './index';
import { cel, limbEnd, limbPath, tone } from '../cel';

// 杂技演员 麦克·莫顿 (Mike Morton) / 监管者「喧嚣」(Hullabaloo)
// variant: 'acrobat' (curly blonde hair, ruffled collar, diamond jester circus coat, 3 colored bombs)
//        | 'hullabaloo' (cracked porcelain makeup, dark crimson-black circus coat, eerie glowing eyes, 3 neon orbs)

type ArmPose = [number, number, number, number];

const ARM_POSES: Record<string, ArmPose> = {
  idle: [0.14, 0.1, -0.1, 0.22],
  juggle: [-0.45, -1.65, 0.45, 1.65],
  bow: [0.35, 0.6, 1.35, 1.15],
  throwBomb: [-0.35, -0.6, 2.25, 2.55],
  kneel: [0.42, 1.35, 0.3, 1.25],
  walk: [0, 0, 0, 0],
  despair: [0.55, 2.0, -0.55, -2.0],
  stageOpen: [-1.15, -1.55, 1.15, 1.55],
};

function drawBomb(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, rim: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  cel(ctx, (c) => c.arc(0, 0, 15, 0, Math.PI * 2), tone(color, rim, -0.35), { split: 4, lineWidth: 2.2 });
  // Star / diamond stripe on circus bomb
  ctx.fillStyle = '#fff9e6';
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
  const { ctx, actor, localFrame: lf, scene } = rc;
  const variant = actor.variant ?? 'acrobat';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const dark = variant === 'hullabaloo';

  const walking = pose === 'walk';
  const cyc = Math.sin(lf * 0.22);
  const breath = Math.sin(lf * 0.1) * 2.5;
  const kneel = pose === 'kneel';
  const bob = walking ? -Math.abs(cyc) * 6 : pose === 'juggle' ? Math.sin(lf * 0.25) * 4 : 0;

  let arms = ARM_POSES[pose] ?? ARM_POSES.idle;
  if (walking) arms = [-cyc * 0.45, -cyc * 0.45 + 0.4, cyc * 0.45, cyc * 0.45 + 0.4];
  if (pose === 'juggle') {
    const j = Math.sin(lf * 0.28) * 0.32;
    arms = [arms[0] + j, arms[1] + j, arms[2] - j, arms[3] - j];
  }

  const coatA = dark ? '#2a1019' : '#b92b27';
  const coatB = dark ? '#141322' : '#f4efe6';
  const skin = dark ? '#e8e4ee' : '#f4d9c0';
  const hair = dark ? '#d8c593' : '#e8be5a';
  const skinT = tone(skin, rim, -0.26);

  ctx.save();
  ctx.translate(0, bob);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 168 - bob, 72, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, kneel ? 78 : 0);

  // Legs (circus harlequin trousers + pointed boots)
  const legL = tone(dark ? '#181424' : '#262936', rim);
  const legR = tone(dark ? '#381320' : '#8f1f24', rim);
  const drawLeg = (hx: number, a1: number, a2: number, t: typeof legL) => {
    const [kx, ky] = limbEnd(hx, 4, a1, 78);
    const [fx, fy] = limbEnd(kx, ky, a2, 78);
    cel(ctx, limbPath(hx, 4, a1, 78, 26, 20), t, { split: hx + 4 });
    cel(ctx, limbPath(kx, ky, a2, 74, 20, 16), t, { split: kx + 3 });
    cel(ctx, (c) => c.roundRect(fx - 12, fy - 10, 34, 16, 6), tone('#1b1210', rim, -0.4), { split: fx + 6 });
  };

  if (kneel) {
    drawLeg(-10, 0.22, -1.45, legL);
    drawLeg(12, 1.45, 0.02, legR);
  } else if (walking) {
    drawLeg(-10, -cyc * 0.4, -cyc * 0.4 - Math.max(0, cyc) * 0.45, legL);
    drawLeg(12, cyc * 0.4, cyc * 0.4 - Math.max(0, -cyc) * 0.45, legR);
  } else {
    drawLeg(-12, 0.06, 0.0, legL);
    drawLeg(12, -0.06, 0.02, legR);
  }

  const shY = -118 + breath;
  const shBack: [number, number] = [-34, shY];
  const shFront: [number, number] = [34, shY];

  const drawArm = (sh: [number, number], a1: number, a2: number, back: boolean) => {
    const [ex, ey] = limbEnd(sh[0], sh[1], a1, 58);
    const [hx, hy] = limbEnd(ex, ey, a2, 54);
    const t = tone(back ? (dark ? '#171224' : '#8a1e1c') : coatA, rim);
    cel(ctx, limbPath(sh[0], sh[1], a1, 58, 24, 20), t, { split: sh[0] + 4 });
    cel(ctx, limbPath(ex, ey, a2, 48, 20, 16), t, { split: ex + 4 });
    // White glove hand
    cel(ctx, (c) => c.ellipse(hx, hy, 10, 11, -a2, 0, Math.PI * 2), tone('#f2efe9', rim, -0.22), { split: hx + 2 });
    return [hx, hy] as [number, number];
  };

  drawArm(shBack, arms[0], arms[1], true);

  // Split harlequin circus torso
  cel(
    ctx,
    (c) => {
      c.moveTo(-36, shY);
      c.lineTo(0, shY);
      c.lineTo(0, 22);
      c.lineTo(-32, 22);
      c.closePath();
    },
    tone(coatA, rim),
    { split: -14 }
  );
  cel(
    ctx,
    (c) => {
      c.moveTo(0, shY);
      c.lineTo(36, shY);
      c.lineTo(32, 22);
      c.lineTo(0, 22);
      c.closePath();
    },
    tone(coatB, rim, -0.25),
    { split: 16 }
  );

  // Harlequin diamond pattern on right half
  ctx.fillStyle = dark ? '#7f1d1d' : '#1f2937';
  for (let row = 0; row < 3; row++) {
    const dy = shY + 24 + row * 34;
    ctx.beginPath();
    ctx.moveTo(16, dy - 10);
    ctx.lineTo(25, dy);
    ctx.lineTo(16, dy + 10);
    ctx.lineTo(7, dy);
    ctx.closePath();
    ctx.fill();
  }

  // Pom-pom buttons
  ctx.fillStyle = dark ? '#e11d48' : '#f59e0b';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, shY + 26 + i * 32, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Circus ruffled collar (荷叶领)
  cel(
    ctx,
    (c) => {
      c.moveTo(-38, shY - 4);
      for (let i = 0; i <= 6; i++) {
        const px = -38 + i * 12.6;
        const py = shY + (i % 2 === 0 ? 12 : -2);
        c.lineTo(px, py);
      }
      c.lineTo(38, shY - 12);
      c.lineTo(-38, shY - 12);
      c.closePath();
    },
    tone(dark ? '#cbd5e1' : '#fff8ec', rim, -0.25),
    { split: 10, lineWidth: 2 }
  );

  // Head
  const headTilt = pose === 'kneel' || pose === 'despair' ? 0.2 : pose === 'bow' ? 0.25 : 0;
  ctx.save();
  ctx.translate(0, shY - 44);
  ctx.rotate(headTilt);

  // Fluffy curly blonde hair silhouette
  cel(
    ctx,
    (c) => {
      c.arc(0, -10, 30, 0, Math.PI * 2);
      c.arc(-22, -4, 15, 0, Math.PI * 2);
      c.arc(22, -4, 15, 0, Math.PI * 2);
      c.arc(-14, -26, 15, 0, Math.PI * 2);
      c.arc(14, -26, 15, 0, Math.PI * 2);
      c.arc(0, -30, 16, 0, Math.PI * 2);
    },
    tone(hair, rim, -0.32),
    { split: 6 }
  );

  // Face
  cel(
    ctx,
    (c) => {
      c.moveTo(-17, -10);
      c.quadraticCurveTo(-18, 16, 0, 25);
      c.quadraticCurveTo(18, 16, 17, -10);
      c.quadraticCurveTo(0, -18, -17, -10);
      c.closePath();
    },
    skinT,
    { split: 8 }
  );

  // Eyes (bright blue for acrobat, glowing red/gold cracked porcelain for hullabaloo)
  if (dark) {
    // Cracked porcelain line
    ctx.strokeStyle = '#1e1b2e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(8, -12);
    ctx.lineTo(12, 0);
    ctx.lineTo(6, 12);
    ctx.stroke();
    ctx.save();
    ctx.fillStyle = '#ff2e63';
    ctx.shadowColor = '#ff2e63';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(-6, 1, 3.6, 0, Math.PI * 2);
    ctx.arc(9, 1, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-6, 1, 4.2, 0, Math.PI * 2);
    ctx.arc(9, 1, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.arc(-5, 0, 2.2, 0, Math.PI * 2);
    ctx.arc(10, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Painted star / tear mark under eye + smile
  ctx.fillStyle = dark ? '#e11d48' : '#ef4444';
  ctx.beginPath();
  ctx.moveTo(10, 8);
  ctx.lineTo(13, 12);
  ctx.lineTo(10, 16);
  ctx.lineTo(7, 12);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = dark ? '#881337' : '#7c2d12';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (pose === 'kneel' || pose === 'despair') {
    ctx.arc(2, 19, 6, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(2, 11, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  // Tiny tilted jester cap
  cel(
    ctx,
    (c) => {
      c.moveTo(-18, -26);
      c.lineTo(-4, -52);
      c.lineTo(16, -28);
      c.closePath();
    },
    tone(dark ? '#4c0519' : '#dc2626', rim),
    { split: 0, lineWidth: 2 }
  );
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-4, -53, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front arm
  const frontHand = drawArm(shFront, arms[2], arms[3], false);

  // Signature 3 colored bombs orbiting when juggling / stageOpen / hullabaloo
  if (pose === 'juggle' || pose === 'stageOpen' || dark) {
    const colors = ['#ef4444', '#38bdf8', '#facc15'];
    for (let i = 0; i < 3; i++) {
      const a = lf * 0.12 + (i * Math.PI * 2) / 3;
      const bx = Math.cos(a) * 86;
      const by = shY - 68 + Math.sin(a) * 34;
      drawBomb(ctx, bx, by, colors[i], rim);
    }
  } else if (pose === 'throwBomb') {
    drawBomb(ctx, frontHand[0] + 10, frontHand[1] - 6, '#ef4444', rim);
  }

  ctx.restore();
}
