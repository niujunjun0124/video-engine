import type { RigContext } from './index';
import { cel, limbEnd, limbPath, tone } from '../cel';

// 喧嚣马戏团群像配角：
// variant: 'dancer' (舞女 玛格丽莎 — 金发卷、绯红流苏舞裙、八音盒)
//        | 'sergi'  (微笑小丑/驯兽师 瑟吉 — 猩红礼服、高礼帽、皮鞭)
//        | 'spider' (蜘蛛 瓦尔莱塔 — 机械蛛足与茧形身躯)

export function drawCircusCast(rc: RigContext): void {
  const { ctx, actor, localFrame: lf, scene } = rc;
  const variant = actor.variant ?? 'dancer';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const breath = Math.sin(lf * 0.1) * 2.5;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 72, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 'dancer') {
    const spin = pose === 'dance' ? Math.sin(lf * 0.16) * 0.12 : 0;
    ctx.rotate(spin);
    const shY = -114 + breath;

    // Legs
    cel(ctx, limbPath(-10, 20, 0.06, 138, 18, 12), tone('#f2d5be', rim, -0.25), { split: -4 });
    cel(ctx, limbPath(12, 20, -0.08, 138, 18, 12), tone('#f2d5be', rim, -0.25), { split: 16 });
    // Red dance heels
    ctx.fillStyle = '#9f1239';
    ctx.beginPath();
    ctx.roundRect(-20, 152, 24, 12, 4);
    ctx.roundRect(6, 152, 24, 12, 4);
    ctx.fill();

    // Glamorous crimson & gold stage dress
    cel(
      ctx,
      (c) => {
        c.moveTo(-24, shY + 6);
        c.lineTo(24, shY + 6);
        c.lineTo(18, -10);
        c.lineTo(54, 72);
        c.quadraticCurveTo(0, 92, -54, 72);
        c.lineTo(-18, -10);
        c.closePath();
      },
      tone('#be123c', rim),
      { split: 12 }
    );
    // Gold fringe hem
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-52, 70);
    ctx.quadraticCurveTo(0, 88, 52, 70);
    ctx.stroke();

    // Arms
    const aL = pose === 'dance' ? -1.8 + Math.sin(lf * 0.18) * 0.25 : 0.25;
    const aR = pose === 'dance' ? 1.55 : pose === 'run' ? -0.8 : 0.45;
    cel(ctx, limbPath(-26, shY + 8, aL, 90, 14, 10), tone('#f2d5be', rim, -0.25), { split: -22 });
    const [hx, hy] = limbEnd(26, shY + 8, aR, 88);
    cel(ctx, limbPath(26, shY + 8, aR, 88, 14, 10), tone('#f2d5be', rim, -0.25), { split: 30 });

    // Iconic Music Box (八音盒) in hand
    cel(ctx, (c) => c.roundRect(hx - 14, hy - 14, 28, 22, 4), tone('#d97706', rim), { split: hx + 4, lineWidth: 2 });
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(hx, hy - 3, 5, 0, Math.PI * 2);
    ctx.fill();

    // Head with curly golden hair
    ctx.save();
    ctx.translate(0, shY - 36);
    cel(
      ctx,
      (c) => {
        c.arc(0, -4, 27, 0, Math.PI * 2);
        c.arc(-20, 12, 14, 0, Math.PI * 2);
        c.arc(20, 12, 14, 0, Math.PI * 2);
      },
      tone('#eab308', rim, -0.35),
      { split: 6 }
    );
    cel(ctx, (c) => c.ellipse(0, 2, 17, 21, 0, 0, Math.PI * 2), tone('#f4d8c0', rim, -0.25), { split: 6 });
    // Eyes & crimson lips
    ctx.fillStyle = '#1e1b2e';
    ctx.beginPath();
    ctx.arc(-6, 0, 2.8, 0, Math.PI * 2);
    ctx.arc(6, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.ellipse(0, 11, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Feather headpiece
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -22);
    ctx.quadraticCurveTo(28, -42, 34, -20);
    ctx.stroke();
    ctx.restore();
  } else if (variant === 'sergi') {
    const shY = -120 + breath;
    // Legs
    cel(ctx, limbPath(-12, 8, 0.04, 152, 26, 18), tone('#1e1b2e', rim), { split: -6 });
    cel(ctx, limbPath(12, 8, -0.04, 152, 26, 18), tone('#1e1b2e', rim), { split: 18 });
    // Crimson ringmaster tailcoat
    cel(
      ctx,
      (c) => {
        c.moveTo(-38, shY);
        c.lineTo(38, shY);
        c.lineTo(44, 62);
        c.lineTo(-44, 62);
        c.closePath();
      },
      tone('#991b1b', rim),
      { split: 10 }
    );
    // Arms + Whip
    const whipAngle = pose === 'whip' ? 1.85 + Math.sin(lf * 0.35) * 0.45 : 0.4;
    cel(ctx, limbPath(-36, shY + 6, 0.2, 100, 22, 16), tone('#7f1d1d', rim), { split: -30 });
    const [hx, hy] = limbEnd(36, shY + 6, whipAngle, 96);
    cel(ctx, limbPath(36, shY + 6, whipAngle, 96, 22, 16), tone('#991b1b', rim), { split: 40 });
    if (pose === 'whip') {
      ctx.strokeStyle = '#29150c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(hx + 75, hy - 40 + Math.sin(lf * 0.4) * 30, hx + 150, hy + 25);
      ctx.stroke();
    }
    // Head + Top hat
    ctx.save();
    ctx.translate(0, shY - 44);
    cel(ctx, (c) => c.ellipse(0, 0, 19, 23, 0, 0, Math.PI * 2), tone('#eed2ba', rim, -0.26), { split: 7 });
    // Top hat
    cel(ctx, (c) => c.rect(-22, -52, 44, 34), tone('#18181b', rim), { split: 6 });
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-22, -26, 44, 7);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-32, -20, 64, 6);
    // Smirk
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-6, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.quadraticCurveTo(2, 14, 9, 8);
    ctx.stroke();
    ctx.restore();
  } else if (variant === 'spider') {
    // 蜘蛛 瓦尔莱塔 (Violetta): mechanical spider prosthetics + cocoon body
    const broken = pose === 'fallen';
    ctx.translate(0, broken ? 70 : 10);
    // 6 mechanical legs
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 7;
    const legCount = broken ? 2 : 6;
    for (let i = 0; i < legCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const idx = Math.floor(i / 2);
      const lift = Math.sin(lf * 0.14 + i) * 10;
      ctx.beginPath();
      ctx.moveTo(side * 24, 20 + idx * 14);
      ctx.lineTo(side * (85 + idx * 18), -10 + idx * 18 + lift);
      ctx.lineTo(side * (120 + idx * 16), 130);
      ctx.stroke();
    }
    // Cocoon torso
    cel(ctx, (c) => c.ellipse(0, 32, 46, 56, 0, 0, Math.PI * 2), tone('#332c3d', rim), { split: 14 });
    // Head
    cel(ctx, (c) => c.arc(0, -34, 22, 0, Math.PI * 2), tone('#d6d3d1', rim, -0.3), { split: 6 });
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-7, -36, 3.2, 0, Math.PI * 2);
    ctx.arc(7, -36, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
