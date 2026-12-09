import type { RigContext } from './index';
import { cel, limbEnd, limbPath, tone, boltPath } from '../cel';
import { mulberry32 } from '../math';

// 隐士 · 阿尔瓦·洛伦兹 (Alva Lorenz)
// variant: 'scholar' (former inventor, frock coat) | 'hermit' (white hair, dark hooded robe, electromagnetic staff)
// Reference: white swept-back hair, white beard & mustache, round glasses, dark academic robe with hood
// draped on the back, long metal staff topped with an electromagnetic ring + glowing orb.

type ArmPose = [number, number, number, number]; // backUpper, backFore, frontUpper, frontFore

const ARM_POSES: Record<string, ArmPose> = {
  idle: [0.12, 0.08, -0.06, 0.32],
  lecture: [0.18, 0.55, 2.25, 2.05],
  staffRaise: [0.55, 1.15, 2.85, 3.05],
  castCharge: [1.15, 1.45, 1.45, 1.6],
  holdPapers: [0.4, 1.45, 0.22, 1.35],
  reachOut: [0.1, 0.12, 1.3, 1.45],
  behindBack: [-0.35, -1.25, -0.4, -1.3],
  shout: [0.3, 0.9, 1.6, 1.95],
  kneel: [0.5, 1.5, 0.3, 1.4],
  fallen: [0.9, 1.2, 1.6, 1.8],
};

export function drawAlva(rc: RigContext): void {
  const { ctx, actor, localFrame, scene } = rc;
  const variant = actor.variant ?? 'hermit';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const hermit = variant === 'hermit';
  const lf = localFrame;

  const breath = Math.sin(lf * 0.08) * 2.5;
  const arms = ARM_POSES[pose] ?? ARM_POSES.idle;
  const swing = pose === 'idle' ? Math.sin(lf * 0.07) * 0.05 : pose === 'staffRaise' ? Math.sin(lf * 0.2) * 0.06 : 0;
  const kneel = pose === 'kneel';
  const fallen = pose === 'fallen';

  // Palette
  const robe = hermit ? '#1c2132' : '#5a3d2a';
  const robeInner = hermit ? '#2c3348' : '#7a5a3a';
  const trim = hermit ? '#b9a26a' : '#c9a75a';
  const skin = hermit ? '#ddd2c6' : '#ecd6c0';
  const hair = hermit ? '#eef1f6' : '#7a6a5a';
  const lens = hermit ? '#cfd6e0' : '#c9a24a';

  ctx.save();
  if (fallen) {
    ctx.translate(0, 120);
    ctx.rotate(-1.42);
  }

  // Ground shadow
  if (!fallen) {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 168, 92, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const bodyY = kneel ? 70 : 0;
  ctx.translate(0, bodyY);

  const shY = -122 + breath;
  const shBack: [number, number] = [-40, shY];
  const shFront: [number, number] = [40, shY];

  const sleeve = tone(robe, rim);
  const skinT = tone(skin, rim, -0.28);

  const drawArm = (sh: [number, number], a1: number, a2: number, back: boolean) => {
    const [ex, ey] = limbEnd(sh[0], sh[1], a1, 62);
    const [hx, hy] = limbEnd(ex, ey, a2, 56);
    const t = back ? tone(robe, rim, -0.55) : sleeve;
    // Wide hermit sleeves flare at the forearm
    cel(ctx, limbPath(sh[0], sh[1], a1, 62, 30, 26), t, { split: sh[0] + 6 });
    cel(ctx, limbPath(ex, ey, a2, 50, 26, hermit ? 38 : 22), t, { split: ex + 4 });
    // Cuff trim
    ctx.save();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 3;
    const [cx, cy] = limbEnd(ex, ey, a2, 48);
    ctx.beginPath();
    ctx.arc(cx, cy, hermit ? 17 : 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Hand
    cel(ctx, (c) => c.ellipse(hx, hy, 10, 12, -a2, 0, Math.PI * 2), skinT, { split: hx + 2 });
    return [hx, hy] as [number, number];
  };

  // 1. Back arm
  const backHand = drawArm(shBack, arms[0] + swing, arms[1] + swing, true);

  // 2. Hood & cape mass behind the shoulders (hermit)
  if (hermit) {
    cel(
      ctx,
      (c) => {
        c.moveTo(-52, shY + 6);
        c.quadraticCurveTo(-60, shY - 52, -10, shY - 58);
        c.quadraticCurveTo(30, shY - 60, 44, shY - 20);
        c.quadraticCurveTo(48, shY + 20, 30, shY + 60);
        c.lineTo(-40, shY + 64);
        c.closePath();
      },
      tone('#141826', rim, -0.5),
      { split: 0 }
    );
  }

  // 3. Legs (scholar) / robe hem
  const legT = tone(hermit ? '#11141f' : '#2a2522', rim);
  if (!hermit) {
    if (kneel) {
      cel(ctx, limbPath(14, 0, 1.45, 78, 30, 24), legT, { split: 20 });
      cel(ctx, limbPath(14 + 77, 10, 0.02, 82, 24, 20), legT, { split: 92 });
      cel(ctx, limbPath(-12, 0, 0.2, 78, 30, 24), tone('#1d1917', rim), { split: -6 });
      cel(ctx, limbPath(4, 76, -1.45, 70, 24, 18), tone('#1d1917', rim), { split: 0 });
    } else {
      cel(ctx, limbPath(-16, 10, 0.04, 150, 30, 20), tone('#1d1917', rim), { split: -10 });
      cel(ctx, limbPath(16, 10, -0.04, 150, 30, 20), legT, { split: 22 });
      // Boots
      ctx.fillStyle = '#120e0c';
      ctx.beginPath();
      ctx.roundRect(-34, 152, 36, 16, 6);
      ctx.roundRect(4, 152, 40, 16, 6);
      ctx.fill();
    }
  }

  // 4. Torso / robe
  const hemSway = Math.sin(lf * 0.06) * 6;
  if (hermit) {
    // Long flowing robe
    cel(
      ctx,
      (c) => {
        c.moveTo(-44, shY);
        c.lineTo(44, shY);
        c.quadraticCurveTo(58, 40, 78 + hemSway, kneel ? 90 : 166);
        c.lineTo(-74 + hemSway, kneel ? 94 : 166);
        c.quadraticCurveTo(-56, 40, -44, shY);
        c.closePath();
      },
      tone(robe, rim),
      { split: 8 }
    );
    // Inner robe panel
    cel(
      ctx,
      (c) => {
        c.moveTo(-14, shY + 8);
        c.lineTo(16, shY + 8);
        c.lineTo(26 + hemSway * 0.6, kneel ? 90 : 164);
        c.lineTo(-22 + hemSway * 0.6, kneel ? 92 : 164);
        c.closePath();
      },
      tone(robeInner, rim, -0.35),
      { split: 4 }
    );
    // Gold trim lines and hem band
    ctx.save();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, shY + 8);
    ctx.lineTo(-22 + hemSway * 0.6, kneel ? 92 : 164);
    ctx.moveTo(16, shY + 8);
    ctx.lineTo(26 + hemSway * 0.6, kneel ? 90 : 164);
    ctx.stroke();
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(-70 + hemSway, kneel ? 84 : 154);
    ctx.lineTo(74 + hemSway, kneel ? 82 : 154);
    ctx.stroke();
    ctx.restore();
    // Sash belt with electrode buckle
    cel(ctx, (c) => c.roundRect(-46, -16, 92, 16, 4), tone('#3a2a4a', rim), { split: 10 });
    ctx.save();
    ctx.fillStyle = '#7dd3fc';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, -8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Shoulder capelet (layered)
    cel(
      ctx,
      (c) => {
        c.moveTo(-50, shY + 4);
        c.quadraticCurveTo(-30, shY - 14, 0, shY - 14);
        c.quadraticCurveTo(30, shY - 14, 50, shY + 4);
        c.lineTo(42, shY + 50);
        c.lineTo(22, shY + 34);
        c.lineTo(0, shY + 56);
        c.lineTo(-22, shY + 34);
        c.lineTo(-42, shY + 50);
        c.closePath();
      },
      tone('#262c42', rim),
      { split: 6 }
    );
    ctx.strokeStyle = trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-42, shY + 50);
    ctx.lineTo(-22, shY + 34);
    ctx.lineTo(0, shY + 56);
    ctx.lineTo(22, shY + 34);
    ctx.lineTo(42, shY + 50);
    ctx.stroke();
  } else {
    // Frock coat
    cel(
      ctx,
      (c) => {
        c.moveTo(-42, shY);
        c.lineTo(42, shY);
        c.lineTo(50, kneel ? 40 : 70);
        c.lineTo(30, kneel ? 52 : 96);
        c.lineTo(-30, kneel ? 52 : 96);
        c.lineTo(-50, kneel ? 40 : 70);
        c.closePath();
      },
      tone(robe, rim),
      { split: 6 }
    );
    // Waistcoat + shirt + cravat
    cel(
      ctx,
      (c) => {
        c.moveTo(-18, shY + 4);
        c.lineTo(18, shY + 4);
        c.lineTo(20, 12);
        c.lineTo(0, 22);
        c.lineTo(-20, 12);
        c.closePath();
      },
      tone(robeInner, rim),
      { split: 4 }
    );
    ctx.fillStyle = '#efe9df';
    ctx.beginPath();
    ctx.moveTo(-9, shY + 2);
    ctx.lineTo(9, shY + 2);
    ctx.lineTo(0, shY + 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a1f2a';
    ctx.beginPath();
    ctx.ellipse(0, shY + 12, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Waistcoat buttons & watch chain
    ctx.fillStyle = trim;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(2, shY + 40 + i * 16, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2, shY + 72);
    ctx.quadraticCurveTo(-8, shY + 84, -16, shY + 76);
    ctx.stroke();
    // Lapels
    ctx.strokeStyle = '#2a1a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, shY + 2);
    ctx.lineTo(-12, shY + 46);
    ctx.moveTo(20, shY + 2);
    ctx.lineTo(12, shY + 46);
    ctx.stroke();
  }

  // 5. Head
  const headTilt =
    pose === 'holdPapers' || kneel ? 0.18 : pose === 'staffRaise' ? -0.12 : pose === 'behindBack' ? 0.08 : 0;
  ctx.save();
  ctx.translate(2, shY - 18);
  ctx.rotate(headTilt);
  // Neck
  cel(ctx, (c) => c.roundRect(-9, -8, 18, 20, 4), skinT, { split: 2 });
  ctx.translate(0, -30);
  // Hair back mass (swept back)
  cel(
    ctx,
    (c) => {
      c.moveTo(-24, 4);
      c.quadraticCurveTo(-30, -30, 0, -32);
      c.quadraticCurveTo(28, -32, 26, -6);
      c.quadraticCurveTo(hermit ? 30 : 26, 18, hermit ? 18 : 22, 26);
      c.lineTo(-22, 22);
      c.closePath();
    },
    tone(hair, rim, -0.32),
    { split: 6 }
  );
  // Face
  cel(
    ctx,
    (c) => {
      c.moveTo(-18, -14);
      c.quadraticCurveTo(-20, 14, -4, 26);
      c.quadraticCurveTo(10, 30, 20, 16);
      c.quadraticCurveTo(24, -6, 18, -18);
      c.quadraticCurveTo(0, -24, -18, -14);
      c.closePath();
    },
    skinT,
    { split: 10 }
  );
  // Swept-back hairline
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(-20, -12);
  ctx.quadraticCurveTo(-4, -30, 22, -18);
  ctx.quadraticCurveTo(10, -22, -2, -18);
  ctx.quadraticCurveTo(-12, -14, -20, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#07080d';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Hair strands (swept back)
  ctx.strokeStyle = hermit ? '#b8c0cc' : '#4a3d30';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-14 + i * 9, -20);
    ctx.quadraticCurveTo(-18 + i * 6, -28, -24 + i * 3, -14);
    ctx.stroke();
  }
  // Stern brows
  ctx.strokeStyle = hermit ? '#c9cfd8' : '#3d3025';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.lineTo(-1, -3);
  ctx.moveTo(6, -3);
  ctx.lineTo(17, -7);
  ctx.stroke();
  // Eyes
  ctx.fillStyle = '#141018';
  ctx.beginPath();
  ctx.ellipse(-6, 1, 2.6, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(11, 1, 2.6, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  if (hermit) {
    // Faint electric glint in the eyes
    ctx.save();
    ctx.fillStyle = '#7dd3fc';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(-6, 1, 1.2, 0, Math.PI * 2);
    ctx.arc(11, 1, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Round glasses
  ctx.strokeStyle = lens;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6, 1, 7, 0, Math.PI * 2);
  ctx.moveTo(18, 1);
  ctx.arc(11, 1, 7, 0, Math.PI * 2);
  ctx.moveTo(1, 0);
  ctx.lineTo(4, 0);
  ctx.stroke();
  // Nose
  ctx.strokeStyle = 'rgba(80,50,40,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, 2);
  ctx.lineTo(7, 11);
  ctx.lineTo(3, 12);
  ctx.stroke();
  // Beard & mustache
  cel(
    ctx,
    (c) => {
      c.moveTo(-16, 8);
      c.quadraticCurveTo(-14, 30, 2, hermit ? 40 : 32);
      c.quadraticCurveTo(18, 30, 20, 8);
      c.quadraticCurveTo(12, 18, 2, 17);
      c.quadraticCurveTo(-8, 18, -16, 8);
      c.closePath();
    },
    tone(hair, rim, -0.3),
    { split: 6, lineWidth: 2 }
  );
  ctx.fillStyle = hair;
  ctx.strokeStyle = '#07080d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, 15);
  ctx.quadraticCurveTo(2, 10, 12, 15);
  ctx.quadraticCurveTo(2, 18, -6, 15);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 6. Staff (hermit)
  const frontA1 = arms[2] - swing;
  const frontA2 = arms[3] - swing;
  const [fex, fey] = limbEnd(shFront[0], shFront[1], frontA1, 62);
  const [fhx, fhy] = limbEnd(fex, fey, frontA2, 56);
  if (hermit && pose !== 'holdPapers' && !kneel) {
    const tilt = pose === 'castCharge' ? 0.85 : pose === 'staffRaise' ? 0.18 : pose === 'reachOut' ? 0.6 : 0.04;
    const ux = Math.sin(tilt);
    const uy = -Math.cos(tilt);
    const topX = fhx + ux * 210;
    const topY = fhy + uy * 210;
    const botX = fhx - ux * 150;
    const botY = fhy - uy * 150;
    // Shaft
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#07080d';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(botX, botY);
    ctx.lineTo(topX, topY);
    ctx.stroke();
    ctx.strokeStyle = '#6b7385';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(botX - 2, botY);
    ctx.lineTo(topX - 2, topY);
    ctx.stroke();
    // Copper coil bands on the shaft
    ctx.strokeStyle = '#c87533';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const t = 0.62 + i * 0.05;
      const px = botX + (topX - botX) * t;
      const py = botY + (topY - botY) * t;
      ctx.beginPath();
      ctx.moveTo(px - uy * 7, py + ux * 7);
      ctx.lineTo(px + uy * 7, py - ux * 7);
      ctx.stroke();
    }
    // Electromagnetic ring apparatus
    ctx.translate(topX, topY);
    ctx.rotate(tilt);
    const spin = lf * 0.08;
    ctx.strokeStyle = '#07080d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, -18, 30, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#a7b0c2';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#c87533';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -18, 30 * Math.abs(Math.cos(spin)), 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Prongs
    ctx.strokeStyle = '#a7b0c2';
    ctx.lineWidth = 4;
    for (const a of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 30, -18 - Math.cos(a) * 30);
      ctx.lineTo(Math.sin(a) * 44, -18 - Math.cos(a) * 44);
      ctx.stroke();
    }
    // Glowing orb
    const pulse = 0.75 + Math.sin(lf * 0.3) * 0.25;
    const g = ctx.createRadialGradient(0, -18, 2, 0, -18, 60);
    g.addColorStop(0, `rgba(224, 242, 254, ${0.95 * pulse})`);
    g.addColorStop(0.25, `rgba(56, 189, 248, ${0.6 * pulse})`);
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -18, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(0, -18, 9, 0, Math.PI * 2);
    ctx.fill();
    // Crackling arcs
    const rng = mulberry32(700 + Math.floor(lf / 2));
    ctx.strokeStyle = '#bae6fd';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2;
    const arcCount = pose === 'staffRaise' || pose === 'castCharge' ? 5 : 2;
    for (let i = 0; i < arcCount; i++) {
      const ang = rng() * Math.PI * 2;
      const r = 50 + rng() * 40;
      ctx.beginPath();
      boltPath(ctx, 0, -18, Math.cos(ang) * r, -18 + Math.sin(ang) * r, 5, 16, rng);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Front arm
  drawArm(shFront, frontA1, frontA2, false);

  // Papers in hands
  if (pose === 'holdPapers' || kneel) {
    const px = (backHand[0] + fhx) / 2;
    const py = (backHand[1] + fhy) / 2;
    ctx.save();
    ctx.translate(px, py - 6);
    ctx.rotate(-0.12);
    for (let i = 0; i < 3; i++) {
      cel(ctx, (c) => c.rect(-28 + i * 4, -20 - i * 3, 50, 36), tone(i === 2 ? '#e8dcc0' : '#cbbd9c', rim, -0.25), {
        split: 10,
        lineWidth: 2,
      });
    }
    ctx.strokeStyle = 'rgba(60,40,20,0.7)';
    ctx.lineWidth = 1.4;
    for (let l = 0; l < 4; l++) {
      ctx.beginPath();
      ctx.moveTo(-16, -18 + l * 7);
      ctx.lineTo(18, -18 + l * 7);
      ctx.stroke();
    }
    // Burnt edge
    ctx.fillStyle = 'rgba(30,15,8,0.85)';
    ctx.beginPath();
    ctx.moveTo(22, -26);
    ctx.lineTo(30, -10);
    ctx.lineTo(24, 10);
    ctx.lineTo(16, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
