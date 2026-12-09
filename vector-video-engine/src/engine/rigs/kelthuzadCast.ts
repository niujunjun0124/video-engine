import type { RigContext } from './index';
import { cel, limbEnd, limbPath, shade, tone } from '../cel';

// 《克尔苏加德的一生》配角群像（3-tone cel-shaded 8头身标准）
// Variants:
//  - 'antonidas': 肯瑞托大法师安东尼达斯（白长胡、尖顶巫师帽、蓝紫法袍、奥术法杖）
//  - 'paladinArthas': 圣骑士阿尔萨斯（金发、洛丹伦银金狮头重甲、蓝战袍、圣光战锤）
//  - 'dkArthas': 死亡骑士阿尔萨斯（苍白面容、冰蓝眼火、萨隆邪铁骷髅甲、霜之哀伤、可选骨灰盒）
//  - 'archimonde': 污染者阿克蒙德（高大蓝灰皮肤艾瑞达领主、巨型弯曲恶魔角、邪能尖刺甲、翠绿邪能烈焰）
//  - 'bigglesworth': 爱猫比格沃斯先生（灰白花纹小猫、翘尾、温暖双眸）
//  - 'adventurer': 艾泽拉斯冒险者（板甲、盾牌、圣光长剑）
//  - 'cultist': 诅咒教派兜帽信徒（紫黑长袍、幽绿瘟疫提灯）

function drawAntonidas(rc: RigContext): void {
  const { ctx, actor, localFrame, scene } = rc;
  const pose = actor.pose ?? 'scold';
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const breath = Math.sin(lf * 0.08) * 2;
  const shY = -124 + breath;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 86, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  const robeT = tone('#24386e', rim);
  const innerT = tone('#4a2d73', rim, -0.35);
  const skinT = tone('#ebd3be', rim, -0.28);

  // Back arm
  const [bex, bey] = limbEnd(-42, shY, 0.2, 60);
  const [bhx, bhy] = limbEnd(bex, bey, 0.55, 52);
  cel(ctx, limbPath(-42, shY, 0.2, 60, 28, 24), tone('#1b2a54', rim), { split: -38 });
  cel(ctx, limbPath(bex, bey, 0.55, 52, 24, 34), tone('#1b2a54', rim), { split: bex + 4 });
  cel(ctx, (c) => c.ellipse(bhx, bhy, 10, 11, 0, 0, Math.PI * 2), skinT, { split: bhx + 2 });

  // Flowing blue-purple robes
  cel(
    ctx,
    (c) => {
      c.moveTo(-44, shY);
      c.lineTo(44, shY);
      c.quadraticCurveTo(60, 40, 78, 164);
      c.lineTo(-76, 164);
      c.quadraticCurveTo(-58, 40, -44, shY);
      c.closePath();
    },
    robeT,
    { split: 8 }
  );
  cel(
    ctx,
    (c) => {
      c.moveTo(-18, shY + 8);
      c.lineTo(18, shY + 8);
      c.lineTo(28, 162);
      c.lineTo(-26, 162);
      c.closePath();
    },
    innerT,
    { split: 4 }
  );
  ctx.strokeStyle = '#f2c95b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, shY + 8);
  ctx.lineTo(-26, 162);
  ctx.moveTo(18, shY + 8);
  ctx.lineTo(28, 162);
  ctx.stroke();

  // Head + long flowing white beard + classic pointed wizard hat
  const hy = shY - 46;
  ctx.save();
  ctx.translate(0, hy);
  cel(ctx, (c) => c.ellipse(0, 0, 23, 28, 0, 0, Math.PI * 2), skinT, { split: 4 });
  // Long white beard
  cel(
    ctx,
    (c) => {
      c.moveTo(-20, 6);
      c.quadraticCurveTo(-24, 58, 0, 88);
      c.quadraticCurveTo(24, 58, 20, 6);
      c.quadraticCurveTo(0, 18, -20, 6);
      c.closePath();
    },
    tone('#eef2f7', rim, -0.25),
    { split: 4 }
  );
  // Stern eyes
  ctx.strokeStyle = '#07080d';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-14, -7);
  ctx.lineTo(-5, -4);
  ctx.moveTo(14, -7);
  ctx.lineTo(5, -4);
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-9, -1, 2.8, 0, Math.PI * 2);
  ctx.arc(9, -1, 2.8, 0, Math.PI * 2);
  ctx.fill();
  // Pointed Kirin Tor wizard hat
  cel(
    ctx,
    (c) => {
      c.ellipse(0, -22, 54, 13, 0, 0, Math.PI * 2);
    },
    tone('#24386e', rim),
    { split: 6 }
  );
  cel(
    ctx,
    (c) => {
      c.moveTo(-30, -24);
      c.quadraticCurveTo(-18, -72, 12, -104);
      c.quadraticCurveTo(24, -64, 30, -24);
      c.closePath();
    },
    tone('#2e478a', rim),
    { split: 4 }
  );
  ctx.strokeStyle = '#f2c95b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-29, -25);
  ctx.lineTo(29, -25);
  ctx.stroke();
  ctx.restore();

  // Front arm pointing / holding staff
  const a1 = pose === 'scold' ? 1.65 : 0.18;
  const a2 = pose === 'scold' ? 1.85 : 0.45;
  const [fex, fey] = limbEnd(42, shY, a1, 62);
  const [fhx, fhy] = limbEnd(fex, fey, a2, 54);
  cel(ctx, limbPath(42, shY, a1, 62, 28, 24), robeT, { split: 46 });
  cel(ctx, limbPath(fex, fey, a2, 54, 24, 34), robeT, { split: fex + 4 });
  cel(ctx, (c) => c.ellipse(fhx, fhy, 10, 11, 0, 0, Math.PI * 2), skinT, { split: fhx + 2 });

  // Arcane staff in back hand
  ctx.save();
  ctx.translate(bhx, bhy);
  ctx.rotate(-0.08);
  cel(ctx, (c) => c.roundRect(-4.5, -180, 9, 305, 4), tone('#5c4028', rim), { split: 1, lineWidth: 2.2 });
  ctx.save();
  ctx.shadowColor = '#60a5fa';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#dbeafe';
  ctx.beginPath();
  ctx.arc(0, -190, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawPaladinArthas(rc: RigContext): void {
  const { ctx, actor, localFrame, scene } = rc;
  const pose = actor.pose ?? 'charge';
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const breath = Math.sin(lf * 0.12) * 2.5;
  const shY = -126 + breath;

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 92, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const steelT = tone('#94a3b8', rim, -0.38);
  const goldT = tone('#eab308', rim, -0.35);
  const blueT = tone('#1d4ed8', rim, -0.4);
  const skinT = tone('#f1d8c2', rim, -0.28);

  // Flowing royal blue cape
  const sway = Math.sin(lf * 0.14) * 14;
  cel(
    ctx,
    (c) => {
      c.moveTo(-54, shY);
      c.lineTo(54, shY);
      c.lineTo(94 + sway, 152);
      c.lineTo(-96 + sway, 156);
      c.closePath();
    },
    tone('#1e3a8a', rim, -0.45),
    { split: 12 }
  );

  // Armored legs
  const stride = pose === 'charge' ? 0.32 : 0.1;
  cel(ctx, limbPath(-20, 8, -stride, 148, 30, 22), tone('#64748b', rim), { split: -14 });
  cel(ctx, limbPath(20, 8, stride, 148, 30, 22), steelT, { split: 24 });

  // Torso plate + Lordaeron blue tabard
  cel(
    ctx,
    (c) => {
      c.moveTo(-50, shY);
      c.lineTo(50, shY);
      c.lineTo(38, 16);
      c.lineTo(-38, 16);
      c.closePath();
    },
    steelT,
    { split: 8 }
  );
  cel(
    ctx,
    (c) => {
      c.moveTo(-22, shY + 12);
      c.lineTo(22, shY + 12);
      c.lineTo(26, 108);
      c.lineTo(0, 128);
      c.lineTo(-26, 108);
      c.closePath();
    },
    blueT,
    { split: 4 }
  );
  // Gold trim on tabard
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(-14, shY + 26, 28, 36);

  // Lion gold-trimmed pauldrons
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    cel(ctx, (c) => c.ellipse(54, shY + 6, 30, 24, -0.2, 0, Math.PI * 2), goldT, { split: 58 });
    ctx.restore();
  }

  // Head with golden hair
  ctx.save();
  ctx.translate(0, shY - 46);
  cel(
    ctx,
    (c) => {
      c.moveTo(-34, -22);
      c.lineTo(34, -22);
      c.lineTo(42, 36);
      c.lineTo(-42, 36);
      c.closePath();
    },
    tone('#eab308', rim, -0.35),
    { split: 4 }
  );
  cel(ctx, (c) => c.ellipse(0, 2, 22, 26, 0, 0, Math.PI * 2), skinT, { split: 4 });
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-8, 0, 2.8, 0, Math.PI * 2);
  ctx.arc(8, 0, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front arm swinging Holy Light Warhammer
  const swing = pose === 'smash' ? 1.85 + Math.sin(lf * 0.25) * 0.15 : pose === 'charge' ? 2.4 : 0.5;
  const [fex, fey] = limbEnd(44, shY, swing, 60);
  const [fhx, fhy] = limbEnd(fex, fey, swing + 0.25, 52);
  cel(ctx, limbPath(44, shY, swing, 60, 26, 22), steelT, { split: 48 });
  cel(ctx, limbPath(fex, fey, swing + 0.25, 52, 22, 20), goldT, { split: fex + 4 });

  // Light's Vengeance Warhammer
  ctx.save();
  ctx.translate(fhx, fhy);
  ctx.rotate(pose === 'smash' ? 1.15 : 0.45);
  cel(ctx, (c) => c.roundRect(-5, -160, 10, 240, 4), tone('#5c4028', rim), { split: 1, lineWidth: 2.2 });
  ctx.save();
  ctx.shadowColor = '#ffd15c';
  ctx.shadowBlur = 24;
  cel(ctx, (c) => c.roundRect(-42, -186, 84, 46, 6), goldT, { split: 8 });
  ctx.restore();
  ctx.restore();
}

function drawDkArthas(rc: RigContext): void {
  const { ctx, actor, localFrame, scene } = rc;
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const breath = Math.sin(lf * 0.1) * 2.5;
  const shY = -126 + breath;

  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 96, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const saroniteT = tone('#1f293b', rim, -0.45);
  const trimSteel = tone('#475569', rim, -0.35);

  // Flowing frost cape
  const sway = Math.sin(lf * 0.1) * 12;
  cel(
    ctx,
    (c) => {
      c.moveTo(-64, shY);
      c.lineTo(64, shY);
      c.lineTo(116 + sway, 164);
      c.lineTo(-102 + sway, 168);
      c.closePath();
    },
    tone('#0f172a', rim, -0.5),
    { split: 12 }
  );

  // Armored legs
  cel(ctx, limbPath(-22, 12, -0.06, 148, 32, 22), tone('#111827', rim), { split: -16 });
  cel(ctx, limbPath(22, 12, 0.06, 148, 32, 22), saroniteT, { split: 26 });

  // Torso
  cel(
    ctx,
    (c) => {
      c.moveTo(-56, shY);
      c.lineTo(56, shY);
      c.lineTo(42, 22);
      c.lineTo(-42, 22);
      c.closePath();
    },
    saroniteT,
    { split: 8 }
  );

  // Skull pauldrons
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    cel(
      ctx,
      (c) => {
        c.moveTo(26, shY - 10);
        c.lineTo(86, shY - 32);
        c.lineTo(98, shY + 28);
        c.lineTo(42, shY + 24);
        c.closePath();
      },
      trimSteel,
      { split: 58 }
    );
    ctx.restore();
  }

  // Silver-white hair + pale face + blazing blue DK eyes
  ctx.save();
  ctx.translate(0, shY - 46);
  cel(
    ctx,
    (c) => {
      c.moveTo(-34, -24);
      c.lineTo(34, -24);
      c.lineTo(44, 42);
      c.lineTo(-44, 42);
      c.closePath();
    },
    tone('#dbe4f0', rim, -0.3),
    { split: 4 }
  );
  cel(ctx, (c) => c.ellipse(0, 2, 22, 26, 0, 0, Math.PI * 2), tone('#c6d3e3', rim, -0.3), { split: 4 });
  ctx.save();
  ctx.fillStyle = '#4fd8ff';
  ctx.shadowColor = '#4fd8ff';
  ctx.shadowBlur = 16;
  ctx.fillRect(-13, -3, 8, 4);
  ctx.fillRect(5, -3, 8, 4);
  ctx.restore();
  ctx.restore();

  // Back arm (optionally holding Kel'Thuzad's glowing urn)
  if (pose === 'holdUrn') {
    const [bex, bey] = limbEnd(-46, shY, 0.55, 58);
    const [bhx, bhy] = limbEnd(bex, bey, 1.35, 52);
    cel(ctx, limbPath(-46, shY, 0.55, 58, 26, 22), saroniteT, { split: -42 });
    cel(ctx, limbPath(bex, bey, 1.35, 52, 22, 20), trimSteel, { split: bex + 4 });
    // Ornate golden Urn of King Terenas
    ctx.save();
    ctx.translate(bhx + 8, bhy - 14);
    ctx.shadowColor = '#ffd15c';
    ctx.shadowBlur = 20;
    cel(ctx, (c) => c.ellipse(0, 0, 18, 26, 0, 0, Math.PI * 2), tone('#f2c95b', rim), { split: 4, lineWidth: 2.2 });
    ctx.restore();
  }

  // Front arm + Frostmourne
  const fAng = pose === 'guard' ? 1.15 : 0.32;
  const [fex, fey] = limbEnd(46, shY, fAng, 60);
  const [fhx, fhy] = limbEnd(fex, fey, fAng + 0.2, 52);
  cel(ctx, limbPath(46, shY, fAng, 60, 26, 22), saroniteT, { split: 50 });
  cel(ctx, limbPath(fex, fey, fAng + 0.2, 52, 22, 20), trimSteel, { split: fex + 4 });

  // Frostmourne blade
  ctx.save();
  ctx.translate(fhx, fhy);
  ctx.rotate(pose === 'guard' ? 0.62 : 0.28);
  ctx.shadowColor = '#4fd8ff';
  ctx.shadowBlur = 22;
  cel(
    ctx,
    (c) => {
      c.moveTo(-11, 0);
      c.lineTo(-15, -225);
      c.lineTo(0, -275);
      c.lineTo(15, -225);
      c.lineTo(11, 0);
      c.closePath();
    },
    tone('#88cae8', rim, -0.4),
    { split: 2, lineWidth: 2.4 }
  );
  ctx.strokeStyle = '#e0f7ff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(0, -230);
  ctx.stroke();
  // Crossguard
  cel(
    ctx,
    (c) => {
      c.moveTo(-48, -10);
      c.quadraticCurveTo(0, 16, 48, -10);
      c.lineTo(32, 16);
      c.lineTo(-32, 16);
      c.closePath();
    },
    trimSteel,
    { split: 4, lineWidth: 2.2 }
  );
  ctx.restore();
}

function drawArchimonde(rc: RigContext): void {
  const { ctx, localFrame, scene } = rc;
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const pulse = 0.85 + Math.sin(lf * 0.18) * 0.15;

  const skinT = tone('#4a5f7a', rim, -0.42);
  const armorT = tone('#1f1a29', rim, -0.45);
  const goldT = tone('#b48a3e', rim, -0.38);

  // Fel fire aura behind Archimonde
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, -60, 30, 0, -60, 260 * pulse);
  g.addColorStop(0, 'rgba(57, 255, 20, 0.52)');
  g.addColorStop(0.55, 'rgba(16, 185, 129, 0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -60, 260 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Towering demonic torso
  cel(
    ctx,
    (c) => {
      c.moveTo(-88, -155);
      c.lineTo(88, -155);
      c.lineTo(66, 85);
      c.lineTo(-66, 85);
      c.closePath();
    },
    armorT,
    { split: 16 }
  );
  // Fel chest runes
  ctx.save();
  ctx.strokeStyle = '#39ff14';
  ctx.shadowColor = '#39ff14';
  ctx.shadowBlur = 18;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -110);
  ctx.lineTo(-26, -50);
  ctx.lineTo(0, 12);
  ctx.lineTo(26, -50);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Massive spiked shoulder armor
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    cel(
      ctx,
      (c) => {
        c.moveTo(42, -165);
        c.lineTo(148, -210);
        c.lineTo(136, -98);
        c.lineTo(64, -102);
        c.closePath();
      },
      goldT,
      { split: 84 }
    );
    ctx.restore();
  }

  // Head + sweeping Eredar demonic horns
  ctx.save();
  ctx.translate(0, -212);
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    cel(
      ctx,
      (c) => {
        c.moveTo(26, -24);
        c.quadraticCurveTo(96, -68, 118, -135);
        c.quadraticCurveTo(68, -92, 46, -52);
        c.lineTo(18, -12);
        c.closePath();
      },
      tone('#272030', rim),
      { split: 60 }
    );
    ctx.restore();
  }
  cel(ctx, (c) => c.ellipse(0, 0, 36, 44, 0, 0, Math.PI * 2), skinT, { split: 6 });
  // Glowing fel green eyes
  ctx.save();
  ctx.fillStyle = '#39ff14';
  ctx.shadowColor = '#39ff14';
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.ellipse(-14, -4, 9, 4.5, 0.15, 0, Math.PI * 2);
  ctx.ellipse(14, -4, 9, 4.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Raised arms unleashing fel devastation
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    const [ex, ey] = limbEnd(76, -140, 2.15, 86);
    const [hx, hy] = limbEnd(ex, ey, 2.55, 76);
    cel(ctx, limbPath(76, -140, 2.15, 86, 40, 32), skinT, { split: 80 });
    cel(ctx, limbPath(ex, ey, 2.55, 76, 32, 26), armorT, { split: ex + 6 });
    ctx.save();
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 26;
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(hx, hy, 22 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }
}

function drawBigglesworth(rc: RigContext): void {
  const { ctx, localFrame, scene } = rc;
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const furT = tone('#cbd5e1', rim, -0.32);
  const tailSway = Math.sin(lf * 0.12) * 14;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swaying curved tail
  ctx.save();
  ctx.strokeStyle = '#07080d';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, 18);
  ctx.quadraticCurveTo(-52, 4, -44 + tailSway * 0.4, -32);
  ctx.stroke();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.restore();

  // Sitting cat body
  cel(
    ctx,
    (c) => {
      c.ellipse(0, 6, 24, 28, 0, 0, Math.PI * 2);
    },
    furT,
    { split: 6, lineWidth: 2.4 }
  );

  // Chest white patch
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(4, 10, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head + pointed ears
  ctx.save();
  ctx.translate(6, -24 + Math.sin(lf * 0.1) * 1.5);
  cel(
    ctx,
    (c) => {
      c.moveTo(-16, -8);
      c.lineTo(-20, -28);
      c.lineTo(-4, -16);
      c.lineTo(4, -16);
      c.lineTo(18, -28);
      c.lineTo(16, -8);
      c.closePath();
    },
    furT,
    { split: 2, lineWidth: 2.2 }
  );
  cel(ctx, (c) => c.ellipse(0, 0, 18, 15, 0, 0, Math.PI * 2), furT, { split: 3, lineWidth: 2.4 });
  // Big warm amber eyes
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-6, -1, 3.6, 0, Math.PI * 2);
  ctx.arc(7, -1, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#07080d';
  ctx.beginPath();
  ctx.arc(-6, -1, 1.6, 0, Math.PI * 2);
  ctx.arc(7, -1, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Cute pink nose
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.lineTo(-3, 6);
  ctx.lineTo(3, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAdventurer(rc: RigContext): void {
  const { ctx, localFrame, scene } = rc;
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const shY = -120 + Math.sin(lf * 0.14) * 2.5;
  const steelT = tone('#64748b', rim, -0.4);
  const goldT = tone('#d97706', rim, -0.35);

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 86, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  cel(ctx, limbPath(-20, 10, -0.22, 146, 28, 20), tone('#334155', rim), { split: -14 });
  cel(ctx, limbPath(20, 10, 0.22, 146, 28, 20), steelT, { split: 24 });

  // Torso
  cel(ctx, (c) => c.roundRect(-44, shY, 88, 134, 8), steelT, { split: 8 });
  // Helmeted head
  cel(ctx, (c) => c.ellipse(0, shY - 38, 24, 28, 0, 0, Math.PI * 2), steelT, { split: 4 });
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-14, shY - 42, 28, 7);

  // Shield on back arm
  cel(
    ctx,
    (c) => {
      c.moveTo(-78, shY + 8);
      c.lineTo(-28, shY + 8);
      c.lineTo(-32, shY + 94);
      c.lineTo(-53, shY + 118);
      c.lineTo(-74, shY + 94);
      c.closePath();
    },
    goldT,
    { split: -50 }
  );

  // Front arm + glowing sword
  const swing = 1.45 + Math.sin(lf * 0.25) * 0.25;
  const [fex, fey] = limbEnd(42, shY, swing, 58);
  const [fhx, fhy] = limbEnd(fex, fey, swing + 0.15, 50);
  cel(ctx, limbPath(42, shY, swing, 58, 24, 20), steelT, { split: 46 });
  cel(ctx, limbPath(fex, fey, swing + 0.15, 50, 20, 18), steelT, { split: fex + 4 });
  ctx.save();
  ctx.translate(fhx, fhy);
  ctx.rotate(0.75);
  ctx.shadowColor = '#ffd15c';
  ctx.shadowBlur = 18;
  cel(
    ctx,
    (c) => {
      c.moveTo(-8, 0);
      c.lineTo(-10, -185);
      c.lineTo(0, -215);
      c.lineTo(10, -185);
      c.lineTo(8, 0);
      c.closePath();
    },
    tone('#fef08a', rim, -0.28),
    { split: 2, lineWidth: 2 }
  );
  ctx.restore();
}

function drawCultist(rc: RigContext): void {
  const { ctx, localFrame, scene } = rc;
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const shY = -114 + Math.sin(lf * 0.08) * 2;
  const robeT = tone('#1d1526', rim, -0.45);

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 72, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  cel(
    ctx,
    (c) => {
      c.moveTo(-38, shY);
      c.lineTo(38, shY);
      c.lineTo(62, 164);
      c.lineTo(-62, 164);
      c.closePath();
    },
    robeT,
    { split: 6 }
  );
  // Pointed cultist hood
  cel(
    ctx,
    (c) => {
      c.moveTo(-30, shY + 6);
      c.quadraticCurveTo(-34, shY - 54, 0, shY - 76);
      c.quadraticCurveTo(34, shY - 54, 30, shY + 6);
      c.closePath();
    },
    tone(shade('#1d1526', 0.1), rim, -0.45),
    { split: 4 }
  );
  // Glowing green eyes under hood
  ctx.fillStyle = '#39ff14';
  ctx.beginPath();
  ctx.arc(-7, shY - 26, 2.6, 0, Math.PI * 2);
  ctx.arc(7, shY - 26, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

export function drawKelThuzadCast(rc: RigContext): void {
  const variant = rc.actor.variant ?? 'antonidas';
  if (variant === 'antonidas') {
    drawAntonidas(rc);
  } else if (variant === 'paladinArthas') {
    drawPaladinArthas(rc);
  } else if (variant === 'dkArthas') {
    drawDkArthas(rc);
  } else if (variant === 'archimonde') {
    drawArchimonde(rc);
  } else if (variant === 'bigglesworth') {
    drawBigglesworth(rc);
  } else if (variant === 'adventurer') {
    drawAdventurer(rc);
  } else {
    drawCultist(rc);
  }
}
