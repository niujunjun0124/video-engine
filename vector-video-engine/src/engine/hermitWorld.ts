import type { SceneSpec } from '../types/storyboard';
import { boltPath, cel, shade, tone } from './cel';
import { clamp, easeOutCubic, mulberry32 } from './math';

// Environments & VFX for 《隐士与囚徒》 — Victorian electrical-age gothic.
// References: Victorian electrical laboratory (Tesla coil, brass apparatus, gas lamps, chalkboard formulas),
// lab explosion & charred ruins, academic lecture hall, gas-lit London street with newspaper scandal,
// Victorian courtroom, gallows at dawn, stone prison cell with chalk blueprints, "Black Eye" cult chapel,
// Oletus Manor in a thunderstorm with cipher machine, perpetual-motion blueprint void.

export const COIL_TOP = { x: 1480, y: 322 };
const FLOOR_Y = 770;

const HERMIT_ENVS = new Set([
  'lorenzLab',
  'labExplosion',
  'labAshes',
  'lectureHall',
  'cityStreetNews',
  'courtroom',
  'gallows',
  'prisonCellStone',
  'cultistChapel',
  'stormManor',
  'blueprintVoid',
]);

function woodFloor(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, rim: string) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, h);
  g.addColorStop(0, shade(color, -0.2));
  g.addColorStop(1, shade(color, -0.65));
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = -12; i <= 12; i++) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + i * 70, FLOOR_Y);
    ctx.lineTo(w / 2 + i * 220, h);
    ctx.stroke();
  }
  for (let y = FLOOR_Y + 30, k = 1; y < h; y += 20 + k * 8, k++) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = rim + '55';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(w, FLOOR_Y);
  ctx.stroke();
}

function brickWall(ctx: CanvasRenderingContext2D, w: number, top: number, bottom: number, color: string, seed: number) {
  ctx.fillStyle = color;
  ctx.fillRect(0, top, w, bottom - top);
  const rng = mulberry32(seed);
  for (let y = top, row = 0; y < bottom; y += 34, row++) {
    for (let x = (row % 2) * -40; x < w; x += 80) {
      ctx.fillStyle = shade(color, (rng() - 0.5) * 0.35);
      ctx.fillRect(x + 2, y + 2, 76, 30);
    }
  }
}

function gasLamp(ctx: CanvasRenderingContext2D, x: number, y: number, lf: number, seed: number) {
  const flick = 0.85 + Math.sin(lf * 0.4 + seed) * 0.08 + Math.sin(lf * 1.3 + seed * 2) * 0.05;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 220 * flick);
  g.addColorStop(0, 'rgba(255, 200, 110, 0.55)');
  g.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 220 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2016';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 40, y + 30);
  ctx.quadraticCurveTo(x - 30, y + 10, x, y + 14);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 236, 190, 0.9)';
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 14);
  ctx.lineTo(x + 12, y - 14);
  ctx.lineTo(x + 9, y + 12);
  ctx.lineTo(x - 9, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 15, y - 20, 30, 6);
}

function teslaCoil(ctx: CanvasRenderingContext2D, x: number, rim: string, lf: number, broken = false) {
  ctx.save();
  if (broken) {
    ctx.translate(x, FLOOR_Y);
    ctx.rotate(0.42);
    ctx.translate(-x, -FLOOR_Y);
  }
  // Base cabinet
  cel(ctx, (c) => c.roundRect(x - 90, 610, 180, 160, 6), tone('#3a2618', rim), { split: x + 20 });
  ctx.fillStyle = '#c9a24a';
  for (const dx of [-60, 60]) {
    ctx.beginPath();
    ctx.arc(x + dx, 650, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass dial
  cel(ctx, (c) => c.arc(x, 690, 26, 0, Math.PI * 2), tone('#c9a24a', rim), { split: x + 6, lineWidth: 2 });
  ctx.strokeStyle = '#1a1208';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, 690);
  ctx.lineTo(x + Math.cos(lf * 0.05) * 18, 690 + Math.sin(lf * 0.05) * 18);
  ctx.stroke();
  // Secondary coil column
  cel(ctx, (c) => c.rect(x - 34, 380, 68, 232), tone('#7a4a24', rim), { split: x + 8 });
  ctx.strokeStyle = '#d98a3a';
  ctx.lineWidth = 2;
  for (let y = 388; y < 608; y += 7) {
    ctx.beginPath();
    ctx.moveTo(x - 33, y);
    ctx.lineTo(x + 33, y + 2);
    ctx.stroke();
  }
  // Primary ring at base
  ctx.strokeStyle = '#c87533';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(x, 600, 70, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Toroid top
  cel(ctx, (c) => c.ellipse(x, COIL_TOP.y + 20, 104, 34, 0, 0, Math.PI * 2), tone('#9aa3b0', rim), { split: x + 30 });
  ctx.fillStyle = 'rgba(10,12,18,0.7)';
  ctx.beginPath();
  ctx.ellipse(x, COIL_TOP.y + 14, 40, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function crowd(ctx: CanvasRenderingContext2D, x0: number, x1: number, baseY: number, count: number, seed: number, color: string, lf: number, cheer = false) {
  const rng = mulberry32(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * (i / Math.max(1, count - 1)) + (rng() - 0.5) * 30;
    const s = 0.8 + rng() * 0.4;
    const y = baseY + (rng() - 0.5) * 24;
    const bob = cheer ? Math.abs(Math.sin(lf * 0.3 + i)) * -6 : Math.sin(lf * 0.05 + i) * 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y + bob - 60 * s, 15 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.moveTo(x - 30 * s, y + 80);
    ctx.quadraticCurveTo(x - 30 * s, y + bob - 40 * s, x, y + bob - 42 * s);
    ctx.quadraticCurveTo(x + 30 * s, y + bob - 40 * s, x + 30 * s, y + 80);
    ctx.closePath();
    ctx.fill();
    const hat = rng();
    if (hat < 0.45) {
      ctx.fillRect(x - 13 * s, y + bob - 104 * s, 26 * s, 30 * s);
      ctx.fillRect(x - 21 * s, y + bob - 76 * s, 42 * s, 5 * s);
    } else if (hat < 0.65) {
      ctx.beginPath();
      ctx.ellipse(x, y + bob - 74 * s, 24 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (cheer && i % 3 === 0) {
      ctx.fillRect(x + 16 * s, y + bob - 80 * s - Math.abs(Math.sin(lf * 0.3 + i)) * 10, 8 * s, 40 * s);
    }
  }
}

function gothicArch(ctx: CanvasRenderingContext2D, x: number, w: number, top: number, bottom: number) {
  ctx.moveTo(x - w / 2, bottom);
  ctx.lineTo(x - w / 2, top + w * 0.6);
  ctx.quadraticCurveTo(x - w / 2, top, x, top - w * 0.2);
  ctx.quadraticCurveTo(x + w / 2, top, x + w / 2, top + w * 0.6);
  ctx.lineTo(x + w / 2, bottom);
  ctx.closePath();
}

function blackEye(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lf: number) {
  const pulse = 0.7 + Math.sin(lf * 0.12) * 0.3;
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.2);
  g.addColorStop(0, `rgba(168, 85, 247, ${0.45 * pulse})`);
  g.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c084fc';
  ctx.shadowColor = '#a855f7';
  ctx.shadowBlur = 24;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + lf * 0.004;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1);
    ctx.lineTo(Math.cos(a) * r * (i % 2 ? 1.35 : 1.55), Math.sin(a) * r * (i % 2 ? 1.35 : 1.55));
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, 0);
  ctx.quadraticCurveTo(0, -r * 0.62, r * 0.8, 0);
  ctx.quadraticCurveTo(0, r * 0.62, -r * 0.8, 0);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#030206';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function perpetualWheel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lf: number, color: string, reveal: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.lineWidth = 3;
  const circ = Math.PI * 2 * r;
  ctx.setLineDash([circ * reveal, circ]);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = reveal;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
  ctx.stroke();
  const rot = lf * 0.012;
  for (let i = 0; i < 12; i++) {
    const a = rot + (i / 12) * Math.PI * 2;
    const ex = Math.cos(a) * r;
    const ey = Math.sin(a) * r;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    // Hinged overbalancing arm with weight
    const hang = a + (Math.cos(a) > 0 ? 0.9 : -0.2);
    const wx = ex + Math.cos(hang) * r * 0.22;
    const wy = ey + Math.sin(hang) * r * 0.22;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(wx, wy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wx, wy, r * 0.045, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Dimension lines & annotations
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(-r * 1.3, r * 1.15);
  ctx.lineTo(r * 1.3, r * 1.15);
  ctx.moveTo(r * 1.25, -r);
  ctx.lineTo(r * 1.25, r);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 22px Georgia, serif';
  ctx.fillStyle = color;
  ctx.fillText('PERPETUUM MOBILE  —  A. LORENZ / H. BALSA', -r * 1.3, -r * 1.12);
  ctx.fillText('∮ E·dl = −dΦ/dt', r * 0.6, r * 1.32);
  ctx.restore();
}

export function drawHermitEnvironment(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  w: number,
  h: number,
  lf: number
): boolean {
  const env = scene.environment as string;
  if (!HERMIT_ENVS.has(env)) return false;
  const rim = scene.theme.rimLight;
  const accent = scene.theme.accentGlow;

  if (env === 'lorenzLab' || env === 'labExplosion') {
    brickWall(ctx, w, 0, FLOOR_Y, shade(scene.theme.bgTop, 0.25), 311);
    // Darken toward top
    const v = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    v.addColorStop(0, 'rgba(0,0,0,0.65)');
    v.addColorStop(1, 'rgba(0,0,0,0.15)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, FLOOR_Y);
    // Wood wainscot
    cel(ctx, (c) => c.rect(0, 560, w, FLOOR_Y - 560), tone('#3a2618', rim, -0.45), { split: w * 0.7, lineWidth: 2 });
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    for (let x = 60; x < w; x += 160) ctx.strokeRect(x, 590, 120, 150);
    // Arched window with moonlight
    ctx.save();
    ctx.beginPath();
    gothicArch(ctx, 690, 170, 150, 520);
    ctx.fillStyle = shade(scene.theme.bgBottom, 0.6);
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = 'rgba(230, 240, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(730, 230, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#1a120a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    gothicArch(ctx, 690, 170, 150, 520);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(690, 120);
    ctx.lineTo(690, 520);
    ctx.moveTo(605, 330);
    ctx.lineTo(775, 330);
    ctx.stroke();
    // Blackboard with formulas
    cel(ctx, (c) => c.rect(70, 230, 420, 280), tone('#5a3a22', rim), { split: 400 });
    ctx.fillStyle = '#1d2a24';
    ctx.fillRect(84, 244, 392, 252);
    ctx.save();
    ctx.strokeStyle = 'rgba(240,240,230,0.75)';
    ctx.fillStyle = 'rgba(240,240,230,0.8)';
    ctx.lineWidth = 2;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('∇ × B = μ₀J + μ₀ε₀ ∂E/∂t', 100, 286);
    ctx.fillText('F = q(E + v × B)', 100, 326);
    ctx.fillText('(+)  ⟷  (−)', 100, 366);
    ctx.beginPath();
    ctx.arc(390, 420, 50, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(390, 420);
      ctx.lineTo(390 + Math.cos(a) * 50, 420 + Math.sin(a) * 50);
    }
    ctx.moveTo(110, 450);
    ctx.bezierCurveTo(160, 390, 220, 500, 280, 430);
    ctx.stroke();
    ctx.restore();
    // Shelves with jars & bottles
    for (const sy of [300, 420]) {
      cel(ctx, (c) => c.rect(960, sy, 320, 14), tone('#4a3020', rim), { split: 1200, lineWidth: 2 });
      const rng = mulberry32(sy);
      for (let i = 0; i < 7; i++) {
        const bx = 980 + i * 44;
        const bh = 34 + rng() * 40;
        const col = ['#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#94a3b8'][i % 5];
        ctx.fillStyle = col + '88';
        ctx.strokeStyle = '#0a0a0f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, sy - bh, 28, bh, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5a3a22';
        ctx.fillRect(bx + 8, sy - bh - 8, 12, 8);
      }
    }
    // Wall gears
    ctx.save();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 5;
    for (const [gx, gy, gr, dir] of [[880, 200, 46, 1], [944, 252, 30, -1]] as const) {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(lf * 0.02 * dir);
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.fillStyle = '#8a6a2a';
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(-5, -gr - 9, 10, 10);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
    // Workbench with brass apparatus
    cel(ctx, (c) => c.rect(820, 640, 440, 22), tone('#5a3a22', rim), { split: 1180 });
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(840, 662, 18, 108);
    ctx.fillRect(1222, 662, 18, 108);
    cel(ctx, (c) => c.arc(900, 612, 26, 0, Math.PI * 2), tone('#9ad1e8', rim, -0.3), { split: 906, lineWidth: 2 });
    cel(ctx, (c) => c.rect(960, 596, 80, 44), tone('#a8822e', rim), { split: 1010, lineWidth: 2 });
    cel(ctx, (c) => c.rect(1080, 570, 18, 70), tone('#c87533', rim), { split: 1090, lineWidth: 2 });
    cel(ctx, (c) => c.arc(1089, 566, 14, 0, Math.PI * 2), tone('#d4d4d8', rim), { split: 1094, lineWidth: 2 });
    // Hanging cables from ceiling
    ctx.strokeStyle = '#121212';
    ctx.lineWidth = 4;
    for (const [x0, x1] of [[200, 520], [1100, 1420], [1600, 1880]]) {
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.quadraticCurveTo((x0 + x1) / 2, 120 + Math.sin(lf * 0.03 + x0) * 6, x1, 0);
      ctx.stroke();
    }
    gasLamp(ctx, 560, 330, lf, 1);
    gasLamp(ctx, 1280, 220, lf, 2);
    teslaCoil(ctx, COIL_TOP.x, rim, lf);
    woodFloor(ctx, w, h, '#4a3020', rim);

    if (env === 'labExplosion') {
      const t = clamp(lf / 18);
      const R = easeOutCubic(t) * 1100 + 60;
      const cx = 960;
      const cy = 560;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, 'rgba(255,255,245,1)');
      g.addColorStop(0.2, 'rgba(255,230,160,0.95)');
      g.addColorStop(0.5, 'rgba(255,120,30,0.75)');
      g.addColorStop(0.8, 'rgba(160,30,10,0.45)');
      g.addColorStop(1, 'rgba(40,5,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Flames from the floor
      for (let i = 0; i < 18; i++) {
        const fx = (w / 18) * i + 40 + Math.sin(lf * 0.2 + i) * 14;
        const fh = 180 + Math.sin(lf * 0.3 + i * 1.9) * 70;
        ctx.fillStyle = i % 2 ? 'rgba(255,170,40,0.7)' : 'rgba(255,90,20,0.65)';
        ctx.beginPath();
        ctx.moveTo(fx - 55, FLOOR_Y + 40);
        ctx.quadraticCurveTo(fx - 10, FLOOR_Y - fh * 0.6, fx + Math.sin(lf * 0.25 + i) * 20, FLOOR_Y - fh);
        ctx.quadraticCurveTo(fx + 20, FLOOR_Y - fh * 0.5, fx + 55, FLOOR_Y + 40);
        ctx.closePath();
        ctx.fill();
      }
      // Smoke ceiling
      ctx.fillStyle = 'rgba(20,10,8,0.6)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 240 + Math.sin(lf * 0.02 + i) * 40, 60 + (i % 2) * 40, 220, 110, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return true;
  }

  if (env === 'labAshes') {
    brickWall(ctx, w, 0, FLOOR_Y, '#1c1e24', 919);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, w, FLOOR_Y);
    // Scorch marks
    const rng = mulberry32(55);
    for (let i = 0; i < 9; i++) {
      const sg = ctx.createRadialGradient(rng() * w, 200 + rng() * 500, 10, rng() * w, 300 + rng() * 400, 220);
      sg.addColorStop(0, 'rgba(0,0,0,0.7)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, FLOOR_Y);
    }
    // Broken roof hole & light shaft
    ctx.fillStyle = shade(scene.theme.bgBottom, 0.9);
    ctx.beginPath();
    ctx.moveTo(380, 0);
    ctx.lineTo(760, 0);
    ctx.lineTo(700, 50);
    ctx.lineTo(620, 30);
    ctx.lineTo(520, 70);
    ctx.lineTo(430, 40);
    ctx.closePath();
    ctx.fill();
    const shaft = ctx.createLinearGradient(560, 0, 900, FLOOR_Y);
    shaft.addColorStop(0, 'rgba(220,230,245,0.35)');
    shaft.addColorStop(1, 'rgba(220,230,245,0.02)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(400, 0);
    ctx.lineTo(740, 0);
    ctx.lineTo(1220, FLOOR_Y + 60);
    ctx.lineTo(700, FLOOR_Y + 60);
    ctx.closePath();
    ctx.fill();
    // Collapsed coil & fallen beams
    teslaCoil(ctx, 1520, rim, 0, true);
    for (const [x0, y0, x1, y1] of [[120, 120, 820, 760], [1900, 80, 1180, 760], [300, 0, 160, 760]]) {
      ctx.save();
      ctx.strokeStyle = '#0c0807';
      ctx.lineWidth = 34;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,110,40,0.35)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    woodFloor(ctx, w, h, '#24201e', rim);
    // Scattered burnt papers
    const pr = mulberry32(77);
    for (let i = 0; i < 22; i++) {
      ctx.save();
      ctx.translate(pr() * w, FLOOR_Y + 30 + pr() * 260);
      ctx.rotate(pr() * 6);
      ctx.fillStyle = pr() > 0.4 ? '#cbbd9c' : '#7a6a50';
      ctx.fillRect(-22, -15, 44, 30);
      ctx.fillStyle = 'rgba(20,10,5,0.8)';
      ctx.fillRect(10, -15, 12, 30);
      ctx.restore();
    }
    return true;
  }

  if (env === 'lectureHall') {
    cel(ctx, (c) => c.rect(0, 0, w, FLOOR_Y), tone('#3a2416', rim, -0.5), { split: w, lineWidth: 0.1 });
    // Tall arched windows with warm daylight
    for (const x of [300, 760, 1160, 1620]) {
      ctx.save();
      ctx.beginPath();
      gothicArch(ctx, x, 180, 110, 560);
      ctx.fillStyle = 'rgba(255, 220, 150, 0.35)';
      ctx.fill();
      ctx.strokeStyle = '#1a0f08';
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.restore();
    }
    // Banners
    for (const x of [530, 1390]) {
      cel(
        ctx,
        (c) => {
          c.moveTo(x - 50, 80);
          c.lineTo(x + 50, 80);
          c.lineTo(x + 50, 380);
          c.lineTo(x, 340);
          c.lineTo(x - 50, 380);
          c.closePath();
        },
        tone('#7a1f2a', rim),
        { split: x + 10 }
      );
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, 180, 26, 0, Math.PI * 2);
      ctx.moveTo(x - 14, 180);
      ctx.lineTo(x + 14, 180);
      ctx.moveTo(x, 166);
      ctx.lineTo(x, 194);
      ctx.stroke();
    }
    // Chandelier
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(960, 0);
    ctx.lineTo(960, 110);
    ctx.ellipse(960, 130, 120, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 7; i++) gasLamp(ctx, 860 + i * 33, 112, lf, i);
    // Spotlight cone on the speaker
    const sp = ctx.createLinearGradient(960, 0, 960, FLOOR_Y);
    sp.addColorStop(0, 'rgba(255,236,190,0.0)');
    sp.addColorStop(1, 'rgba(255,236,190,0.28)');
    ctx.fillStyle = sp;
    ctx.beginPath();
    ctx.moveTo(900, 0);
    ctx.lineTo(1020, 0);
    ctx.lineTo(1180, FLOOR_Y + 40);
    ctx.lineTo(740, FLOOR_Y + 40);
    ctx.closePath();
    ctx.fill();
    // Lectern
    cel(
      ctx,
      (c) => {
        c.moveTo(1180, 600);
        c.lineTo(1300, 600);
        c.lineTo(1280, 770);
        c.lineTo(1200, 770);
        c.closePath();
      },
      tone('#5a3a22', rim),
      { split: 1260 }
    );
    woodFloor(ctx, w, h, '#4a2e1c', rim);
    // Tiered audience left & right (applauding)
    for (let tier = 0; tier < 3; tier++) {
      crowd(ctx, 20, 520 - tier * 60, 700 + tier * 110, 7 - tier, 31 + tier, `rgba(10,6,4,${0.82 + tier * 0.06})`, lf, true);
      crowd(ctx, 1400 + tier * 60, 1900, 700 + tier * 110, 7 - tier, 61 + tier, `rgba(10,6,4,${0.82 + tier * 0.06})`, lf, true);
    }
    return true;
  }

  if (env === 'cityStreetNews') {
    // Foggy dusk sky
    const sky = ctx.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, scene.theme.bgTop);
    sky.addColorStop(1, shade(scene.theme.bgBottom, 0.4));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    // Townhouse row
    const rng = mulberry32(404);
    let x = -40;
    while (x < w) {
      const bw = 200 + rng() * 120;
      const top = 160 + rng() * 120;
      const col = shade('#2a2430', (rng() - 0.5) * 0.3);
      cel(ctx, (c) => c.rect(x, top, bw, FLOOR_Y - top), tone(col, rim, -0.35), { split: x + bw * 0.7, lineWidth: 2 });
      // Gable roof & chimneys
      ctx.fillStyle = '#14101a';
      ctx.beginPath();
      ctx.moveTo(x - 6, top);
      ctx.lineTo(x + bw / 2, top - 60);
      ctx.lineTo(x + bw + 6, top);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(x + bw * 0.7, top - 90, 26, 60);
      // Windows
      for (let wy = top + 40; wy < FLOOR_Y - 120; wy += 90) {
        for (let wx = x + 26; wx < x + bw - 50; wx += 64) {
          const lit = rng() > 0.4;
          ctx.fillStyle = lit ? 'rgba(255, 200, 110, 0.75)' : 'rgba(20,24,34,0.9)';
          ctx.fillRect(wx, wy, 34, 52);
          ctx.strokeStyle = '#0a0a10';
          ctx.lineWidth = 3;
          ctx.strokeRect(wx, wy, 34, 52);
        }
      }
      x += bw;
    }
    // Fog band
    const fog = ctx.createLinearGradient(0, 420, 0, FLOOR_Y);
    fog.addColorStop(0, 'rgba(160,170,190,0)');
    fog.addColorStop(1, 'rgba(160,170,190,0.35)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 420, w, FLOOR_Y - 420);
    // Newspaper billboard with headline
    cel(ctx, (c) => c.rect(620, 180, 680, 220), tone('#e8dcc0', rim, -0.3), { split: 1200 });
    ctx.fillStyle = '#1a1208';
    ctx.font = '900 30px "Noto Serif SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE DAILY TELEGRAPH · 号外', 960, 222);
    ctx.font = '900 46px "Noto Serif SC", Georgia, serif';
    ctx.fillText('天才学徒控诉恩师窃取专利！', 960, 290);
    ctx.font = '600 24px "Noto Serif SC", Georgia, serif';
    ctx.fillText('洛伦兹实验室师徒决裂 · 永动机专利归属成谜', 960, 340);
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#1a1208';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(650, 236);
    ctx.lineTo(1270, 236);
    ctx.moveTo(650, 360);
    ctx.lineTo(1270, 360);
    ctx.stroke();
    // Gas lampposts
    for (const lx of [220, 1700]) {
      ctx.fillStyle = '#0c0c10';
      ctx.fillRect(lx - 6, 330, 12, FLOOR_Y - 330);
      gasLamp(ctx, lx, 320, lf, lx);
    }
    // Cobblestone street
    const cg = ctx.createLinearGradient(0, FLOOR_Y, 0, h);
    cg.addColorStop(0, '#2a2a32');
    cg.addColorStop(1, '#0c0c10');
    ctx.fillStyle = cg;
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    for (let y = FLOOR_Y + 14, r = 0; y < h; y += 22, r++) {
      for (let cx = (r % 2) * 30; cx < w; cx += 60) {
        ctx.beginPath();
        ctx.ellipse(cx, y, 26, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Gossiping crowd
    crowd(ctx, 30, 560, 740, 8, 701, 'rgba(8,8,12,0.92)', lf);
    crowd(ctx, 1360, 1890, 740, 8, 702, 'rgba(8,8,12,0.92)', lf);
    return true;
  }

  if (env === 'courtroom') {
    cel(ctx, (c) => c.rect(0, 0, w, FLOOR_Y), tone('#2e1c12', rim, -0.4), { split: w * 0.75, lineWidth: 0.1 });
    // Wood panels
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    for (let x = 0; x < w; x += 140) ctx.strokeRect(x + 10, 420, 120, 320);
    // Columns
    for (const cx of [140, 560, 1360, 1780]) {
      cel(ctx, (c) => c.rect(cx - 36, 60, 72, FLOOR_Y - 60), tone('#5a5048', rim), { split: cx + 10 });
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 12, 70);
        ctx.lineTo(cx + i * 12, FLOOR_Y - 10);
        ctx.stroke();
      }
    }
    // Royal crest with scales of justice
    ctx.save();
    ctx.translate(960, 150);
    cel(ctx, (c) => c.arc(0, 0, 80, 0, Math.PI * 2), tone('#7a5a1e', rim), { split: 20 });
    ctx.strokeStyle = '#f0d27a';
    ctx.lineWidth = 4;
    const tip = Math.sin(lf * 0.05) * 0.12;
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(0, 40);
    ctx.moveTo(-50 * Math.cos(tip), -24 - 50 * Math.sin(tip));
    ctx.lineTo(50 * Math.cos(tip), -24 + 50 * Math.sin(tip));
    ctx.stroke();
    for (const s of [-1, 1]) {
      const px = s * 50 * Math.cos(tip);
      const py = -24 + s * 50 * Math.sin(tip);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 14, py + 30);
      ctx.lineTo(px + 14, py + 30);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
    // Judge behind high bench
    ctx.save();
    ctx.translate(960, 330);
    cel(ctx, (c) => c.ellipse(0, 40, 70, 60, 0, Math.PI, 0), tone('#0e0e14', rim), { split: 20 });
    cel(ctx, (c) => c.ellipse(0, -10, 24, 28, 0, 0, Math.PI * 2), tone('#e8d0b8', rim, -0.28), { split: 8 });
    // Powdered wig curls
    ctx.fillStyle = '#f1efe8';
    ctx.strokeStyle = '#07080d';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 28, -14 + Math.sin(a) * 28, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(s * 28, 2 + k * 14, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
    // High bench
    cel(ctx, (c) => c.rect(680, 380, 560, 190), tone('#4a2c18', rim), { split: 1120 });
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 3;
    ctx.strokeRect(700, 400, 520, 150);
    // Gavel strike (periodic)
    const cyc = lf % 48;
    const lift = cyc < 30 ? Math.min(1, cyc / 30) : Math.max(0, 1 - (cyc - 30) / 4);
    ctx.save();
    ctx.translate(1060, 378);
    ctx.rotate(-0.9 * lift);
    cel(ctx, (c) => c.rect(-4, -60, 8, 60), tone('#5a3a22', rim), { split: 0, lineWidth: 2 });
    cel(ctx, (c) => c.roundRect(-22, -76, 44, 20, 5), tone('#3a2416', rim), { split: 4, lineWidth: 2 });
    ctx.restore();
    if (cyc >= 34 && cyc < 38) {
      ctx.strokeStyle = 'rgba(255,240,200,0.8)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI + (i / 5) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(1060 + Math.cos(a) * 30, 376 + Math.sin(a) * 30);
        ctx.lineTo(1060 + Math.cos(a) * 60, 376 + Math.sin(a) * 60);
        ctx.stroke();
      }
    }
    woodFloor(ctx, w, h, '#3a2416', rim);
    // Gallery crowds
    crowd(ctx, 20, 480, 690, 6, 811, 'rgba(6,4,4,0.92)', lf);
    crowd(ctx, 1440, 1900, 690, 6, 812, 'rgba(6,4,4,0.92)', lf);
    // Defendant dock rail
    cel(ctx, (c) => c.rect(1000, 720, 520, 18), tone('#5a3a22', rim), { split: 1400, lineWidth: 2 });
    for (let x = 1010; x < 1520; x += 46) {
      ctx.fillStyle = '#2a1a10';
      ctx.fillRect(x, 738, 10, 70);
    }
    return true;
  }

  if (env === 'gallows') {
    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, scene.theme.bgTop);
    sky.addColorStop(0.7, scene.theme.bgBottom);
    sky.addColorStop(1, accent);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    // Low dawn sun
    const sg = ctx.createRadialGradient(1400, 640, 10, 1400, 640, 380);
    sg.addColorStop(0, 'rgba(255, 210, 160, 0.95)');
    sg.addColorStop(0.15, 'rgba(255, 140, 90, 0.6)');
    sg.addColorStop(1, 'rgba(255, 100, 60, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);
    // Distant city silhouette
    ctx.fillStyle = 'rgba(20,10,14,0.75)';
    const rng = mulberry32(911);
    for (let x = 0; x < w; x += 60) {
      const bh = 60 + rng() * 140;
      ctx.fillRect(x, FLOOR_Y - bh, 58, bh);
      if (rng() > 0.8) {
        ctx.beginPath();
        ctx.moveTo(x + 10, FLOOR_Y - bh);
        ctx.lineTo(x + 29, FLOOR_Y - bh - 80);
        ctx.lineTo(x + 48, FLOOR_Y - bh);
        ctx.fill();
      }
    }
    // Gallows structure (silhouette with warm rim)
    ctx.save();
    ctx.fillStyle = '#0c0607';
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    const parts: [number, number, number, number][] = [
      [480, 560, 600, 40], // platform
      [520, 600, 22, 170],
      [1040, 600, 22, 170],
      [560, 180, 34, 380], // main post
      [540, 170, 420, 30], // crossbeam
    ];
    for (const [px, py, pw, ph] of parts) {
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);
    }
    ctx.beginPath();
    ctx.moveTo(594, 270);
    ctx.lineTo(680, 200);
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#0c0607';
    ctx.stroke();
    // Steps
    for (let i = 0; i < 6; i++) ctx.fillRect(1080 + i * 26, 570 + i * 33, 60, 12);
    // Swaying noose
    const sw = Math.sin(lf * 0.05) * 0.06;
    ctx.translate(900, 200);
    ctx.rotate(sw);
    ctx.strokeStyle = '#2a1a10';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 170);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 210, 26, 40, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(-9, 150, 18, 24);
    ctx.restore();
    // Crows circling
    ctx.strokeStyle = '#0a0506';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const a = lf * 0.02 + i * 1.3;
      const cx = 900 + Math.cos(a) * (180 + i * 30);
      const cy = 120 + Math.sin(a) * 40;
      const flap = Math.sin(lf * 0.4 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - flap);
      ctx.quadraticCurveTo(cx - 6, cy - 4, cx, cy);
      ctx.quadraticCurveTo(cx + 6, cy - 4, cx + 14, cy - flap);
      ctx.stroke();
    }
    // Ground
    ctx.fillStyle = '#0c0607';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    crowd(ctx, 0, 420, 820, 6, 921, 'rgba(4,2,3,0.95)', lf);
    crowd(ctx, 1400, 1920, 820, 7, 922, 'rgba(4,2,3,0.95)', lf);
    return true;
  }

  if (env === 'prisonCellStone') {
    // Irregular stone blocks
    ctx.fillStyle = '#1a1c22';
    ctx.fillRect(0, 0, w, FLOOR_Y);
    const rng = mulberry32(1201);
    for (let y = 0, row = 0; y < FLOOR_Y; y += 70, row++) {
      let x = (row % 2) * -60;
      while (x < w) {
        const bw = 90 + rng() * 80;
        const c = shade('#2c2f38', (rng() - 0.5) * 0.4);
        cel(ctx, (cc) => cc.roundRect(x + 3, y + 3, bw - 6, 64, 6), tone(c, rim, -0.35), { split: x + bw * 0.75, lineWidth: 2, rimWidth: 2 });
        x += bw;
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, w, FLOOR_Y);
    // Chalk blueprint drawings on the wall
    const reveal = scene.vfx.includes('chalkReveal' as never) ? clamp(lf / 110) : 1;
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 240, 235, 0.7)';
    ctx.fillStyle = 'rgba(235, 240, 235, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.font = 'italic 26px Georgia, serif';
    const items = 10;
    const shown = Math.floor(reveal * items + 0.001);
    const cr = mulberry32(1301);
    for (let i = 0; i < items; i++) {
      const x = 180 + cr() * 1500;
      const y = 110 + cr() * 430;
      const kind = i % 4;
      if (i >= shown) continue;
      ctx.beginPath();
      if (kind === 0) {
        ctx.arc(x, y, 50, 0, Math.PI * 2);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a) * 50, y + Math.sin(a) * 50);
        }
        ctx.stroke();
      } else if (kind === 1) {
        ctx.fillText('ΔV = IR', x, y);
      } else if (kind === 2) {
        ctx.moveTo(x - 60, y);
        for (let k = 0; k < 8; k++) ctx.lineTo(x - 60 + k * 16, y + (k % 2 ? -14 : 14));
        ctx.stroke();
      } else {
        ctx.fillText('(+) — (−)', x, y);
      }
    }
    ctx.restore();
    // High barred window with moon shaft
    const wx = 1360;
    const wy = 90;
    ctx.fillStyle = shade(scene.theme.bgBottom, 0.8);
    ctx.fillRect(wx, wy, 200, 150);
    ctx.fillStyle = 'rgba(230,240,255,0.9)';
    ctx.beginPath();
    ctx.arc(wx + 130, wy + 50, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0a0b0f';
    ctx.lineWidth = 10;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(wx + i * 40, wy);
      ctx.lineTo(wx + i * 40, wy + 150);
      ctx.stroke();
    }
    ctx.strokeRect(wx, wy, 200, 150);
    const shaft = ctx.createLinearGradient(wx, wy, wx - 500, FLOOR_Y);
    shaft.addColorStop(0, 'rgba(200,220,255,0.32)');
    shaft.addColorStop(1, 'rgba(200,220,255,0.03)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 200, wy);
    ctx.lineTo(wx - 140, FLOOR_Y + 80);
    ctx.lineTo(wx - 620, FLOOR_Y + 80);
    ctx.closePath();
    ctx.fill();
    // Wall chains
    ctx.strokeStyle = '#4a515c';
    ctx.lineWidth = 4;
    for (const cx of [260, 420]) {
      for (let k = 0; k < 9; k++) {
        ctx.beginPath();
        ctx.ellipse(cx + Math.sin(k * 0.4) * 6, 240 + k * 22, 6, 11, k % 2 ? 0 : Math.PI / 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Iron cot
    cel(ctx, (c) => c.rect(120, 640, 420, 26), tone('#4a3a2a', rim), { split: 460 });
    ctx.fillStyle = '#2a2d34';
    ctx.fillRect(130, 666, 12, 104);
    ctx.fillRect(518, 666, 12, 104);
    // Stone floor with straw
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, h);
    fg.addColorStop(0, '#22242a');
    fg.addColorStop(1, '#0a0b0e');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    ctx.strokeStyle = 'rgba(200,170,90,0.45)';
    ctx.lineWidth = 2;
    const sr = mulberry32(1401);
    for (let i = 0; i < 60; i++) {
      const sx = sr() * w;
      const sy = FLOOR_Y + 10 + sr() * 120;
      const a = sr() * Math.PI;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * 26, sy + Math.sin(a) * 6);
      ctx.stroke();
    }
    return true;
  }

  if (env === 'cultistChapel') {
    ctx.fillStyle = '#0c0912';
    ctx.fillRect(0, 0, w, FLOOR_Y);
    // Stained glass arches
    for (const x of [220, 560, 1360, 1700]) {
      ctx.save();
      ctx.beginPath();
      gothicArch(ctx, x, 200, 180, 600);
      const sg = ctx.createLinearGradient(x, 120, x, 600);
      sg.addColorStop(0, 'rgba(168,85,247,0.55)');
      sg.addColorStop(1, 'rgba(59,7,100,0.35)');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = 'rgba(10,6,16,0.9)';
      ctx.lineWidth = 6;
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.moveTo(x - 100, 180 + k * 80);
        ctx.lineTo(x + 100, 240 + k * 80);
        ctx.moveTo(x - 100 + k * 40, 100);
        ctx.lineTo(x - 100 + k * 40, 600);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#05030a';
      ctx.lineWidth = 14;
      ctx.beginPath();
      gothicArch(ctx, x, 200, 180, 600);
      ctx.stroke();
    }
    // Pillars
    for (const x of [390, 1530]) cel(ctx, (c) => c.rect(x - 40, 0, 80, FLOOR_Y), tone('#1d1828', rim, -0.5), { split: x + 12 });
    // Giant Black Eye emblem
    blackEye(ctx, 960, 290, 120, lf);
    // Altar
    cel(ctx, (c) => c.rect(760, 560, 400, 210), tone('#241c30', rim), { split: 1060 });
    ctx.fillStyle = '#5b1d6e';
    ctx.fillRect(780, 560, 360, 26);
    // Candle rows
    const rng = mulberry32(1501);
    for (let i = 0; i < 14; i++) {
      const cx = 790 + i * 26;
      const ch = 20 + rng() * 26;
      ctx.fillStyle = '#e8e0c8';
      ctx.fillRect(cx, 560 - ch, 8, ch);
      const f = 1 + Math.sin(lf * 0.5 + i) * 0.2;
      ctx.fillStyle = 'rgba(255,210,120,0.9)';
      ctx.beginPath();
      ctx.ellipse(cx + 4, 552 - ch, 3, 7 * f, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stone tiled floor
    ctx.fillStyle = '#100c16';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    ctx.strokeStyle = 'rgba(168,85,247,0.15)';
    ctx.lineWidth = 2;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(960 + i * 90, FLOOR_Y);
      ctx.lineTo(960 + i * 260, h);
      ctx.stroke();
    }
    for (let y = FLOOR_Y + 30; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    return true;
  }

  if (env === 'stormManor') {
    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, scene.theme.bgTop);
    sky.addColorStop(1, scene.theme.bgBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    // Storm clouds
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = `rgba(${12 + layer * 10}, ${14 + layer * 10}, ${24 + layer * 12}, 0.85)`;
      for (let i = 0; i < 8; i++) {
        const cx = ((i * 300 + lf * (0.3 + layer * 0.2)) % (w + 400)) - 200;
        ctx.beginPath();
        ctx.ellipse(cx, 60 + layer * 60, 260, 70, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Hill
    ctx.fillStyle = '#0a0d14';
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.quadraticCurveTo(600, 480, 1100, 520);
    ctx.quadraticCurveTo(1600, 540, w, 600);
    ctx.lineTo(w, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
    // Gothic manor silhouette with spires
    ctx.save();
    ctx.translate(1120, 520);
    ctx.fillStyle = '#05070c';
    ctx.strokeStyle = rim + '66';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-320, 0);
    ctx.lineTo(-320, -170);
    ctx.lineTo(-260, -230);
    ctx.lineTo(-200, -170);
    ctx.lineTo(-200, -210);
    ctx.lineTo(-120, -300);
    ctx.lineTo(-40, -210);
    ctx.lineTo(-40, -380);
    ctx.lineTo(0, -470);
    ctx.lineTo(40, -380);
    ctx.lineTo(40, -210);
    ctx.lineTo(140, -290);
    ctx.lineTo(220, -200);
    ctx.lineTo(300, -250);
    ctx.lineTo(360, -170);
    ctx.lineTo(360, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const rng = mulberry32(1601);
    for (let i = 0; i < 18; i++) {
      const wx = -290 + rng() * 620;
      const wy = -40 - rng() * 150;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 190, 90, 0.8)' : 'rgba(255, 90, 60, 0.6)';
      ctx.fillRect(wx, wy, 12, 20);
    }
    ctx.restore();
    // Dead trees
    ctx.strokeStyle = '#04050a';
    ctx.lineCap = 'round';
    for (const [tx, s] of [[140, 1.2], [1780, 1]] as const) {
      ctx.lineWidth = 16 * s;
      ctx.beginPath();
      ctx.moveTo(tx, FLOOR_Y);
      ctx.lineTo(tx + 10, FLOOR_Y - 300 * s);
      ctx.stroke();
      ctx.lineWidth = 7 * s;
      for (let b = 0; b < 5; b++) {
        const by = FLOOR_Y - 120 * s - b * 40 * s;
        const dir = b % 2 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(tx + 6, by);
        ctx.quadraticCurveTo(tx + dir * 60 * s, by - 30 * s, tx + dir * 110 * s, by - 80 * s);
        ctx.stroke();
      }
    }
    // Wrought iron gate
    ctx.strokeStyle = '#0c0f16';
    ctx.lineWidth = 6;
    for (let x = 300; x < 1640; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.lineTo(x, 610);
      ctx.lineTo(x - 6, 620);
      ctx.moveTo(x, 610);
      ctx.lineTo(x + 6, 620);
      ctx.stroke();
    }
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(300, 640);
    ctx.lineTo(1640, 640);
    ctx.moveTo(300, 720);
    ctx.lineTo(1640, 720);
    ctx.stroke();
    // Ground
    const gg = ctx.createLinearGradient(0, FLOOR_Y, 0, h);
    gg.addColorStop(0, '#141a22');
    gg.addColorStop(1, '#06080c');
    ctx.fillStyle = gg;
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    // Puddle reflections
    ctx.fillStyle = rim + '22';
    for (const [px, pw] of [[420, 180], [1240, 260]]) {
      ctx.beginPath();
      ctx.ellipse(px, FLOOR_Y + 90, pw, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cipher machine (foreground left)
    ctx.save();
    ctx.translate(250, FLOOR_Y + 40);
    cel(ctx, (c) => c.roundRect(-80, -120, 160, 120, 8), tone('#3a3226', rim), { split: 30 });
    cel(ctx, (c) => c.rect(-70, -150, 140, 34), tone('#2a241c', rim), { split: 30, lineWidth: 2 });
    ctx.fillStyle = '#d6cfc0';
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(-50 + k * 20, -96 + r * 22, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#1a1612';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(50, -150);
    ctx.lineTo(70, -250);
    ctx.stroke();
    const blink = Math.floor(lf / 10) % 2;
    ctx.fillStyle = blink ? '#fde047' : '#854d0e';
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = blink ? 18 : 0;
    ctx.beginPath();
    ctx.arc(70, -254, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (env === 'blueprintVoid') {
    ctx.fillStyle = '#04101f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.25)';
    for (let x = 0; x < w; x += 200) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    const reveal = clamp(lf / 24);
    perpetualWheel(ctx, 960, 480, 300, lf, accent, easeOutCubic(reveal));
    // Corner title block
    ctx.strokeStyle = accent + 'aa';
    ctx.lineWidth = 2;
    ctx.strokeRect(1500, 860, 380, 160);
    ctx.font = '600 20px Georgia, serif';
    ctx.fillStyle = accent;
    ctx.fillText('LORENZ LABORATORY', 1520, 896);
    ctx.fillText('DWG No. 1888-Ω', 1520, 930);
    ctx.fillText('SHEET 1 / 1', 1520, 964);
    const vg = ctx.createRadialGradient(960, 540, 300, 960, 540, 1100);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.75)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
    return true;
  }

  return false;
}

function actorAt(scene: SceneSpec, idx: number, lf: number): [number, number, number] | null {
  const a = scene.actors[idx];
  if (!a) return null;
  const p = clamp(lf / Math.max(1, scene.endFrame - scene.startFrame));
  const x = a.endX !== undefined ? a.x + (a.endX - a.x) * p : a.x;
  const y = a.endY !== undefined ? a.y + (a.endY - a.y) * p : a.y;
  return [x, y, a.scale ?? 1];
}

export function drawHermitVfx(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  w: number,
  h: number,
  frame: number,
  lf: number,
  fx: string
): boolean {
  if (fx === 'chalkReveal') return true;

  if (fx === 'teslaArcs') {
    const rng = mulberry32(2001 + Math.floor(frame / 2));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const n = 6;
    for (let i = 0; i < n; i++) {
      const ang = Math.PI * (0.9 + rng() * 1.2);
      const r = 160 + rng() * 260;
      const tx = COIL_TOP.x + Math.cos(ang) * r;
      const ty = COIL_TOP.y + Math.sin(ang) * r * 0.8 + 80;
      for (const [lw, col] of [[10, 'rgba(56,189,248,0.25)'], [4, 'rgba(186,230,253,0.85)'], [1.5, '#ffffff']] as const) {
        const r2 = mulberry32(3001 + i + Math.floor(frame / 2) * 13);
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        boltPath(ctx, COIL_TOP.x, COIL_TOP.y + 10, tx, ty, 9, 60, r2);
        ctx.stroke();
      }
    }
    const g = ctx.createRadialGradient(COIL_TOP.x, COIL_TOP.y, 10, COIL_TOP.x, COIL_TOP.y, 320);
    g.addColorStop(0, 'rgba(186,230,253,0.5)');
    g.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = g;
    ctx.fillRect(COIL_TOP.x - 320, COIL_TOP.y - 320, 640, 640);
    ctx.restore();
    return true;
  }

  if (fx === 'chargeSymbols') {
    const A = actorAt(scene, 0, lf);
    const B = actorAt(scene, 1, lf);
    if (!A || !B) return true;
    const ax = A[0];
    const ay = A[1] - 110 * A[2];
    const bx = B[0];
    const by = B[1] - 110 * B[2];
    const grow = clamp(lf / 20);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ex = ax + (bx - ax) * grow;
    const ey = ay + (by - ay) * grow;
    for (const [lw, col] of [[12, 'rgba(168,85,247,0.25)'], [4, 'rgba(216,180,254,0.9)'], [1.5, '#ffffff']] as const) {
      const r = mulberry32(4001 + Math.floor(frame / 2));
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      boltPath(ctx, ax, ay, ex, ey, 12, 50, r);
      ctx.stroke();
    }
    ctx.restore();
    const sym = (x: number, y: number, plus: boolean) => {
      for (let i = 0; i < 3; i++) {
        const a = lf * 0.08 + (i / 3) * Math.PI * 2;
        const sx = x + Math.cos(a) * 70;
        const sy = y + Math.sin(a) * 28;
        ctx.save();
        ctx.translate(sx, sy);
        const col = plus ? '#f87171' : '#60a5fa';
        ctx.fillStyle = col + '33';
        ctx.strokeStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 16;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
        if (plus) {
          ctx.moveTo(0, -9);
          ctx.lineTo(0, 9);
        }
        ctx.stroke();
        ctx.restore();
      }
    };
    sym(ax, ay, true);
    if (grow >= 1) sym(bx, by, false);
    return true;
  }

  if (fx === 'flyingNewspapers') {
    const rng = mulberry32(5001);
    for (let i = 0; i < 14; i++) {
      const sp = 3 + rng() * 5;
      const x = ((rng() * w + lf * sp * 2) % (w + 200)) - 100;
      const y = 120 + rng() * 600 + Math.sin(lf * 0.08 + i) * 40;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(lf * 0.1 + i) * 0.8);
      ctx.scale(1, Math.abs(Math.cos(lf * 0.12 + i)) * 0.8 + 0.2);
      cel(ctx, (c) => c.rect(-40, -28, 80, 56), tone('#e8dcc0', scene.theme.rimLight, -0.3), { split: 10, lineWidth: 2 });
      ctx.fillStyle = '#2a2016';
      ctx.fillRect(-32, -20, 64, 8);
      for (let l = 0; l < 4; l++) ctx.fillRect(-32, -6 + l * 7, l % 2 ? 40 : 60, 3);
      ctx.restore();
    }
    return true;
  }

  if (fx === 'lightningStrike') {
    const period = 50;
    const t = lf % period;
    if (t < 7) {
      const idx = Math.floor(lf / period);
      const rng = mulberry32(6001 + idx);
      const x0 = 500 + rng() * 900;
      const x1 = x0 + (rng() - 0.5) * 400;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [lw, col] of [[18, 'rgba(147,197,253,0.25)'], [6, 'rgba(219,234,254,0.9)'], [2, '#ffffff']] as const) {
        const r = mulberry32(6101 + idx);
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        boltPath(ctx, x0, 0, x1, 560, 14, 120, r);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = `rgba(220, 235, 255, ${(1 - t / 7) * 0.45})`;
      ctx.fillRect(0, 0, w, h);
    }
    return true;
  }

  if (fx === 'explosionBurst') {
    const rng = mulberry32(7001);
    const t = lf;
    ctx.save();
    // Shockwave ring
    const R = easeOutCubic(clamp(t / 16)) * 1000;
    ctx.strokeStyle = `rgba(255, 240, 200, ${1 - clamp(t / 16)})`;
    ctx.lineWidth = 24 * (1 - clamp(t / 16)) + 2;
    ctx.beginPath();
    ctx.arc(960, 560, R, 0, Math.PI * 2);
    ctx.stroke();
    // Debris under gravity
    for (let i = 0; i < 70; i++) {
      const a = rng() * Math.PI * 2;
      const sp = 14 + rng() * 30;
      const x = 960 + Math.cos(a) * sp * t;
      const y = 560 + Math.sin(a) * sp * t + 0.9 * t * t;
      const s = 4 + rng() * 14;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * 6 + t * 0.2);
      ctx.fillStyle = i % 3 === 0 ? '#ffb347' : i % 3 === 1 ? '#3a2618' : '#9ad1e8';
      ctx.fillRect(-s / 2, -s / 3, s, s * 0.66);
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  if (fx === 'dustMotes') {
    const rng = mulberry32(8001);
    for (let i = 0; i < 50; i++) {
      const x = (rng() * w + Math.sin(lf * 0.01 + i) * 40) % w;
      const y = (rng() * h - lf * (0.2 + rng() * 0.5) + h) % h;
      ctx.fillStyle = `rgba(255, 236, 190, ${0.15 + rng() * 0.45})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + rng() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }

  if (fx === 'smokeWisps') {
    for (let i = 0; i < 10; i++) {
      const x = 100 + i * 190 + Math.sin(lf * 0.02 + i) * 50;
      const y = h - ((lf * (1 + (i % 3) * 0.5) + i * 120) % (h + 200));
      const g = ctx.createRadialGradient(x, y, 10, x, y, 160);
      g.addColorStop(0, 'rgba(120,120,130,0.22)');
      g.addColorStop(1, 'rgba(120,120,130,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 160, 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }

  return false;
}
