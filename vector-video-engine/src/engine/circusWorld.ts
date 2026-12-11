import type { SceneSpec } from '../types/storyboard';
import {
  INK_ESPRESSO,
  cel,
  drawBrickWallVaried,
  drawCandleLightPool,
  softPaintedCell,
  tone,
} from './cel';
import { mulberry32 } from './math';

// Environments & VFX for 《月亮河公园的最后一夜：喧嚣马戏团》
const FLOOR_Y = 770;

const CIRCUS_ENVS = new Set([
  'moonRiverPark',
  'circusTentWarm',
  'circusBackstage',
  'circusStageDance',
  'circusFire',
  'circusAshes',
  'moonRiverBridge',
  'hullabalooStage',
]);

function drawStringLights(ctx: CanvasRenderingContext2D, w: number, yBase: number, lf: number, dead = false) {
  ctx.save();
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 3;
  for (let seg = 0; seg < 3; seg++) {
    const x0 = seg * (w / 3);
    const x1 = (seg + 1) * (w / 3);
    ctx.beginPath();
    ctx.moveTo(x0, yBase);
    ctx.quadraticCurveTo((x0 + x1) / 2, yBase + 95, x1, yBase);
    ctx.stroke();
    if (!dead) {
      const colors = ['#fde047', '#f43f5e', '#38bdf8', '#fb923c'];
      for (let i = 1; i < 8; i++) {
        const t = i / 8;
        const bx = x0 + (x1 - x0) * t;
        const by = yBase + 4 * 95 * t * (1 - t);
        const col = colors[(seg * 7 + i) % colors.length];
        const pulse = 0.7 + Math.sin(lf * 0.14 + i + seg) * 0.3;
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 14 * pulse;
        ctx.beginPath();
        ctx.arc(bx, by + 6, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawCarousel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lf: number, rim: string, broken = false) {
  ctx.save();
  ctx.translate(x, y);
  if (broken) ctx.rotate(-0.1);
  // Roof dome
  cel(
    ctx,
    (c) => {
      c.moveTo(-r, 0);
      c.quadraticCurveTo(0, -r * 0.75, r, 0);
      c.closePath();
    },
    tone(broken ? '#291f24' : '#991b1b', rim),
    { split: r * 0.3 }
  );
  // Stripes on roof
  if (!broken) {
    ctx.fillStyle = '#fef3c7';
    for (let i = -2; i <= 2; i += 2) {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.38);
      ctx.lineTo(i * (r * 0.36) - 18, 0);
      ctx.lineTo(i * (r * 0.36) + 18, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Poles & bobbing horse silhouettes
  ctx.strokeStyle = broken ? '#3f3f46' : '#fbbf24';
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    const px = i * (r * 0.36);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 150);
    ctx.stroke();
    const hy = 76 + (broken ? i * 12 : Math.sin(lf * 0.12 + i) * 16);
    ctx.fillStyle = broken ? '#18181b' : '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(px, hy, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Base deck
  cel(ctx, (c) => c.rect(-r, 145, r * 2, 26), tone(broken ? '#1f1d24' : '#78350f', rim), { split: 30 });
  ctx.restore();
}

export function drawCircusEnvironment(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  w: number,
  h: number,
  lf: number
): boolean {
  const env = scene.environment as string;
  if (!CIRCUS_ENVS.has(env)) return false;
  const rim = scene.theme.rimLight;
  const accent = scene.theme.accentGlow;

  if (env === 'moonRiverPark') {
    // Full moon over Moon River Park
    ctx.save();
    const mg = ctx.createRadialGradient(w * 0.76, 210, 20, w * 0.76, 210, 320);
    mg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    mg.addColorStop(0.35, 'rgba(250, 204, 21, 0.25)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(w * 0.76, 210, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Roller coaster track silhouette across background
    ctx.save();
    ctx.strokeStyle = '#141829';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.bezierCurveTo(320, 220, 620, 580, 960, 300);
    ctx.bezierCurveTo(1260, 120, 1580, 540, w, 400);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let x = 60; x < w; x += 70) {
      ctx.beginPath();
      ctx.moveTo(x, 340 + Math.sin(x * 0.008) * 110);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }
    ctx.restore();

    // Big top tent silhouette left & glowing carousel right
    cel(
      ctx,
      (c) => {
        c.moveTo(140, FLOOR_Y);
        c.lineTo(220, 480);
        c.lineTo(420, 310);
        c.lineTo(620, 480);
        c.lineTo(700, FLOOR_Y);
        c.closePath();
      },
      tone('#7f1d1d', rim),
      { split: 460 }
    );
    drawCarousel(ctx, 1360, 595, 195, lf, rim, false);
    drawStringLights(ctx, w, 75, lf, false);

    // Moonlit river & park walkway
    const river = ctx.createLinearGradient(0, FLOOR_Y, 0, h);
    river.addColorStop(0, '#132038');
    river.addColorStop(1, '#070b14');
    ctx.fillStyle = river;
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const ry = FLOOR_Y + 35 + i * 32;
      const rw = 140 - i * 10 + Math.sin(lf * 0.1 + i) * 20;
      ctx.beginPath();
      ctx.moveTo(w * 0.76 - rw, ry);
      ctx.lineTo(w * 0.76 + rw, ry);
      ctx.stroke();
    }
    return true;
  }

  if (env === 'circusTentWarm') {
    // Striped red & cream circus tent interior
    const stripes = 14;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#5c141c' : '#2a1d19';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, -180);
      ctx.lineTo(i * sw, FLOOR_Y);
      ctx.lineTo((i + 1) * sw, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
    }
    // Warm spotlight beams from center top
    for (const tx of [w * 0.25, w * 0.5, w * 0.75]) {
      const sp = ctx.createLinearGradient(w * 0.5, 0, tx, FLOOR_Y);
      sp.addColorStop(0, 'rgba(254, 240, 138, 0.32)');
      sp.addColorStop(1, 'rgba(254, 240, 138, 0.03)');
      ctx.fillStyle = sp;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 40, 0);
      ctx.lineTo(w * 0.5 + 40, 0);
      ctx.lineTo(tx + 240, FLOOR_Y + 60);
      ctx.lineTo(tx - 240, FLOOR_Y + 60);
      ctx.closePath();
      ctx.fill();
    }
    drawStringLights(ctx, w, 90, lf, false);
    // Audience silhouettes around ring
    ctx.fillStyle = 'rgba(10, 6, 8, 0.82)';
    const rng = mulberry32(2201);
    for (let x = 30; x < w; x += 68) {
      const r = 18 + rng() * 6;
      ctx.beginPath();
      ctx.arc(x, FLOOR_Y - 58, r, 0, Math.PI * 2);
      ctx.ellipse(x, FLOOR_Y - 12, r * 1.6, 36, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    // Circus ring floor
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, h);
    fg.addColorStop(0, '#4a2c1a');
    fg.addColorStop(1, '#1a0e08');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, FLOOR_Y + 95, 720, 75, 0, 0, Math.PI * 2);
    ctx.stroke();
    return true;
  }

  if (env === 'circusBackstage') {
    // Painted-Lore varied brick wall + flickering candle vanity mirror + iron animal cage
    drawBrickWallVaried(ctx, 0, 0, w, FLOOR_Y, {
      brickW: 88,
      brickH: 38,
      palette: ['#181924', '#1d1f2d', '#14151f', '#222434', '#12131c'],
      mortarColor: INK_ESPRESSO,
      mortarWidth: 2,
      seed: 4412,
    });
    // Cracked makeup mirror on left with warm candle pools
    softPaintedCell(ctx, (c) => c.rect(140, 210, 290, 340), {
      baseTop: '#523b2b',
      baseBottom: '#261a12',
      gradBounds: [285, 210, 285, 550],
      split: 340,
      rim,
      outline: INK_ESPRESSO,
      lineWidth: 3.6,
    });
    ctx.fillStyle = '#252c3d';
    ctx.fillRect(158, 228, 254, 304);
    ctx.strokeStyle = 'rgba(238, 235, 228, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(240, 228);
    ctx.lineTo(295, 365);
    ctx.lineTo(390, 420);
    ctx.moveTo(295, 365);
    ctx.lineTo(210, 490);
    ctx.stroke();
    // Flickering warm vanity bulb pools
    for (let i = 0; i < 5; i++) {
      if (i !== 2) {
        drawCandleLightPool(ctx, 178 + i * 54, 218, 52, {
          coreColor: '#fff3c4',
          midColor: '#fbbf24',
          washColor: '#d97706',
          intensity: 0.48,
          frame: lf,
          seed: 310 + i,
        });
      }
      ctx.fillStyle = i === 2 ? '#52525b' : '#fef3c7';
      ctx.beginPath();
      ctx.arc(178 + i * 54, 218, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Iron animal cage on right
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 8;
    ctx.strokeRect(1380, 260, 420, FLOOR_Y - 260);
    for (let x = 1430; x < 1780; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 260);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }
    // Wood floor
    ctx.fillStyle = '#18141a';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    return true;
  }

  if (env === 'circusStageDance') {
    // Velvet crimson curtain folds
    for (let x = 0; x < w; x += 96) {
      const g = ctx.createLinearGradient(x, 0, x + 96, 0);
      g.addColorStop(0, '#290710');
      g.addColorStop(0.5, '#591022');
      g.addColorStop(1, '#1c040a');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 96, FLOOR_Y);
    }
    // Central dramatic spotlight cone
    const cone = ctx.createLinearGradient(w * 0.5, 0, w * 0.5, FLOOR_Y);
    cone.addColorStop(0, 'rgba(255, 228, 150, 0.42)');
    cone.addColorStop(1, 'rgba(255, 228, 150, 0.04)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 90, 0);
    ctx.lineTo(w * 0.5 + 90, 0);
    ctx.lineTo(w * 0.5 + 420, FLOOR_Y + 80);
    ctx.lineTo(w * 0.5 - 420, FLOOR_Y + 80);
    ctx.closePath();
    ctx.fill();
    // Polished stage floor
    ctx.fillStyle = '#1c1014';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    ctx.fillStyle = 'rgba(255, 228, 150, 0.14)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, FLOOR_Y + 75, 420, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    return true;
  }

  if (env === 'circusFire') {
    // Roaring inferno engulfing the striped tent
    const fg = ctx.createRadialGradient(w * 0.5, FLOOR_Y, 40, w * 0.5, FLOOR_Y - 120, 920);
    fg.addColorStop(0, 'rgba(255, 190, 60, 0.92)');
    fg.addColorStop(0.45, 'rgba(220, 48, 16, 0.62)');
    fg.addColorStop(1, 'rgba(20, 4, 4, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w, h);
    // Burning collapsing tent ribs
    ctx.strokeStyle = '#1a0604';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(180, FLOOR_Y);
    ctx.lineTo(960, 140);
    ctx.lineTo(1740, FLOOR_Y);
    ctx.moveTo(520, FLOOR_Y);
    ctx.lineTo(960, 140);
    ctx.lineTo(1400, FLOOR_Y);
    ctx.stroke();
    // Tall licking flames
    for (let i = 0; i < 16; i++) {
      const fx = (w / 16) * i + 60 + Math.sin(lf * 0.22 + i) * 16;
      const fh = 210 + Math.sin(lf * 0.3 + i * 1.6) * 80;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 110, 20, 0.72)' : 'rgba(255, 210, 70, 0.55)';
      ctx.beginPath();
      ctx.moveTo(fx - 60, FLOOR_Y + 30);
      ctx.quadraticCurveTo(fx, FLOOR_Y - fh, fx + 60, FLOOR_Y + 30);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#140604';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    return true;
  }

  if (env === 'circusAshes') {
    // Cold pale moon & ruined carousel + charred tent poles
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.beginPath();
    ctx.arc(w * 0.24, 190, 62, 0, Math.PI * 2);
    ctx.fill();
    // Broken tent poles
    ctx.strokeStyle = '#11131a';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(220, FLOOR_Y);
    ctx.lineTo(440, 310);
    ctx.moveTo(1660, FLOOR_Y);
    ctx.lineTo(1440, 290);
    ctx.stroke();
    drawCarousel(ctx, 1280, 600, 190, 0, rim, true);
    drawStringLights(ctx, w, 120, 0, true);
    ctx.fillStyle = '#121318';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    return true;
  }

  if (env === 'moonRiverBridge') {
    // Misty Moon River wooden arch bridge
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.beginPath();
    ctx.arc(w * 0.5, 220, 76, 0, Math.PI * 2);
    ctx.fill();
    // Fog bank
    const fog = ctx.createLinearGradient(0, 380, 0, FLOOR_Y);
    fog.addColorStop(0, 'rgba(148, 163, 184, 0)');
    fog.addColorStop(1, 'rgba(148, 163, 184, 0.25)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 380, w, FLOOR_Y - 380);
    // Bridge railing
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 610);
    ctx.quadraticCurveTo(w * 0.5, 530, w, 610);
    ctx.stroke();
    for (let x = 80; x < w; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 560);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }
    ctx.fillStyle = '#0c1220';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    return true;
  }

  if (env === 'hullabalooStage') {
    // Surreal tri-color neon finale stage with giant smiling mask silhouette
    const beams = [
      { x: w * 0.25, col: 'rgba(244, 63, 94, 0.24)' },
      { x: w * 0.5, col: 'rgba(56, 189, 248, 0.24)' },
      { x: w * 0.75, col: 'rgba(250, 204, 21, 0.22)' },
    ];
    for (const b of beams) {
      const g = ctx.createLinearGradient(b.x, 0, b.x, FLOOR_Y);
      g.addColorStop(0, b.col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(b.x - 60, 0);
      ctx.lineTo(b.x + 60, 0);
      ctx.lineTo(b.x + 280, FLOOR_Y);
      ctx.lineTo(b.x - 280, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
    }
    // Giant eerie cracked mask emblem in backdrop
    ctx.save();
    ctx.translate(w * 0.5, 360);
    ctx.strokeStyle = accent + '44';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 175, 205, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 20, 100, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.restore();
    // Checkered harlequin stage floor
    ctx.fillStyle = '#0d0c16';
    ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);
    ctx.strokeStyle = accent + '44';
    ctx.lineWidth = 2;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 85, FLOOR_Y);
      ctx.lineTo(w * 0.5 + i * 240, h);
      ctx.stroke();
    }
    return true;
  }

  return false;
}

export function drawCircusVfx(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  w: number,
  h: number,
  _frame: number,
  lf: number,
  fx: string
): boolean {
  if (fx === 'circusConfetti') {
    const rng = mulberry32(9101);
    const cols = ['#ef4444', '#38bdf8', '#facc15', '#f472b6', '#ffffff'];
    for (let i = 0; i < 42; i++) {
      const x = (rng() * w + Math.sin(lf * 0.06 + i) * 35) % w;
      const y = (rng() * h + lf * (2.2 + rng() * 2.5)) % h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lf * 0.08 + i);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-7, -4, 14, 8);
      ctx.restore();
    }
    return true;
  }

  if (fx === 'musicBoxNotes') {
    const rng = mulberry32(9201);
    ctx.save();
    ctx.font = '700 34px Georgia, serif';
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 12;
    for (let i = 0; i < 16; i++) {
      const x = w * 0.2 + rng() * w * 0.6 + Math.sin(lf * 0.05 + i) * 30;
      const y = h - ((lf * (1.8 + rng() * 1.6) + rng() * h) % h);
      ctx.globalAlpha = 0.35 + rng() * 0.55;
      ctx.fillText(i % 2 === 0 ? '♪' : '♫', x, y);
    }
    ctx.restore();
    return true;
  }

  if (fx === 'circusFlames') {
    const rng = mulberry32(9301);
    for (let i = 0; i < 48; i++) {
      const x = (rng() * w + Math.sin(lf * 0.07 + i) * 28) % w;
      const y = h - ((lf * (3.5 + rng() * 4.5) + rng() * h) % h);
      ctx.fillStyle = i % 2 === 0 ? '#ff6a1a' : '#fde047';
      ctx.globalAlpha = 0.45 + rng() * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, 2 + rng() * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return true;
  }

  if (fx === 'stageSpotlights') {
    ctx.save();
    const sway = Math.sin(lf * 0.04) * 180;
    const g = ctx.createLinearGradient(w * 0.5, 0, w * 0.5 + sway, h);
    g.addColorStop(0, scene.theme.accentGlow + '33');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 50, 0);
    ctx.lineTo(w * 0.5 + 50, 0);
    ctx.lineTo(w * 0.5 + sway + 340, h);
    ctx.lineTo(w * 0.5 + sway - 340, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (fx === 'ashDrift') {
    const rng = mulberry32(9401);
    for (let i = 0; i < 45; i++) {
      const x = (rng() * w - lf * (0.8 + rng() * 1.2) + w * 2) % w;
      const y = (rng() * h + lf * (1.2 + rng() * 1.6)) % h;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(255, 120, 40, 0.7)' : 'rgba(203, 213, 225, 0.45)';
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 2, lf * 0.03 + i, 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }

  return false;
}
