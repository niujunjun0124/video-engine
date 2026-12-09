import type { SceneSpec } from '../types/storyboard';
import { boltPath, cel, shade, tone } from './cel';
import { clamp, easeOutCubic, mulberry32 } from './math';

// 12 bespoke environments & 7 custom VFX for 《克尔苏加德的一生》
// Grounded in verified Warcraft architectural references:
// Dalaran Violet Citadel, Dalaran Forbidden Lab, Northrend Glacier & Icecrown,
// Andorhal Plague Cauldrons, Quel'Thalas Sunwell, Dalaran Fel Summoning Circle,
// Floating Necropolis Naxxramas, Naxxramas Frostwyrm Lair, Phylactery Vault,
// Dragonblight Wyrmrest Wasteland, Shadowlands Maldraxxus, Sanctum of Domination.

const FLOOR_Y = 775;

const KT_ENVS = new Set([
  'dalaranCouncil',
  'dalaranDungeonLab',
  'northrendGlacier',
  'andorhalPlague',
  'sunwellCorrupted',
  'dalaranSummoning',
  'naxxramasSky',
  'naxxramasThrone',
  'phylacteryVault',
  'dragonblightSnow',
  'maldraxxusCitadel',
  'sanctumDomination',
]);

function perspectiveFloor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topCol: string,
  botCol: string,
  lineCol: string,
  rim: string
): void {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, h);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, w, h - FLOOR_Y);

  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2;
  for (let i = -11; i <= 11; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * 75, FLOOR_Y);
    ctx.lineTo(w * 0.5 + i * 240, h);
    ctx.stroke();
  }
  for (let y = FLOOR_Y + 28, k = 1; y < h; y += 22 + k * 9, k++) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = rim + '66';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(w, FLOOR_Y);
  ctx.stroke();
}

function drawNaxxramasSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  lf: number,
  rim: string
): void {
  const bob = Math.sin(lf * 0.05) * 9;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(scale, scale);

  // Toxic green underside glow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const ug = ctx.createRadialGradient(0, 75, 10, 0, 75, 290);
  ug.addColorStop(0, 'rgba(57, 255, 20, 0.55)');
  ug.addColorStop(0.55, 'rgba(16, 185, 129, 0.22)');
  ug.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ug;
  ctx.beginPath();
  ctx.ellipse(0, 75, 290, 95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Main jagged floating ziggurat mass
  cel(
    ctx,
    (c) => {
      c.moveTo(-290, 12);
      c.lineTo(-220, -42);
      c.lineTo(-140, -56);
      c.lineTo(-85, -135);
      c.lineTo(-28, -148);
      c.lineTo(0, -215); // central spire
      c.lineTo(28, -148);
      c.lineTo(85, -135);
      c.lineTo(140, -56);
      c.lineTo(220, -42);
      c.lineTo(290, 12);
      c.lineTo(195, 68);
      c.lineTo(95, 58);
      c.lineTo(0, 118); // lower keel
      c.lineTo(-95, 58);
      c.lineTo(-195, 68);
      c.closePath();
    },
    tone('#1d2430', rim, -0.45),
    { split: 24, lineWidth: 3 }
  );

  // Four wing bastions + jagged spires
  for (const sx of [-235, -125, 125, 235]) {
    cel(
      ctx,
      (c) => {
        c.moveTo(sx - 24, -22);
        c.lineTo(sx, -110 - (Math.abs(sx) < 160 ? 35 : 0));
        c.lineTo(sx + 24, -22);
        c.closePath();
      },
      tone('#263042', rim, -0.4),
      { split: sx + 6, lineWidth: 2.2 }
    );
  }

  // Glowing green plague vents & necropolis windows
  ctx.save();
  ctx.fillStyle = '#39ff14';
  ctx.shadowColor = '#39ff14';
  ctx.shadowBlur = 18;
  for (const [vx, vy, vw, vh] of [
    [-165, -4, 34, 10],
    [-75, -48, 26, 12],
    [0, -108, 18, 42],
    [75, -48, 26, 12],
    [165, -4, 34, 10],
    [-46, 26, 20, 10],
    [46, 26, 20, 10],
  ]) {
    ctx.fillRect(vx - vw / 2, vy - vh / 2, vw, vh);
  }
  ctx.restore();

  // Green necrotic energy tethers downward
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 0.55 + Math.sin(lf * 0.14) * 0.25;
  ctx.fillStyle = `rgba(57, 255, 20, ${0.14 * pulse})`;
  ctx.beginPath();
  ctx.moveTo(-40, 105);
  ctx.lineTo(40, 105);
  ctx.lineTo(140, 420);
  ctx.lineTo(-140, 420);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawPhylactery(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  lf: number,
  rim: string,
  shattered: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(lf * 0.09) * 10);
  ctx.scale(scale, scale);

  const pulse = 0.8 + Math.sin(lf * 0.18) * 0.2;
  const crack = shattered ? easeOutCubic(clamp(lf / 48)) : 0;

  // Aura glow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 14, 0, 0, 210 * pulse * (1 - crack * 0.4));
  g.addColorStop(0, shattered ? 'rgba(224, 247, 255, 0.85)' : 'rgba(79, 216, 255, 0.72)');
  g.addColorStop(0.5, 'rgba(168, 85, 247, 0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 210 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rotating outer rune ring
  ctx.save();
  ctx.rotate(lf * 0.02);
  ctx.strokeStyle = '#4fd8ff';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 138, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Ornate phylactery urn / reliquary (splits apart if shattered)
  const sep = crack * 62;
  const goldT = tone('#d4af37', rim, -0.35);
  const ironT = tone('#2c3347', rim, -0.42);

  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * sep, -crack * 18);
    ctx.rotate(dir * crack * 0.35);
    cel(
      ctx,
      (c) => {
        c.moveTo(0, -108);
        c.lineTo(dir * 52, -74);
        c.lineTo(dir * 72, 0);
        c.lineTo(dir * 48, 82);
        c.lineTo(0, 112);
        c.closePath();
      },
      ironT,
      { split: dir * 16, lineWidth: 3 }
    );
    // Gold gothic ribs
    cel(
      ctx,
      (c) => {
        c.moveTo(0, -116);
        c.lineTo(dir * 32, -88);
        c.lineTo(dir * 54, -22);
        c.lineTo(dir * 38, 66);
        c.lineTo(0, 96);
        c.lineTo(dir * 18, 54);
        c.lineTo(dir * 32, -16);
        c.lineTo(dir * 16, -74);
        c.closePath();
      },
      goldT,
      { split: dir * 12, lineWidth: 2.2 }
    );
    ctx.restore();
  }

  // Soul crystal core inside
  ctx.save();
  ctx.shadowColor = '#4fd8ff';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#e0f7ff';
  ctx.globalAlpha = Math.max(0.15, 1 - crack * 0.75);
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.lineTo(28, 0);
  ctx.lineTo(0, 56);
  ctx.lineTo(-28, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Shatter shards flying outward
  if (shattered && crack > 0.1) {
    const rng = mulberry32(9907);
    ctx.fillStyle = '#bae6fd';
    for (let i = 0; i < 24; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = (40 + rng() * 240) * crack;
      const sx = Math.cos(ang) * dist;
      const sy = Math.sin(ang) * dist;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang + lf * 0.1);
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
  }

  ctx.restore();
}

export function drawKelThuzadEnvironment(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  width: number,
  height: number,
  localFrame: number
): boolean {
  if (!KT_ENVS.has(scene.environment)) {
    return false;
  }

  const rim = scene.theme.rimLight;
  const accent = scene.theme.accentGlow;
  const lf = localFrame;

  if (scene.environment === 'dalaranCouncil') {
    // Violet Citadel & Council of Six Hall
    // Tall gothic stained-glass arches
    for (let i = -2; i <= 2; i++) {
      const ax = width * 0.5 + i * 320;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ax - 95, FLOOR_Y);
      ctx.lineTo(ax - 95, 220);
      ctx.quadraticCurveTo(ax, 65, ax + 95, 220);
      ctx.lineTo(ax + 95, FLOOR_Y);
      ctx.closePath();
      const wg = ctx.createLinearGradient(ax, 100, ax, FLOOR_Y);
      wg.addColorStop(0, '#581c87');
      wg.addColorStop(0.5, '#3b1f63');
      wg.addColorStop(1, '#18102b');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    // Floating Kirin Tor Eye sigil centerpiece
    ctx.save();
    ctx.translate(width * 0.5, 250 + Math.sin(lf * 0.06) * 8);
    ctx.strokeStyle = '#f2c95b';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-120, 0);
    ctx.quadraticCurveTo(0, -90, 120, 0);
    ctx.quadraticCurveTo(0, 90, -120, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d8b4fe';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Volumetric violet-gold light shafts
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.translate(width * 0.5 + i * 360, 0);
      ctx.rotate(i * 0.12);
      const sg = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      sg.addColorStop(0, accent + '36');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(-75, 0, 150, FLOOR_Y);
      ctx.restore();
    }

    perspectiveFloor(ctx, width, height, '#261a3d', '#110a1f', 'rgba(242,201,91,0.22)', rim);
  } else if (scene.environment === 'dalaranDungeonLab') {
    // Hidden underground necromancy warehouse
    ctx.fillStyle = '#14121c';
    ctx.fillRect(0, 0, width, FLOOR_Y);
    const rng = mulberry32(7103);
    for (let y = 0, row = 0; y < FLOOR_Y; y += 44, row++) {
      for (let x = (row % 2) * -55; x < width; x += 110) {
        ctx.fillStyle = shade('#1b1826', (rng() - 0.5) * 0.35);
        ctx.fillRect(x + 2, y + 2, 106, 40);
      }
    }
    // Tall bookshelf & forbidden alchemy table on right
    cel(ctx, (c) => c.rect(1340, 220, 360, 555), tone('#291c18', rim), { split: 1520 });
    for (let sy = 280; sy <= 640; sy += 90) {
      ctx.fillStyle = '#1a110e';
      ctx.fillRect(1360, sy, 320, 14);
      // Glowing green potions & skulls on shelves
      for (let bx = 1380; bx < 1660; bx += 42) {
        ctx.fillStyle = bx % 84 === 0 ? '#39ff14' : '#6d28d9';
        ctx.fillRect(bx, sy - 34, 22, 34);
      }
    }
    // Flickering candles on left stone desk
    cel(ctx, (c) => c.rect(180, 560, 320, 215), tone('#261d1a', rim), { split: 340 });
    for (const cx of [240, 310, 420]) {
      ctx.fillStyle = '#f5ecd7';
      ctx.fillRect(cx - 6, 515, 12, 45);
      const flick = 0.8 + Math.sin(lf * 0.4 + cx) * 0.2;
      ctx.save();
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 24 * flick;
      ctx.beginPath();
      ctx.ellipse(cx, 505, 7 * flick, 13 * flick, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    perspectiveFloor(ctx, width, height, '#1c1926', '#0d0b14', 'rgba(0,0,0,0.55)', rim);

    // Glowing green necrotic summoning circle on the stone floor
    ctx.save();
    ctx.translate(width * 0.5, FLOOR_Y + 95);
    ctx.scale(1, 0.28);
    ctx.rotate(lf * 0.015);
    ctx.strokeStyle = '#39ff14';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 320, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.lineTo(Math.cos(a) * 300, Math.sin(a) * 300);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  } else if (scene.environment === 'northrendGlacier') {
    // Aurora borealis sky ribbons
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let a = 0; a < 3; a++) {
      const ag = ctx.createLinearGradient(0, 80 + a * 60, width, 240 + a * 60);
      ag.addColorStop(0, 'rgba(56, 189, 248, 0)');
      ag.addColorStop(0.45, a % 2 === 0 ? 'rgba(79, 216, 255, 0.26)' : 'rgba(52, 211, 153, 0.22)');
      ag.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, 140 + a * 55);
      for (let x = 0; x <= width; x += 160) {
        ctx.lineTo(x, 120 + a * 55 + Math.sin(x * 0.004 + lf * 0.04 + a) * 45);
      }
      ctx.lineTo(width, 280 + a * 55);
      ctx.lineTo(0, 280 + a * 55);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Distant Icecrown Citadel & Frozen Throne spire
    ctx.save();
    const spireX = width * 0.72;
    ctx.shadowColor = '#4fd8ff';
    ctx.shadowBlur = 35;
    ctx.fillStyle = '#0d223d';
    ctx.beginPath();
    ctx.moveTo(spireX - 180, FLOOR_Y);
    ctx.lineTo(spireX - 60, 250);
    ctx.lineTo(spireX, 110);
    ctx.lineTo(spireX + 60, 250);
    ctx.lineTo(spireX + 180, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Frozen Throne vertical blue beam
    const bg = ctx.createLinearGradient(spireX, 0, spireX, 420);
    bg.addColorStop(0, 'rgba(79, 216, 255, 0.55)');
    bg.addColorStop(1, 'rgba(79, 216, 255, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(spireX - 24, 0, 48, 420);
    ctx.restore();

    // Jagged foreground glacier peaks
    for (const [gx, gh, gw] of [
      [140, 420, 220],
      [440, 340, 190],
      [1680, 460, 240],
    ]) {
      cel(
        ctx,
        (c) => {
          c.moveTo(gx - gw, FLOOR_Y);
          c.lineTo(gx, FLOOR_Y - gh);
          c.lineTo(gx + gw, FLOOR_Y);
          c.closePath();
        },
        tone('#112947', rim, -0.45),
        { split: gx + 20, lineWidth: 2.5 }
      );
    }

    // Snowfield ground
    const sg = ctx.createLinearGradient(0, FLOOR_Y - 20, 0, height);
    sg.addColorStop(0, '#1e3a5f');
    sg.addColorStop(1, '#091426');
    ctx.fillStyle = sg;
    ctx.fillRect(0, FLOOR_Y - 15, width, height - FLOOR_Y + 15);
  } else if (scene.environment === 'andorhalPlague') {
    // Ruined Lordaeron granary roofs in background
    ctx.fillStyle = '#0f1714';
    for (const [bx, bw, bh] of [
      [120, 280, 340],
      [420, 240, 290],
      [1480, 320, 360],
    ]) {
      ctx.fillRect(bx, FLOOR_Y - bh, bw, bh);
      ctx.beginPath();
      ctx.moveTo(bx - 24, FLOOR_Y - bh);
      ctx.lineTo(bx + bw / 2, FLOOR_Y - bh - 120);
      ctx.lineTo(bx + bw + 24, FLOOR_Y - bh);
      ctx.closePath();
      ctx.fill();
    }

    // Iconic Giant Bubbling Iron Plague Cauldron at center-right
    const cx = 1360;
    const cy = 620;
    // Green toxic plume rising from cauldron
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pg = ctx.createRadialGradient(cx, cy - 90, 20, cx, cy - 110, 280);
    pg.addColorStop(0, 'rgba(57, 255, 20, 0.55)');
    pg.addColorStop(0.6, 'rgba(16, 185, 129, 0.2)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(cx, cy - 110, 280, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    cel(
      ctx,
      (c) => {
        c.moveTo(cx - 135, cy - 30);
        c.quadraticCurveTo(cx - 165, cy + 145, cx, cy + 155);
        c.quadraticCurveTo(cx + 165, cy + 145, cx + 135, cy - 30);
        c.closePath();
      },
      tone('#252a2b', rim, -0.45),
      { split: cx + 25, lineWidth: 3 }
    );
    // Glowing bubbling green ooze lip
    ctx.save();
    ctx.fillStyle = '#39ff14';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 28, 132, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let b = 0; b < 5; b++) {
      const bx = cx - 80 + b * 40;
      const by = cy - 40 - ((lf * 2.2 + b * 24) % 90);
      ctx.beginPath();
      ctx.arc(bx, by, 8 + (b % 3) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Tainted grain crates on left
    cel(ctx, (c) => c.rect(140, 620, 160, 155), tone('#4a3520', rim), { split: 220 });
    cel(ctx, (c) => c.rect(250, 665, 135, 110), tone('#3e2c1a', rim), { split: 318 });

    perspectiveFloor(ctx, width, height, '#1c261d', '#0a120c', 'rgba(57,255,20,0.16)', rim);
  } else if (scene.environment === 'sunwellCorrupted') {
    // High-elven sweeping parabolic arches & crimson-gold pillars
    for (const px of [240, 560, 1360, 1680]) {
      cel(
        ctx,
        (c) => {
          c.moveTo(px - 34, FLOOR_Y);
          c.lineTo(px - 24, 180);
          c.lineTo(px, 110);
          c.lineTo(px + 24, 180);
          c.lineTo(px + 34, FLOOR_Y);
          c.closePath();
        },
        tone('#4a2830', rim, -0.38),
        { split: px + 8, lineWidth: 2.5 }
      );
      ctx.strokeStyle = '#f2c95b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - 18, 220);
      ctx.quadraticCurveTo(px - 68, 320, px - 24, 460);
      ctx.moveTo(px + 18, 220);
      ctx.quadraticCurveTo(px + 68, 320, px + 24, 460);
      ctx.stroke();
    }

    perspectiveFloor(ctx, width, height, '#2e2230', '#120d17', 'rgba(242,201,91,0.2)', rim);

    // Central circular Sunwell Pool (corrupted cyan-gold energy vortex)
    const cx = width * 0.5;
    const cy = FLOOR_Y + 60;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const sg = ctx.createRadialGradient(cx, cy - 180, 30, cx, cy - 120, 420);
    sg.addColorStop(0, accent + 'bb');
    sg.addColorStop(0.5, '#ffd15c44');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(cx - 420, 0, 840, height);
    ctx.restore();

    cel(ctx, (c) => c.ellipse(cx, cy, 380, 74, 0, 0, Math.PI * 2), tone('#d4af37', rim), { split: cx + 40 });
    ctx.save();
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 330, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (scene.environment === 'dalaranSummoning') {
    // Crumbling Dalaran violet spires on the horizon
    for (const [sx, sh, tilt] of [
      [220, 460, -0.06],
      [480, 520, 0.08],
      [1460, 490, -0.1],
      [1720, 440, 0.05],
    ]) {
      ctx.save();
      ctx.translate(sx, FLOOR_Y);
      ctx.rotate(tilt);
      cel(
        ctx,
        (c) => {
          c.moveTo(-48, 0);
          c.lineTo(-34, -sh);
          c.lineTo(0, -sh - 120);
          c.lineTo(34, -sh);
          c.lineTo(48, 0);
          c.closePath();
        },
        tone('#2b1e42', rim, -0.42),
        { split: 10, lineWidth: 2.5 }
      );
      ctx.restore();
    }

    perspectiveFloor(ctx, width, height, '#191424', '#090710', 'rgba(57,255,20,0.2)', rim);

    // Massive rotating fel-green demonic summoning circle
    ctx.save();
    ctx.translate(width * 0.5, FLOOR_Y + 75);
    ctx.scale(1, 0.26);
    ctx.rotate(lf * 0.025);
    ctx.strokeStyle = '#39ff14';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 28;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 460, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 350, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5;
      ctx.lineTo(Math.cos(a) * 450, Math.sin(a) * 450);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  } else if (scene.environment === 'naxxramasSky') {
    // Eerie plaguelands moon & clouds
    ctx.save();
    const mg = ctx.createRadialGradient(width * 0.5, 290, 40, width * 0.5, 290, 520);
    mg.addColorStop(0, 'rgba(57, 255, 20, 0.34)');
    mg.addColorStop(0.55, 'rgba(79, 216, 255, 0.14)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Floating Naxxramas Necropolis centerpiece
    drawNaxxramasSilhouette(ctx, width * 0.5, 345, 1.35, lf, rim);

    // Plaguelands dead hills & gnarled trees below
    ctx.fillStyle = '#0a1014';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 760);
    ctx.quadraticCurveTo(480, 690, 960, 755);
    ctx.quadraticCurveTo(1440, 810, width, 725);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  } else if (scene.environment === 'naxxramasThrone') {
    // Frostwyrm Lair / Inner Sanctum of Naxxramas
    // Colossal bone-and-iron gothic pillars
    for (const px of [180, 520, 1400, 1740]) {
      cel(
        ctx,
        (c) => {
          c.moveTo(px - 52, FLOOR_Y);
          c.lineTo(px - 38, 0);
          c.lineTo(px + 38, 0);
          c.lineTo(px + 52, FLOOR_Y);
          c.closePath();
        },
        tone('#1c2536', rim, -0.45),
        { split: px + 10, lineWidth: 3 }
      );
      // Glowing frost/green rune strips on pillars
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, 80);
      ctx.lineTo(px, FLOOR_Y - 60);
      ctx.stroke();
      ctx.restore();
    }

    // Center Frostwyrm gothic throne arch
    cel(
      ctx,
      (c) => {
        c.moveTo(680, FLOOR_Y);
        c.lineTo(720, 260);
        c.lineTo(960, 120);
        c.lineTo(1200, 260);
        c.lineTo(1240, FLOOR_Y);
        c.lineTo(1140, FLOOR_Y);
        c.lineTo(1110, 310);
        c.lineTo(960, 210);
        c.lineTo(810, 310);
        c.lineTo(780, FLOOR_Y);
        c.closePath();
      },
      tone('#232e45', rim, -0.4),
      { split: 960, lineWidth: 3 }
    );

    perspectiveFloor(ctx, width, height, '#162338', '#080e1a', 'rgba(79,216,255,0.22)', rim);
  } else if (scene.environment === 'phylacteryVault') {
    // Dark runic void + central ornate Phylactery on icy pedestal
    const shattered = scene.id.includes('shatter') || scene.id.includes('broken') || scene.id.includes('cat');
    const rng = mulberry32(8801);
    ctx.fillStyle = '#bae6fd';
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = 0.2 + rng() * 0.55;
      ctx.beginPath();
      ctx.arc(rng() * width, rng() * height * 0.8, 1 + rng() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Hanging chains from ceiling to phylactery
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 5;
    for (const cx of [740, 1180]) {
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(width * 0.5 + (cx < 960 ? -90 : 90), 420);
      ctx.stroke();
    }

    // Pedestal
    perspectiveFloor(ctx, width, height, '#121b2e', '#060a14', 'rgba(79,216,255,0.18)', rim);
    cel(
      ctx,
      (c) => {
        c.moveTo(760, FLOOR_Y + 40);
        c.lineTo(830, 620);
        c.lineTo(1090, 620);
        c.lineTo(1160, FLOOR_Y + 40);
        c.closePath();
      },
      tone('#1f293b', rim, -0.45),
      { split: 960, lineWidth: 3 }
    );

    drawPhylactery(ctx, width * 0.5, 455, 1.32, lf, rim, shattered);
  } else if (scene.environment === 'dragonblightSnow') {
    // Naxxramas hovering over Dragonblight
    drawNaxxramasSilhouette(ctx, width * 0.5, 290, 0.95, lf, rim);

    // Colossal arching wyrm skeleton ribs across snowdrifts
    for (const [rx, dir, sc] of [
      [260, 1, 1.15],
      [480, 1, 0.95],
      [1660, -1, 1.15],
      [1440, -1, 0.95],
    ]) {
      ctx.save();
      ctx.translate(rx, FLOOR_Y + 20);
      ctx.scale(dir * sc, sc);
      cel(
        ctx,
        (c) => {
          c.moveTo(-26, 0);
          c.quadraticCurveTo(-40, -210, 95, -310);
          c.quadraticCurveTo(10, -180, 26, 0);
          c.closePath();
        },
        tone('#cbd5e1', rim, -0.35),
        { split: 10, lineWidth: 2.5 }
      );
      ctx.restore();
    }

    const sg = ctx.createLinearGradient(0, FLOOR_Y - 10, 0, height);
    sg.addColorStop(0, '#203854');
    sg.addColorStop(1, '#091220');
    ctx.fillStyle = sg;
    ctx.fillRect(0, FLOOR_Y - 10, width, height - FLOOR_Y + 10);
  } else if (scene.environment === 'maldraxxusCitadel') {
    // Shadowlands Maldraxxus: colossal jagged bone spires & jade anima vats
    for (const [bx, bh] of [
      [220, 560],
      [520, 480],
      [1400, 500],
      [1700, 580],
    ]) {
      cel(
        ctx,
        (c) => {
          c.moveTo(bx - 75, FLOOR_Y);
          c.lineTo(bx - 35, FLOOR_Y - bh * 0.7);
          c.lineTo(bx, FLOOR_Y - bh);
          c.lineTo(bx + 35, FLOOR_Y - bh * 0.7);
          c.lineTo(bx + 75, FLOOR_Y);
          c.closePath();
        },
        tone('#2d3832', rim, -0.45),
        { split: bx + 12, lineWidth: 3 }
      );
      // Jade anima conduit veins
      ctx.save();
      ctx.strokeStyle = '#10b981';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, FLOOR_Y - bh + 60);
      ctx.lineTo(bx, FLOOR_Y - 30);
      ctx.stroke();
      ctx.restore();
    }

    perspectiveFloor(ctx, width, height, '#162922', '#07120e', 'rgba(52,211,153,0.2)', rim);
  } else if (scene.environment === 'sanctumDomination') {
    // The Maw / Sanctum of Domination: black-iron geometric monoliths & colossal chains
    for (const [mx, mw, mh] of [
      [180, 140, 680],
      [460, 110, 560],
      [1460, 110, 560],
      [1740, 140, 680],
    ]) {
      cel(
        ctx,
        (c) => {
          c.moveTo(mx - mw / 2, FLOOR_Y);
          c.lineTo(mx - mw * 0.35, FLOOR_Y - mh);
          c.lineTo(mx, FLOOR_Y - mh - 90);
          c.lineTo(mx + mw * 0.35, FLOOR_Y - mh);
          c.lineTo(mx + mw / 2, FLOOR_Y);
          c.closePath();
        },
        tone('#141923', rim, -0.5),
        { split: mx + 12, lineWidth: 3 }
      );
    }

    // Colossal diagonal domination chains across the abyss
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 14;
    for (const [x0, y0, x1, y1] of [
      [0, 140, 1920, 480],
      [1920, 120, 0, 520],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.setLineDash([18, 22]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 14;
    }
    ctx.restore();

    // Central Jailer rune halo in the background
    ctx.save();
    ctx.translate(width * 0.5, 310);
    ctx.strokeStyle = '#38bdf8';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 175, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    perspectiveFloor(ctx, width, height, '#131a26', '#06090f', 'rgba(56,189,248,0.2)', rim);
  }

  return true;
}

export function drawKelThuzadVfx(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  width: number,
  height: number,
  _frame: number,
  localFrame: number,
  fx: string
): boolean {
  const lf = localFrame;

  if (fx === 'frostNova') {
    const t = (lf % 48) / 48;
    const r = easeOutCubic(t) * 680;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(125, 211, 252, ${1 - t})`;
    ctx.shadowColor = '#4fd8ff';
    ctx.shadowBlur = 26;
    ctx.lineWidth = 10 * (1 - t * 0.7);
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.64, r, r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Ice shards bursting radially
    const rng = mulberry32(3317);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + rng() * 0.2;
      const sx = width * 0.5 + Math.cos(a) * r * 0.9;
      const sy = height * 0.64 + Math.sin(a) * r * 0.34;
      ctx.fillStyle = `rgba(224, 247, 255, ${(1 - t) * 0.9})`;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 26);
      ctx.lineTo(sx + 8, sy);
      ctx.lineTo(sx, sy + 12);
      ctx.lineTo(sx - 8, sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (fx === 'necroticRunes') {
    const rng = mulberry32(4421);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = scene.theme.accentGlow;
    ctx.shadowColor = scene.theme.accentGlow;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 14; i++) {
      const rx = rng() * width;
      const ry = height - ((lf * (1.8 + rng() * 2.2) + rng() * height) % height);
      const s = 12 + rng() * 14;
      ctx.globalAlpha = 0.35 + Math.sin(lf * 0.1 + i) * 0.25;
      ctx.beginPath();
      ctx.moveTo(rx, ry - s);
      ctx.lineTo(rx + s * 0.7, ry);
      ctx.lineTo(rx, ry + s);
      ctx.lineTo(rx - s * 0.7, ry);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  if (fx === 'plagueSpores') {
    const rng = mulberry32(5519);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 42; i++) {
      const px = (rng() * width + Math.sin(lf * 0.04 + i) * 45) % width;
      const py = height - ((lf * (1.4 + rng() * 2.4) + rng() * height) % height);
      const r = 3 + rng() * 6;
      ctx.fillStyle = i % 3 === 0 ? '#a3e635' : '#39ff14';
      ctx.globalAlpha = 0.22 + rng() * 0.45;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (fx === 'phylacteryGlow') {
    const rng = mulberry32(6613);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + lf * 0.035;
      const dist = 260 - ((lf * 3.2 + rng() * 260) % 240);
      const sx = width * 0.5 + Math.cos(ang) * dist;
      const sy = 455 + Math.sin(ang) * dist * 0.75;
      ctx.fillStyle = '#bae6fd';
      ctx.shadowColor = '#4fd8ff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5 + rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (fx === 'felSummonBeam') {
    const rng = mulberry32(Math.floor(lf / 2) * 19 + 7701);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bw = 180 + Math.sin(lf * 0.25) * 35;
    const bg = ctx.createLinearGradient(width * 0.5 - bw, 0, width * 0.5 + bw, 0);
    bg.addColorStop(0, 'rgba(57, 255, 20, 0)');
    bg.addColorStop(0.5, 'rgba(57, 255, 20, 0.58)');
    bg.addColorStop(1, 'rgba(57, 255, 20, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(width * 0.5 - bw, 0, bw * 2, height);

    ctx.strokeStyle = '#bbf7d0';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 22;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      boltPath(ctx, width * 0.5 + (rng() - 0.5) * 140, 0, width * 0.5 + (rng() - 0.5) * 260, height * 0.82, 8, 65, rng);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  if (fx === 'dominationChains') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#38bdf8';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      const y = 180 + i * 190 + Math.sin(lf * 0.1 + i) * 14;
      ctx.setLineDash([22, 12]);
      ctx.lineDashOffset = -lf * (i % 2 === 0 ? 4 : -4);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(width * 0.5, y + (i % 2 === 0 ? 55 : -55), width, y);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  if (fx === 'arcaneOrbit') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(width * 0.5, height * 0.52);
    ctx.strokeStyle = '#d8b4fe';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.5;
    ctx.save();
    ctx.rotate(lf * 0.015);
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 420, 140, -0.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return true;
  }

  return false;
}
