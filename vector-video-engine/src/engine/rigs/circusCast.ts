import type { RigContext } from './index';
import {
  INK_ESPRESSO,
  drawCandleLightPool,
  drawContinuousLimb,
  limbEnd,
  softPaintedCell,
} from '../cel';
import { drawPortraitHead } from './portraitHead';

// 喧嚣马戏团群像配角 (Painted-Lore Cinema Edition):
// variant: 'dancer' (舞女 玛格丽莎 — drawPortraitHead 3/4 柔绘肖像、绯红金边流苏舞裙、八音盒)
//        | 'sergi'  (微笑小丑/驯兽师 瑟吉 — drawPortraitHead 傲慢冷笑、高礼帽、猩红燕尾服与皮鞭)
//        | 'spider' (蜘蛛 瓦尔莱塔 — 柔绘机械蛛足与茧形身躯)

export function drawCircusCast(rc: RigContext): void {
  const { ctx, actor, frame, localFrame: lf, scene } = rc;
  const variant = actor.variant ?? 'dancer';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const breath = Math.sin(lf * 0.1) * 2.5;

  ctx.save();
  ctx.fillStyle = 'rgba(14, 10, 8, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 72, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 'dancer') {
    const spin = pose === 'dance' ? Math.sin(lf * 0.16) * 0.1 : 0;
    ctx.rotate(spin);
    const shY = -114 + breath;

    // Seamless legs
    drawContinuousLimb(ctx, -10, 22, -12, 90, -14, 156, 17, 13, 10, {
      baseTop: '#f0cdb2',
      baseBottom: '#c29374',
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.8,
    });
    drawContinuousLimb(ctx, 12, 22, 14, 90, 18, 156, 17, 13, 10, {
      baseTop: '#f0cdb2',
      baseBottom: '#c29374',
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.8,
    });

    // Glamorous soft-painted crimson & gold stage dress
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-24, shY + 6);
        c.lineTo(24, shY + 6);
        c.lineTo(18, -10);
        c.lineTo(56, 74);
        c.quadraticCurveTo(0, 94, -56, 74);
        c.lineTo(-18, -10);
        c.closePath();
      },
      {
        baseTop: '#d6244c',
        baseMid: '#a31636',
        baseBottom: '#590a1d',
        gradBounds: [0, shY, 0, 90],
        split: 14,
        rim,
        outline: INK_ESPRESSO,
        lineWidth: 3.6,
      }
    );
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-54, 72);
    ctx.quadraticCurveTo(0, 90, 54, 72);
    ctx.stroke();

    // Seamless arms
    const aL = pose === 'dance' ? -1.75 + Math.sin(lf * 0.18) * 0.22 : 0.25;
    const aR = pose === 'dance' ? 1.5 : pose === 'run' ? -0.8 : 0.45;
    const [elx, ely] = limbEnd(-26, shY + 8, aL, 46);
    const [hlx, hly] = limbEnd(elx, ely, aL + 0.1, 42);
    drawContinuousLimb(ctx, -26, shY + 8, elx, ely, hlx, hly, 14, 11, 9, {
      baseTop: '#f0cdb2',
      baseBottom: '#c29374',
      outline: INK_ESPRESSO,
      lineWidth: 2.6,
    });
    const [erx, ery] = limbEnd(26, shY + 8, aR, 46);
    const [hx, hy] = limbEnd(erx, ery, aR - 0.1, 42);
    drawContinuousLimb(ctx, 26, shY + 8, erx, ery, hx, hy, 14, 11, 9, {
      baseTop: '#f0cdb2',
      baseBottom: '#c29374',
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.6,
    });

    // Glowing golden Music Box (八音盒)
    drawCandleLightPool(ctx, hx, hy - 4, 44, {
      coreColor: '#fef9c3',
      midColor: '#fbbf24',
      washColor: '#f59e0b',
      intensity: 0.45,
      frame,
      seed: 803,
    });
    softPaintedCell(ctx, (c) => c.roundRect(hx - 14, hy - 14, 28, 22, 4), {
      baseTop: '#f59e0b',
      baseBottom: '#92400e',
      gradBounds: [hx, hy - 14, hx, hy + 8],
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 2.4,
    });

    // Portrait-grade 3/4 head via drawPortraitHead
    ctx.save();
    ctx.translate(0, shY - 46);
    drawPortraitHead(ctx, {
      scale: 0.42,
      jawShape: 'softOval',
      yaw: 0.25,
      ageFactor: 0.05,
      expression: pose === 'run' ? 'shock' : 'warm',
      skinBase: '#f0cdb2',
      irisColor: '#2563eb',
      hairColor: '#d9a434',
      hairStyle: 'longFlow',
      beardStyle: 'none',
      warmBounceColor: scene.theme.accentGlow,
      warmBounceIntensity: 0.3,
      frame,
      seed: 703,
      drawNeck: true,
    });
    // Golden feather headpiece
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(14, -28);
    ctx.quadraticCurveTo(36, -54, 42, -26);
    ctx.stroke();
    ctx.restore();
  } else if (variant === 'sergi') {
    const shY = -120 + breath;
    drawContinuousLimb(ctx, -12, 8, -14, 84, -14, 160, 26, 20, 16, {
      baseTop: '#262336',
      baseBottom: '#100e18',
      outline: INK_ESPRESSO,
      lineWidth: 3.4,
    });
    drawContinuousLimb(ctx, 12, 8, 14, 84, 14, 160, 26, 20, 16, {
      baseTop: '#2e2a40',
      baseBottom: '#14121f',
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.4,
    });

    // Soft-painted crimson ringmaster tailcoat
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-38, shY);
        c.lineTo(38, shY);
        c.lineTo(44, 62);
        c.lineTo(-44, 62);
        c.closePath();
      },
      {
        baseTop: '#b91c1c',
        baseMid: '#8a1515',
        baseBottom: '#450a0a',
        gradBounds: [0, shY, 0, 62],
        split: 12,
        rim,
        outline: INK_ESPRESSO,
        lineWidth: 3.8,
      }
    );

    const whipAngle = pose === 'whip' ? 1.85 + Math.sin(lf * 0.35) * 0.45 : 0.4;
    const [elx, ely] = limbEnd(-36, shY + 6, 0.2, 52);
    const [hlx, hly] = limbEnd(elx, ely, 0.25, 48);
    drawContinuousLimb(ctx, -36, shY + 6, elx, ely, hlx, hly, 22, 18, 15, {
      baseTop: '#8a1515',
      baseBottom: '#450a0a',
      outline: INK_ESPRESSO,
      lineWidth: 3.2,
    });
    const [erx, ery] = limbEnd(36, shY + 6, whipAngle, 52);
    const [hx, hy] = limbEnd(erx, ery, whipAngle, 48);
    drawContinuousLimb(ctx, 36, shY + 6, erx, ery, hx, hy, 22, 18, 15, {
      baseTop: '#b91c1c',
      baseBottom: '#5c0e0e',
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.2,
    });

    if (pose === 'whip') {
      ctx.strokeStyle = INK_ESPRESSO;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(hx + 75, hy - 40 + Math.sin(lf * 0.4) * 30, hx + 152, hy + 26);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(0, shY - 54);
    drawPortraitHead(ctx, {
      scale: 0.44,
      jawShape: 'angular',
      yaw: 0.28,
      ageFactor: 0.22,
      expression: 'smirk',
      skinBase: '#ebd0b7',
      irisColor: '#3f2e22',
      hairColor: '#291c14',
      hairStyle: 'shortSwept',
      beardStyle: 'stubble',
      warmBounceColor: scene.theme.accentGlow,
      warmBounceIntensity: 0.25,
      frame,
      seed: 804,
      drawNeck: true,
    });
    // Ringmaster top hat
    softPaintedCell(ctx, (c) => c.rect(-24, -64, 48, 36), {
      baseTop: '#26232b',
      baseBottom: '#110f14',
      gradBounds: [0, -64, 0, -28],
      split: 8,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3,
    });
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-24, -36, 48, 7);
    ctx.fillStyle = INK_ESPRESSO;
    ctx.fillRect(-35, -30, 70, 6);
    ctx.restore();
  } else if (variant === 'spider') {
    const broken = pose === 'fallen';
    ctx.translate(0, broken ? 70 : 10);
    ctx.strokeStyle = '#525b6e';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    const legCount = broken ? 2 : 6;
    for (let i = 0; i < legCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const idx = Math.floor(i / 2);
      const lift = Math.sin(lf * 0.14 + i) * 10;
      ctx.beginPath();
      ctx.moveTo(side * 24, 20 + idx * 14);
      ctx.lineTo(side * (88 + idx * 18), -10 + idx * 18 + lift);
      ctx.lineTo(side * (124 + idx * 16), 130);
      ctx.stroke();
    }
    softPaintedCell(ctx, (c) => c.ellipse(0, 32, 48, 58, 0, 0, Math.PI * 2), {
      baseTop: '#473d54',
      baseMid: '#31293b',
      baseBottom: '#1a1521',
      gradBounds: [0, -26, 0, 90],
      split: 14,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.6,
    });
    ctx.save();
    ctx.translate(0, -40);
    drawPortraitHead(ctx, {
      scale: 0.38,
      jawShape: 'softOval',
      yaw: 0.18,
      ageFactor: 0.25,
      expression: 'sorrow',
      skinBase: '#d6d1cc',
      irisColor: '#334155',
      hairColor: '#27232b',
      hairStyle: 'baldCap',
      beardStyle: 'none',
      frame,
      seed: 905,
      drawNeck: false,
    });
    ctx.restore();
  }

  ctx.restore();
}
