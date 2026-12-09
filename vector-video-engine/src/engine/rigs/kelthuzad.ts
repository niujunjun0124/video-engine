import type { RigContext } from './index';
import { boltPath, cel, limbEnd, limbPath, shade, tone } from '../cel';
import { mulberry32 } from '../math';

// 克尔苏加德 (Kel'Thuzad) — 4 阶段形态 + 14 组动作
// Variants:
//  - 'archmage': 达拉然肯瑞托六人议会大法师（紫金法师袍、修剪胡须、紫罗兰肯瑞托之眼法杖）
//  - 'necromancer': 诅咒教派通灵师（苍白消瘦、暗紫兜帽破袍、骸骨肩饰、幽绿瘟疫法杖）
//  - 'lich': 纳克萨玛斯大巫妖（浮空骸骨与寒霜下摆、恶魔弯曲巨角骷髅、冰蓝眼火、紫金哥特重肩甲、躯干束缚铁链、寒冰符文法杖）
//  - 'mawLich': 暗影界统御圣所形态（噬渊黑铁尖刺肩甲、统御符文锁链与光环）

type ArmPose = [number, number, number, number]; // backUpper, backFore, frontUpper, frontFore

const ARM_POSES: Record<string, ArmPose> = {
  idle: [0.14, 0.18, -0.08, 0.35],
  walk: [0.35, 0.55, -0.25, 0.15],
  readTome: [0.52, 1.35, 0.45, 1.25],
  argue: [0.25, 0.7, 1.55, 1.85],
  kneel: [0.42, 1.35, 0.35, 1.3],
  preach: [-0.85, -1.25, 2.35, 2.55],
  staffRaise: [0.45, 0.95, 2.75, 2.95],
  castFrost: [-1.15, -1.55, 1.35, 1.65],
  castSummon: [0.6, 1.35, 2.45, 2.65],
  petCat: [0.22, 0.4, 0.62, 0.92],
  fallen: [0.85, 1.25, 1.65, 1.9],
  stagger: [-0.65, -0.95, 0.85, 1.35],
  bow: [0.32, 0.88, 0.28, 0.85],
  reborn: [-1.45, -1.85, 1.65, 2.05],
};

function drawChainLink(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  color: string,
  rim: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = '#07080d';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, 6, -2.4, -0.8);
  ctx.stroke();
  ctx.restore();
}

function drawChainCurve(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  links: number,
  color: string,
  rim: string
): void {
  for (let i = 0; i <= links; i++) {
    const t = i / links;
    const mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    const dx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
    const dy = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
    drawChainLink(ctx, x, y, Math.atan2(dy, dx), color, rim);
  }
}

function drawStaff(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  angle: number,
  variant: string,
  rim: string,
  lf: number
): void {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);

  const isLich = variant === 'lich' || variant === 'mawLich';
  const isNecro = variant === 'necromancer';
  const isMaw = variant === 'mawLich';

  // Shaft
  const shaftCol = isMaw ? '#252c3b' : isLich ? '#2b2438' : isNecro ? '#2a221c' : '#4f3728';
  cel(ctx, (c) => c.roundRect(-5, -185, 10, 315, 4), tone(shaftCol, rim), { split: 1, lineWidth: 2.5 });

  // Metal rings along shaft
  ctx.fillStyle = isMaw ? '#7dd3fc' : isLich ? '#d4af37' : isNecro ? '#6b7280' : '#f0c451';
  for (const ry of [-140, -60, 40]) {
    ctx.fillRect(-7, ry, 14, 5);
  }

  // Headpiece
  ctx.save();
  ctx.translate(0, -195);
  const pulse = 0.85 + Math.sin(lf * 0.16) * 0.15;

  if (isLich) {
    const glowCol = isMaw ? '#38bdf8' : '#4fd8ff';
    // Curved gothic claws cradling frost orb
    cel(
      ctx,
      (c) => {
        c.moveTo(-8, 18);
        c.quadraticCurveTo(-40, -5, -24, -46);
        c.lineTo(-14, -36);
        c.quadraticCurveTo(-24, -8, -4, 8);
        c.lineTo(4, 8);
        c.quadraticCurveTo(24, -8, 14, -36);
        c.lineTo(24, -46);
        c.quadraticCurveTo(40, -5, 8, 18);
        c.closePath();
      },
      tone(isMaw ? '#334155' : '#4c3568', rim),
      { split: 4, lineWidth: 2.4 }
    );
    // Floating frost crystal core
    ctx.save();
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = 24 * pulse;
    ctx.fillStyle = '#e0f7ff';
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(13, -24);
    ctx.lineTo(0, -4);
    ctx.lineTo(-13, -24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  } else if (isNecro) {
    // Skull-topped plague staff
    cel(
      ctx,
      (c) => {
        c.moveTo(-16, 12);
        c.lineTo(-22, -26);
        c.lineTo(0, -44);
        c.lineTo(22, -26);
        c.lineTo(16, 12);
        c.closePath();
      },
      tone('#3b3a34', rim),
      { split: 3, lineWidth: 2.4 }
    );
    ctx.save();
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 22 * pulse;
    ctx.fillStyle = '#39ff14';
    ctx.beginPath();
    ctx.arc(0, -18, 11 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Kirin Tor violet arcane eye crest
    cel(
      ctx,
      (c) => {
        c.moveTo(-24, -18);
        c.quadraticCurveTo(0, -48, 24, -18);
        c.quadraticCurveTo(0, 12, -24, -18);
        c.closePath();
      },
      tone('#d4af37', rim),
      { split: 4, lineWidth: 2.4 }
    );
    ctx.save();
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 22 * pulse;
    ctx.fillStyle = '#d8b4fe';
    ctx.beginPath();
    ctx.arc(0, -18, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.ellipse(0, -18, 3.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

function drawTome(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  glowColor: string,
  rim: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  cel(
    ctx,
    (c) => {
      c.moveTo(-28, -14);
      c.lineTo(0, -8);
      c.lineTo(28, -14);
      c.lineTo(32, 16);
      c.lineTo(0, 22);
      c.lineTo(-32, 16);
      c.closePath();
    },
    tone('#3b1f4a', rim),
    { split: 2, lineWidth: 2.2 }
  );
  // Glowing pages
  ctx.fillStyle = '#f5ecd7';
  ctx.beginPath();
  ctx.moveTo(-24, -11);
  ctx.lineTo(0, -5);
  ctx.lineTo(24, -11);
  ctx.lineTo(25, 11);
  ctx.lineTo(0, 16);
  ctx.lineTo(-25, 11);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 2, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawKelThuzad(rc: RigContext): void {
  const { ctx, actor, localFrame, scene } = rc;
  const variant = actor.variant ?? 'lich';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const lf = localFrame;

  const isLich = variant === 'lich' || variant === 'mawLich';
  const isMaw = variant === 'mawLich';
  const isNecro = variant === 'necromancer';
  const isArchmage = variant === 'archmage';

  const kneel = pose === 'kneel';
  const fallen = pose === 'fallen';
  const bow = pose === 'bow';
  const petCat = pose === 'petCat';
  const hover = isLich && !fallen ? Math.sin(lf * 0.1) * 11 - 24 : 0;
  const breath = Math.sin(lf * 0.08) * 2.5;
  const walkSwing = pose === 'walk' ? Math.sin(lf * 0.24) * 0.35 : 0;
  const arms = ARM_POSES[pose] ?? ARM_POSES.idle;
  const armSway = pose === 'castFrost' || pose === 'castSummon' || pose === 'reborn'
    ? Math.sin(lf * 0.22) * 0.08
    : Math.sin(lf * 0.07) * 0.04;

  // Variant palette
  const robeCol = isMaw ? '#1a2234' : isLich ? '#2b1b47' : isNecro ? '#201829' : '#3c1f63';
  const robeInner = isMaw ? '#283652' : isLich ? '#4a2575' : isNecro ? '#2e3326' : '#582e8c';
  const trimCol = isMaw ? '#7dd3fc' : isLich ? '#e2b951' : isNecro ? '#6e7b68' : '#f2c95b';
  const armorCol = isMaw ? '#253147' : '#3e2959';
  const skinCol = isNecro ? '#c8cfc2' : '#e6cfb8';
  const eyeGlow = isMaw ? '#7dd3fc' : isLich ? '#4fd8ff' : isNecro ? '#39ff14' : '#e9d5ff';

  ctx.save();
  if (fallen) {
    ctx.translate(0, 128);
    ctx.rotate(-1.42);
  }

  // Ground shadow (or floating frost ring for lich)
  if (!fallen) {
    ctx.save();
    if (isLich) {
      const g = ctx.createRadialGradient(0, 168, 8, 0, 168, 108);
      g.addColorStop(0, (isMaw ? '#38bdf8' : '#4fd8ff') + '55');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 168, 108, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 168, 86, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const bodyY = (kneel ? 68 : petCat ? 28 : 0) + hover;
  ctx.translate(0, bodyY);
  if (bow) ctx.rotate(0.22);
  if (pose === 'stagger') ctx.rotate(-0.16);

  const shY = -124 + breath;
  const shBack: [number, number] = [-44, shY];
  const shFront: [number, number] = [44, shY];
  const sleeveT = tone(robeCol, rim);
  const boneT = tone('#d7dde6', rim, -0.35);
  const skinT = tone(skinCol, rim, -0.3);

  const drawArm = (sh: [number, number], a1: number, a2: number, back: boolean): [number, number] => {
    const [ex, ey] = limbEnd(sh[0], sh[1], a1, 64);
    const [hx, hy] = limbEnd(ex, ey, a2, 58);
    if (isLich) {
      // Skeletal arms with armored bracers & tattered hanging cuff
      const bT = back ? tone('#9aa6b8', rim, -0.45) : boneT;
      cel(ctx, limbPath(sh[0], sh[1], a1, 64, 18, 13), bT, { split: sh[0] + 3 });
      cel(ctx, limbPath(ex, ey, a2, 54, 14, 12), bT, { split: ex + 2 });
      // Ornate wrist bracer
      const [bx, by] = limbEnd(ex, ey, a2, 32);
      cel(ctx, limbPath(bx, by, a2, 22, 22, 24), tone(armorCol, rim), { split: bx + 3 });
      // Skeletal clawed hand
      cel(ctx, (c) => c.ellipse(hx, hy, 11, 13, -a2, 0, Math.PI * 2), bT, { split: hx + 2 });
    } else {
      const t = back ? tone(robeCol, rim, -0.55) : sleeveT;
      cel(ctx, limbPath(sh[0], sh[1], a1, 62, 30, 26), t, { split: sh[0] + 5 });
      cel(ctx, limbPath(ex, ey, a2, 52, 26, 40), t, { split: ex + 4 });
      ctx.save();
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 3;
      const [cx, cy] = limbEnd(ex, ey, a2, 48);
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      cel(ctx, (c) => c.ellipse(hx, hy, 10, 12, -a2, 0, Math.PI * 2), skinT, { split: hx + 2 });
    }
    return [hx, hy];
  };

  // 1. Back arm
  const backHand = drawArm(shBack, arms[0] + armSway - walkSwing, arms[1] + armSway, true);

  // 2. Flowing cape / mantle behind torso
  const capeSway = Math.sin(lf * 0.08) * 14;
  cel(
    ctx,
    (c) => {
      c.moveTo(-58, shY - 4);
      c.lineTo(58, shY - 4);
      c.quadraticCurveTo(92 + capeSway * 0.5, 25, 104 + capeSway, 155);
      c.lineTo(42 + capeSway * 0.7, 132);
      c.lineTo(0 + capeSway * 0.5, 164);
      c.lineTo(-48 + capeSway * 0.7, 136);
      c.lineTo(-102 + capeSway, 158);
      c.quadraticCurveTo(-86 + capeSway * 0.5, 25, -58, shY - 4);
      c.closePath();
    },
    tone(shade(robeCol, -0.25), rim, -0.45),
    { split: 10 }
  );

  // 3. Lower body: Lich spectral frost tail vs Human/Necromancer robe & boots
  const hemSway = Math.sin(lf * 0.07) * 8;
  if (isLich) {
    // Ethereal swirling frost-shadow vortex (no legs)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tailGrad = ctx.createLinearGradient(0, 10, 0, 172);
    tailGrad.addColorStop(0, (isMaw ? '#38bdf8' : '#4fd8ff') + 'cc');
    tailGrad.addColorStop(0.55, (isMaw ? '#1d4ed8' : '#6d28d9') + '88');
    tailGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(-42, 12);
    ctx.quadraticCurveTo(-56 + hemSway, 90, -14 + hemSway * 1.4, 170);
    ctx.quadraticCurveTo(18 + hemSway, 115, 42, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tattered royal lich skirt ribbons
    cel(
      ctx,
      (c) => {
        c.moveTo(-46, -8);
        c.lineTo(46, -8);
        c.lineTo(66 + hemSway, 128);
        c.lineTo(28 + hemSway * 0.8, 96);
        c.lineTo(2 + hemSway * 0.6, 136);
        c.lineTo(-28 + hemSway * 0.8, 98);
        c.lineTo(-64 + hemSway, 132);
        c.closePath();
      },
      tone(robeCol, rim),
      { split: 6 }
    );
    // Floating spine vertebrae visible in gap
    for (let v = 0; v < 4; v++) {
      cel(ctx, (c) => c.roundRect(-9, 14 + v * 19, 18, 12, 4), boneT, { split: 2, lineWidth: 2 });
    }
  } else {
    // Human / Necromancer full robe
    cel(
      ctx,
      (c) => {
        c.moveTo(-44, shY);
        c.lineTo(44, shY);
        c.quadraticCurveTo(58, 36, 78 + hemSway, kneel ? 96 : 164);
        c.lineTo(-76 + hemSway, kneel ? 98 : 164);
        c.quadraticCurveTo(-56, 36, -44, shY);
        c.closePath();
      },
      tone(robeCol, rim),
      { split: 8 }
    );
    // Central tabard panel
    cel(
      ctx,
      (c) => {
        c.moveTo(-18, shY + 10);
        c.lineTo(18, shY + 10);
        c.lineTo(28 + hemSway * 0.6, kneel ? 96 : 162);
        c.lineTo(-26 + hemSway * 0.6, kneel ? 98 : 162);
        c.closePath();
      },
      tone(robeInner, rim, -0.35),
      { split: 4 }
    );
    // Gold/bone trim along tabard
    ctx.save();
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, shY + 10);
    ctx.lineTo(-26 + hemSway * 0.6, kneel ? 98 : 162);
    ctx.moveTo(18, shY + 10);
    ctx.lineTo(28 + hemSway * 0.6, kneel ? 96 : 162);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Upper torso / Lich gothic breastplate & ribcage
  if (isLich) {
    // Ornate chestplate & glowing ribcore
    cel(
      ctx,
      (c) => {
        c.moveTo(-52, shY - 4);
        c.lineTo(52, shY - 4);
        c.lineTo(38, 12);
        c.lineTo(0, 26);
        c.lineTo(-38, 12);
        c.closePath();
      },
      tone(armorCol, rim),
      { split: 8 }
    );
    // Glowing frost/soul core in chest
    ctx.save();
    ctx.shadowColor = eyeGlow;
    ctx.shadowBlur = 22;
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.moveTo(0, shY + 26);
    ctx.lineTo(15, shY + 56);
    ctx.lineTo(0, shY + 86);
    ctx.lineTo(-15, shY + 56);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Rib-like gold trim bars
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      const ry = shY + 34 + r * 20;
      ctx.beginPath();
      ctx.moveTo(-36 + r * 4, ry);
      ctx.lineTo(-16, ry + 6);
      ctx.moveTo(36 - r * 4, ry);
      ctx.lineTo(16, ry + 6);
      ctx.stroke();
    }

    // Iconic draped heavy iron binding chains across torso & shoulders
    const chainCol = isMaw ? '#64748b' : '#7b8799';
    drawChainCurve(ctx, -56, shY + 18, 0, shY + 76, 56, shY + 20, 9, chainCol, rim);
    drawChainCurve(ctx, -46, shY + 54, 4, 24, 48, shY + 56, 8, chainCol, rim);
    // Hanging chain ends
    drawChainCurve(ctx, -42, 4, -58, 56, -50 + hemSway, 108, 6, chainCol, rim);
    drawChainCurve(ctx, 42, 4, 58, 56, 52 + hemSway, 108, 6, chainCol, rim);

    // Massive ornate Gothic pauldrons with spikes
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      cel(
        ctx,
        (c) => {
          c.moveTo(24, shY - 12);
          c.lineTo(74, shY - 38);
          c.lineTo(94, shY - 8);
          c.lineTo(82, shY + 34);
          c.lineTo(36, shY + 26);
          c.closePath();
        },
        tone(armorCol, rim),
        { split: 52 }
      );
      // Gold/cyan layered trim
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(30, shY - 4);
      ctx.lineTo(72, shY - 26);
      ctx.lineTo(82, shY + 22);
      ctx.stroke();
      // Shoulder spike
      cel(
        ctx,
        (c) => {
          c.moveTo(64, shY - 26);
          c.lineTo(106, shY - 58);
          c.lineTo(84, shY - 12);
          c.closePath();
        },
        tone(isMaw ? '#475569' : '#c9a24a', rim),
        { split: 78, lineWidth: 2.2 }
      );
      ctx.restore();
    }
  } else {
    // High collar / Kirin Tor mantle or Necromancer bone mantle
    cel(
      ctx,
      (c) => {
        c.moveTo(-54, shY + 6);
        c.lineTo(-42, shY - 34);
        c.lineTo(0, shY - 16);
        c.lineTo(42, shY - 34);
        c.lineTo(54, shY + 6);
        c.lineTo(34, shY + 28);
        c.lineTo(-34, shY + 28);
        c.closePath();
      },
      tone(isNecro ? '#2a2036' : '#502680', rim),
      { split: 8 }
    );
    // Belt / sash
    cel(ctx, (c) => c.roundRect(-42, -16, 84, 16, 4), tone(isNecro ? '#352a22' : '#d4af37', rim), { split: 6 });
    if (isArchmage) {
      // Kirin Tor eye medallion on chest
      ctx.save();
      ctx.fillStyle = '#f2c95b';
      ctx.beginPath();
      ctx.arc(0, shY + 34, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(0, shY + 34, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 5. Head
  const headY = shY - 48;
  ctx.save();
  ctx.translate(0, headY);

  if (isLich) {
    // Back halo (Maw Domination runes for mawLich, frost crown aura for lich)
    if (isMaw) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -8, 66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Iconic sweeping curved demonic horns
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      cel(
        ctx,
        (c) => {
          c.moveTo(22, -26);
          c.quadraticCurveTo(64, -54, 78, -98);
          c.quadraticCurveTo(50, -72, 34, -48);
          c.quadraticCurveTo(22, -36, 14, -14);
          c.closePath();
        },
        tone('#2b2538', rim, -0.35),
        { split: 44, lineWidth: 2.6 }
      );
      ctx.restore();
    }

    // Ornate lich headdress / crown collar
    cel(
      ctx,
      (c) => {
        c.moveTo(-36, -24);
        c.lineTo(-24, -56);
        c.lineTo(0, -44);
        c.lineTo(24, -56);
        c.lineTo(36, -24);
        c.lineTo(26, 2);
        c.lineTo(-26, 2);
        c.closePath();
      },
      tone(armorCol, rim),
      { split: 6, lineWidth: 2.5 }
    );
    // Crown center gem
    ctx.save();
    ctx.fillStyle = eyeGlow;
    ctx.shadowColor = eyeGlow;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(7, -34);
    ctx.lineTo(0, -22);
    ctx.lineTo(-7, -34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Elongated predatory lich skull
    cel(
      ctx,
      (c) => {
        c.moveTo(-26, -22);
        c.quadraticCurveTo(-30, 8, -18, 22);
        c.lineTo(-12, 38);
        c.lineTo(0, 44);
        c.lineTo(12, 38);
        c.lineTo(18, 22);
        c.quadraticCurveTo(30, 8, 26, -22);
        c.quadraticCurveTo(0, -34, -26, -22);
        c.closePath();
      },
      boneT,
      { split: 4 }
    );

    // Dark hollow eye sockets + blazing icy-blue eye flames
    ctx.fillStyle = '#07080d';
    ctx.beginPath();
    ctx.ellipse(-11, -2, 8, 6, -0.15, 0, Math.PI * 2);
    ctx.ellipse(11, -2, 8, 6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.fillStyle = eyeGlow;
    ctx.shadowColor = eyeGlow;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(-11, -2, 4.2, 0, Math.PI * 2);
    ctx.arc(11, -2, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Nasal cavity & sharp skeletal teeth
    ctx.fillStyle = '#07080d';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(-4, 15);
    ctx.lineTo(4, 15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#07080d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-13, 24);
    ctx.lineTo(13, 24);
    for (let tx = -10; tx <= 10; tx += 5) {
      ctx.moveTo(tx, 20);
      ctx.lineTo(tx, 30);
    }
    ctx.stroke();
  } else {
    // Human Archmage or Hooded Necromancer head
    if (isNecro) {
      // Deep cultist hood framing face
      cel(
        ctx,
        (c) => {
          c.moveTo(-36, 26);
          c.quadraticCurveTo(-44, -28, 0, -48);
          c.quadraticCurveTo(44, -28, 36, 26);
          c.closePath();
        },
        tone('#1b1326', rim, -0.45),
        { split: 6 }
      );
    }

    // Face
    cel(
      ctx,
      (c) => {
        c.ellipse(0, 0, 24, 30, 0, 0, Math.PI * 2);
      },
      skinT,
      { split: 4 }
    );

    if (isArchmage) {
      // Swept dark-grey/brown hair + trimmed aristocratic beard
      cel(
        ctx,
        (c) => {
          c.moveTo(-26, -6);
          c.quadraticCurveTo(-30, -34, 0, -36);
          c.quadraticCurveTo(30, -34, 26, -6);
          c.quadraticCurveTo(14, -22, 0, -20);
          c.quadraticCurveTo(-14, -22, -26, -6);
          c.closePath();
        },
        tone('#3b3645', rim),
        { split: 4, lineWidth: 2.2 }
      );
      // Trimmed beard
      cel(
        ctx,
        (c) => {
          c.moveTo(-20, 8);
          c.quadraticCurveTo(-18, 34, 0, 42);
          c.quadraticCurveTo(18, 34, 20, 8);
          c.quadraticCurveTo(0, 22, -20, 8);
          c.closePath();
        },
        tone('#454052', rim),
        { split: 3, lineWidth: 2 }
      );
    } else {
      // Gaunt shadowy beard for necromancer
      ctx.fillStyle = 'rgba(15, 20, 18, 0.55)';
      ctx.beginPath();
      ctx.moveTo(-18, 12);
      ctx.quadraticCurveTo(0, 40, 18, 12);
      ctx.closePath();
      ctx.fill();
    }

    // Intense brows & eyes
    ctx.strokeStyle = '#07080d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.lineTo(-5, -5);
    ctx.moveTo(16, -8);
    ctx.lineTo(5, -5);
    ctx.stroke();

    ctx.save();
    ctx.fillStyle = isNecro ? '#39ff14' : '#3b2e5a';
    if (isNecro) {
      ctx.shadowColor = '#39ff14';
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.arc(-10, -1, 3.2, 0, Math.PI * 2);
    ctx.arc(10, -1, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 6. Front arm
  const frontHand = drawArm(shFront, arms[2] + armSway + walkSwing, arms[3] + armSway, false);

  // 7. Props in hand (Staff, Tome, Frost/Necrotic magic)
  if (pose === 'readTome') {
    drawTome(ctx, (backHand[0] + frontHand[0]) * 0.5 + 8, frontHand[1] - 4, isArchmage ? '#39ff14' : '#a855f7', rim);
  } else if (pose === 'castSummon') {
    drawTome(ctx, backHand[0] + 10, backHand[1] - 6, '#39ff14', rim);
    drawStaff(ctx, frontHand[0], frontHand[1], -0.25, variant, rim, lf);
  } else if (pose !== 'petCat' && pose !== 'fallen' && pose !== 'kneel' && pose !== 'bow') {
    const staffAngle = pose === 'staffRaise' ? -0.18 : pose === 'preach' ? 0.12 : 0.14;
    drawStaff(ctx, frontHand[0], frontHand[1], staffAngle, variant, rim, lf);
  }

  // Casting frost/fel arcs around hands
  if (pose === 'castFrost' || pose === 'reborn' || pose === 'staffRaise') {
    const rng = mulberry32(Math.floor(lf / 2) * 31 + 901);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = eyeGlow;
    ctx.shadowColor = eyeGlow;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      boltPath(
        ctx,
        frontHand[0],
        frontHand[1] - 20,
        frontHand[0] + (rng() - 0.5) * 160,
        frontHand[1] - 110 + (rng() - 0.5) * 80,
        6,
        36,
        rng
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}
