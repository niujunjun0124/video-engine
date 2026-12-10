import type { SceneSpec } from '../types/storyboard';
import { drawMicroGrain } from './cel';
import { clamp, easeOutCubic, lerp, mulberry32 } from './math';
import { drawHermitEnvironment, drawHermitVfx } from './hermitWorld';
import { drawKelThuzadEnvironment, drawKelThuzadVfx } from './kelthuzadWorld';
import {
  drawPatientPsychologistEnvironment,
  drawPatientPsychologistVfx,
} from './patientPsychologistWorld';
import { drawGhostEnvironment } from './ghostWorld';
import { drawCircusEnvironment, drawCircusVfx } from './circusWorld';

export function drawEnvironment(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  width: number,
  height: number,
  localFrame: number
): void {
  // Base atmospheric gradient
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, scene.theme.bgTop);
  bg.addColorStop(1, scene.theme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Radial central glow
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.52,
    40,
    width * 0.5,
    height * 0.52,
    width * 0.52
  );
  glow.addColorStop(0, scene.theme.accentGlow + '33');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  if (drawHermitEnvironment(ctx, scene, width, height, localFrame)) {
    return;
  }
  if (drawKelThuzadEnvironment(ctx, scene, width, height, localFrame)) {
    return;
  }
  if (drawPatientPsychologistEnvironment(ctx, scene, width, height, localFrame)) {
    return;
  }
  if (drawGhostEnvironment(ctx, scene, width, height, localFrame)) {
    return;
  }
  if (drawCircusEnvironment(ctx, scene, width, height, localFrame)) {
    return;
  }

  if (scene.environment === 'prison') {
    // Vertical dungeon iron bars
    ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    for (let x = 80; x < width; x += 140) {
      ctx.fillRect(x, 0, 26, height);
      ctx.fillStyle = 'rgba(80, 220, 180, 0.14)';
      ctx.fillRect(x + 22, 0, 4, height);
      ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    }
  } else if (scene.environment === 'icecrown') {
    // Jagged ice spires
    ctx.fillStyle = '#0c1c30';
    const spires = [120, 340, 1520, 1760];
    for (const sx of spires) {
      ctx.beginPath();
      ctx.moveTo(sx - 90, height);
      ctx.lineTo(sx, 220);
      ctx.lineTo(sx + 85, height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 225, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (scene.environment === 'blackTemple') {
    // Outland starfield + Saturn ring
    const rng = mulberry32(4201);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 120; i++) {
      const sx = rng() * width;
      const sy = rng() * height * 0.65;
      const r = 0.8 + rng() * 2;
      ctx.globalAlpha = 0.35 + rng() * 0.65;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Purple ringed planet
    ctx.save();
    ctx.translate(width * 0.5, height * 0.28);
    ctx.beginPath();
    ctx.arc(0, 0, 155, 0, Math.PI * 2);
    ctx.fillStyle = '#2c164a';
    ctx.fill();
    ctx.strokeStyle = '#b47cff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 340, 62, -0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (scene.environment === 'holyHall') {
    // Golden cathedral light shafts
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(width * 0.5 + i * 240, 0);
      ctx.rotate(i * 0.08);
      const shaft = ctx.createLinearGradient(0, 0, 0, height);
      shaft.addColorStop(0, 'rgba(255, 224, 130, 0.24)');
      shaft.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = shaft;
      ctx.fillRect(-55, 0, 110, height);
      ctx.restore();
    }
  } else if (scene.environment === 'voidStarfield') {
    // Deep starry void + shattered Shadowlands sky rift above Icecrown
    const rng = mulberry32(4309);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 110; i++) {
      const sx = rng() * width;
      const sy = rng() * height * 0.72;
      ctx.globalAlpha = 0.25 + rng() * 0.7;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.8 + rng() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Shattered sky rift
    ctx.save();
    ctx.translate(width * 0.5, height * 0.2);
    ctx.strokeStyle = scene.theme.accentGlow;
    ctx.shadowColor = scene.theme.accentGlow;
    ctx.shadowBlur = 28;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-260, -140);
    ctx.lineTo(-90, -25);
    ctx.lineTo(0, 65);
    ctx.lineTo(105, -20);
    ctx.lineTo(270, -145);
    ctx.stroke();

    // Floating obsidian monolith shards
    for (const [ox, oy, ow, oh] of [
      [-420, 140, 28, 95],
      [-260, 80, 20, 70],
      [280, 90, 22, 76],
      [440, 150, 30, 105],
    ]) {
      const bob = Math.sin(localFrame * 0.06 + ox) * 10;
      ctx.fillStyle = '#120c22';
      ctx.beginPath();
      ctx.moveTo(ox, oy - oh + bob);
      ctx.lineTo(ox + ow, oy + bob);
      ctx.lineTo(ox, oy + oh * 0.7 + bob);
      ctx.lineTo(ox - ow, oy + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = scene.theme.rimLight + '66';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  } else if (scene.environment === 'quelthalas') {
    // Eversong golden-crimson tree silhouettes + Silvermoon spires & arches
    ctx.fillStyle = '#131d1a';
    for (const tx of [90, 280, 1640, 1830]) {
      ctx.beginPath();
      ctx.moveTo(tx - 110, height * 0.78);
      ctx.quadraticCurveTo(tx, 340, tx + 110, height * 0.78);
      ctx.closePath();
      ctx.fill();
    }

    const spireXs = [190, 440, 1480, 1730];
    for (const sx of spireXs) {
      // Base tower
      ctx.beginPath();
      ctx.moveTo(sx - 58, height * 0.78);
      ctx.lineTo(sx - 24, 300);
      ctx.lineTo(sx, 165);
      ctx.lineTo(sx + 24, 300);
      ctx.lineTo(sx + 58, height * 0.78);
      ctx.closePath();
      ctx.fillStyle = '#171324';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 210, 110, 0.38)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Curved elven spire wings
      ctx.beginPath();
      ctx.moveTo(sx - 44, 480);
      ctx.quadraticCurveTo(sx - 92, 410, sx - 68, 340);
      ctx.moveTo(sx + 44, 480);
      ctx.quadraticCurveTo(sx + 92, 410, sx + 68, 340);
      ctx.stroke();

      // Floating Sunwell crystal + halo
      const bob = Math.sin(localFrame * 0.08 + sx) * 8;
      ctx.save();
      ctx.translate(sx, 132 + bob);
      ctx.strokeStyle = 'rgba(255, 209, 92, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffd15c';
      ctx.shadowColor = '#ffd15c';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(12, 0);
      ctx.lineTo(0, 24);
      ctx.lineTo(-12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (scene.environment === 'undercity') {
    // Gothic Lordaeron pointed arches, hanging banners & glowing blight canals
    for (const ax of [190, 520, 1400, 1730]) {
      ctx.fillStyle = 'rgba(9, 13, 18, 0.88)';
      ctx.fillRect(ax - 28, 70, 56, height * 0.71);
      ctx.strokeStyle = 'rgba(72, 255, 130, 0.26)';
      ctx.lineWidth = 2;
      ctx.strokeRect(ax - 28, 70, 56, height * 0.71);

      // Pointed gothic arch rib
      ctx.beginPath();
      ctx.moveTo(ax + 28, 180);
      ctx.quadraticCurveTo(ax + 120, 60, ax + 190, 160);
      ctx.stroke();

      // Tattered Forsaken banner
      ctx.fillStyle = '#1e132b';
      ctx.beginPath();
      ctx.moveTo(ax - 16, 150);
      ctx.lineTo(ax + 16, 150);
      ctx.lineTo(ax + 16, 360);
      ctx.lineTo(ax, 330);
      ctx.lineTo(ax - 16, 365);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
      ctx.stroke();
    }
    const canal = ctx.createLinearGradient(0, height * 0.78, 0, height);
    canal.addColorStop(0, 'rgba(30, 230, 110, 0.32)');
    canal.addColorStop(1, 'rgba(6, 28, 18, 0.94)');
    ctx.fillStyle = canal;
    ctx.fillRect(0, height * 0.8, width, height * 0.2);
  } else if (scene.environment === 'burningTree') {
    // Darkshore sea cliffs + shimmering crimson ocean reflection + colossal burning Teldrassil
    ctx.save();
    ctx.translate(width * 0.52, height * 0.78);
    // Fire glow behind canopy
    const fireGlow = ctx.createRadialGradient(0, -420, 40, 0, -380, 480);
    fireGlow.addColorStop(0, 'rgba(255, 160, 40, 0.55)');
    fireGlow.addColorStop(0.5, 'rgba(255, 60, 15, 0.28)');
    fireGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(-600, -760, 1200, 760);

    // World Tree silhouette
    ctx.fillStyle = '#120608';
    ctx.beginPath();
    ctx.moveTo(-130, 0);
    ctx.quadraticCurveTo(-75, -240, -110, -420);
    ctx.lineTo(-310, -560);
    ctx.lineTo(-95, -510);
    ctx.lineTo(0, -660);
    ctx.lineTo(105, -510);
    ctx.lineTo(320, -560);
    ctx.lineTo(110, -420);
    ctx.quadraticCurveTo(75, -240, 130, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 120, 40, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Darkshore jagged foreground cliff on left
    ctx.fillStyle = '#09070c';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.56);
    ctx.lineTo(290, height * 0.64);
    ctx.lineTo(460, height * 0.78);
    ctx.lineTo(0, height * 0.78);
    ctx.closePath();
    ctx.fill();
  } else if (scene.environment === 'sunwell') {
    // Sunwell Plateau: white marble pavilion columns + white-bark golden trees + radiant sky pillar
    const colGrad = ctx.createLinearGradient(width * 0.5, 0, width * 0.5, height * 0.78);
    colGrad.addColorStop(0, 'rgba(255, 240, 160, 0.08)');
    colGrad.addColorStop(0.6, 'rgba(255, 210, 90, 0.42)');
    colGrad.addColorStop(1, 'rgba(255, 245, 200, 0.82)');
    ctx.fillStyle = colGrad;
    ctx.fillRect(width * 0.5 - 85, 0, 170, height * 0.78);

    for (const cx of [220, 460, 1460, 1700]) {
      ctx.fillStyle = '#1b1826';
      ctx.fillRect(cx - 20, 140, 40, height * 0.64);
      ctx.strokeStyle = 'rgba(255, 215, 110, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 20, 140, 40, height * 0.64);
      // Golden capital ornament
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(cx - 32, 132, 64, 14);
    }
  } else if (scene.environment === 'lordaeronThrone') {
    // Lordaeron Throne Room: stone pillars, royal banners, chandeliers, concentric dais & "L" crest
    for (const px of [180, 480, 1440, 1740]) {
      ctx.fillStyle = '#141722';
      ctx.fillRect(px - 30, 40, 60, height * 0.74);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 30, 40, 60, height * 0.74);

      // Royal blue & gold banner
      ctx.fillStyle = '#172554';
      ctx.beginPath();
      ctx.moveTo(px - 18, 120);
      ctx.lineTo(px + 18, 120);
      ctx.lineTo(px + 18, 340);
      ctx.lineTo(px, 375);
      ctx.lineTo(px - 18, 340);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.stroke();
    }

    // Center raised stone throne & Lordaeron "L" crest
    ctx.save();
    ctx.translate(width * 0.5, height * 0.56);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -40, 115, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1e2433';
    ctx.fillRect(-52, -70, 104, 150);
    ctx.strokeRect(-52, -70, 104, 150);
    ctx.restore();
  } else if (scene.environment === 'wrathgate') {
    // Angrathar the Wrathgate: massive brutalist Scourge ramparts + spiked iron portcullis
    ctx.fillStyle = '#0c1018';
    ctx.fillRect(0, 80, 380, height * 0.7);
    ctx.fillRect(width - 380, 80, 380, height * 0.7);
    ctx.fillRect(380, 60, width - 760, 150);
    ctx.strokeStyle = 'rgba(120, 210, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(380, 60, width - 760, 150);

    // Spiked iron portcullis teeth
    ctx.fillStyle = '#1a202c';
    for (let gx = 420; gx <= width - 420; gx += 70) {
      ctx.fillRect(gx - 6, 210, 12, 230);
      ctx.beginPath();
      ctx.moveTo(gx - 12, 440);
      ctx.lineTo(gx, 478);
      ctx.lineTo(gx + 12, 440);
      ctx.closePath();
      ctx.fill();
    }
  } else if (scene.environment === 'shatteredSky') {
    // Icecrown Summit + Violent cosmic rip into Shadowlands + inverted Torghast spires
    const riftGrad = ctx.createRadialGradient(width * 0.5, height * 0.24, 30, width * 0.5, height * 0.24, 540);
    riftGrad.addColorStop(0, 'rgba(192, 132, 252, 0.58)');
    riftGrad.addColorStop(0.45, 'rgba(79, 216, 255, 0.22)');
    riftGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = riftGrad;
    ctx.fillRect(0, 0, width, height * 0.78);

    // Inverted Torghast spires hanging down inside the cosmic rip
    for (const [tx, tw, th] of [
      [width * 0.5 - 180, 24, 210],
      [width * 0.5, 36, 290],
      [width * 0.5 + 170, 22, 195],
    ]) {
      ctx.fillStyle = '#120a24';
      ctx.beginPath();
      ctx.moveTo(tx - tw, 0);
      ctx.lineTo(tx + tw, 0);
      ctx.lineTo(tx, th);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Broken halves of Helm of Domination floating mid-air
    const floatY = Math.sin(localFrame * 0.08) * 10;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(width * 0.5 + dir * 135, height * 0.38 + floatY);
      ctx.rotate(dir * 0.28);
      ctx.fillStyle = '#252c3d';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(dir * 38, -10);
      ctx.lineTo(dir * 26, 36);
      ctx.lineTo(0, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6be6ff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }
  } else if (scene.environment === 'crackedIceReflection') {
    // S03: Dark cracked ice floor + golden high-elf reflection + shattering ice shards
    const dur = Math.max(1, scene.endFrame - scene.startFrame);
    const p = clamp(localFrame / dur);

    // Dark ice surface from y = height * 0.56 downward
    const iceGrad = ctx.createLinearGradient(0, height * 0.54, 0, height);
    iceGrad.addColorStop(0, '#0a1626');
    iceGrad.addColorStop(1, '#040912');
    ctx.fillStyle = iceGrad;
    ctx.fillRect(0, height * 0.54, width, height * 0.46);

    // Golden high-elf reflection in the ice (shatters as p > 0.6)
    const shatterT = clamp((p - 0.58) / 0.42);
    ctx.save();
    ctx.globalAlpha = (1 - shatterT * 0.85) * 0.42;
    ctx.translate(width * 0.5, height * 0.78);
    ctx.scale(1, -0.55);
    const refGrad = ctx.createRadialGradient(0, -120, 10, 0, -120, 180);
    refGrad.addColorStop(0, '#ffd15c');
    refGrad.addColorStop(0.5, '#c2410c');
    refGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = refGrad;
    ctx.beginPath();
    ctx.arc(0, -120, 180, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Glowing blue cracks spreading across ice
    const rng = mulberry32(3030);
    const crackGrow = easeOutCubic(clamp(p / 0.65));
    ctx.save();
    ctx.strokeStyle = '#60d5ff';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + rng() * 0.2;
      const len = (180 + rng() * 480) * crackGrow;
      const cx = width * 0.5;
      const cy = height * 0.72;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const mx = cx + Math.cos(ang + 0.15) * len * 0.5;
      const my = cy + Math.sin(ang + 0.15) * len * 0.28;
      const ex = cx + Math.cos(ang) * len;
      const ey = cy + Math.sin(ang) * len * 0.48;
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();

    // Flying ice shards bursting toward camera
    if (shatterT > 0) {
      for (let i = 0; i < 36; i++) {
        const ang = rng() * Math.PI * 2;
        const dist = shatterT * (120 + rng() * 650);
        const sx = width * 0.5 + Math.cos(ang) * dist;
        const sy = height * 0.72 + Math.sin(ang) * dist * 0.65 - shatterT * 140;
        const sz = (8 + rng() * 18) * (1 + shatterT * 1.4);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang + shatterT * 3);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.75)' : 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.6, sz * 0.5);
        ctx.lineTo(-sz * 0.5, sz * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (scene.environment === 'silvermoonWall') {
    // S04/S05/S06/S08: Silvermoon spires + Eversong trees + stone battlement parapet
    ctx.fillStyle = '#131d1a';
    for (const tx of [100, 320, 1600, 1820]) {
      ctx.beginPath();
      ctx.moveTo(tx - 110, height * 0.78);
      ctx.quadraticCurveTo(tx, 330, tx + 110, height * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    for (const sx of [210, 480, 1440, 1710]) {
      ctx.beginPath();
      ctx.moveTo(sx - 54, height * 0.78);
      ctx.lineTo(sx - 20, 290);
      ctx.lineTo(sx, 160);
      ctx.lineTo(sx + 20, 290);
      ctx.lineTo(sx + 54, height * 0.78);
      ctx.closePath();
      ctx.fillStyle = '#181426';
      ctx.fill();
      ctx.strokeStyle = scene.theme.accentGlow + '55';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Stone battlement parapet
    ctx.fillStyle = '#141722';
    ctx.fillRect(0, height * 0.73, width, height * 0.08);
    for (let bx = 40; bx < width; bx += 160) {
      ctx.fillRect(bx, height * 0.69, 90, height * 0.05);
    }
  } else if (scene.environment === 'mawAbyss') {
    // S12: Pitch-black Maw abyss + eerie red vortex + ghostly skeleton hands lunging from darkness
    const pulse = 0.5 + 0.5 * Math.sin(localFrame * 0.22);
    const mawGlow = ctx.createRadialGradient(width * 0.5, height * 0.5, 40, width * 0.5, height * 0.5, 620);
    mawGlow.addColorStop(0, `rgba(185, 28, 28, ${0.12 + pulse * 0.14})`);
    mawGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mawGlow;
    ctx.fillRect(0, 0, width, height);

    // Ghostly pale skeleton hands lunging inward from perimeter
    const rng = mulberry32(1212);
    for (let i = 0; i < 28; i++) {
      const side = i % 4;
      const lunge = Math.sin(localFrame * 0.14 + i * 1.7) * 45 + 65;
      let hx = 0;
      let hy = 0;
      let ang = 0;
      if (side === 0) {
        hx = rng() * width;
        hy = lunge;
        ang = Math.PI * 0.5;
      } else if (side === 1) {
        hx = width - lunge;
        hy = rng() * height;
        ang = Math.PI;
      } else if (side === 2) {
        hx = rng() * width;
        hy = height - lunge;
        ang = -Math.PI * 0.5;
      } else {
        hx = lunge;
        hy = rng() * height;
        ang = 0;
      }
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(216, 224, 240, 0.42)';
      ctx.fillStyle = 'rgba(180, 194, 220, 0.28)';
      ctx.lineWidth = 4;
      // Arm + 4 clawed fingers
      ctx.fillRect(-140, -10, 140, 20);
      for (let f = -1.5; f <= 1.5; f += 1) {
        ctx.beginPath();
        ctx.moveTo(0, f * 6);
        ctx.lineTo(42, f * 12);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (scene.environment === 'shadowlandsHall') {
    // S17: Desaturated gothic Shadowlands hall with towering pillars
    for (const px of [160, 420, 1500, 1760]) {
      ctx.fillStyle = '#0c1018';
      ctx.fillRect(px - 36, 0, 72, height * 0.78);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 36, 0, 72, height * 0.78);
    }
  } else if (scene.environment === 'soulAbyss') {
    // S20: Endless dark cosmic abyss with subtle misty horizon
    const abyssGlow = ctx.createRadialGradient(width * 0.5, height * 0.55, 20, width * 0.5, height * 0.55, 680);
    abyssGlow.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    abyssGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = abyssGlow;
    ctx.fillRect(0, 0, width, height);
    return;
  } else if (scene.environment === 'armsFactoryWarm') {
    // Warm golden Arms Factory & garden before the betrayal
    const sun = ctx.createRadialGradient(width * 0.72, height * 0.28, 10, width * 0.72, height * 0.28, 420);
    sun.addColorStop(0, 'rgba(255, 224, 130, 0.65)');
    sun.addColorStop(1, 'rgba(255, 160, 64, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, width, height);
    // Factory warehouse silhouette & chimney
    ctx.fillStyle = '#2e2218';
    ctx.fillRect(width * 0.12, height * 0.42, 420, height * 0.36);
    ctx.fillRect(width * 0.18, height * 0.2, 48, height * 0.24);
    // Warm glowing factory windows
    ctx.fillStyle = '#ffd573';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(width * 0.15 + i * 90, height * 0.52, 54, 72);
    }
  } else if (scene.environment === 'armsFactoryFire') {
    // Blazing Arms Factory fire — Leo's despair & transformation
    const fireGlow = ctx.createRadialGradient(width * 0.5, height * 0.78, 40, width * 0.5, height * 0.6, 760);
    fireGlow.addColorStop(0, 'rgba(255, 94, 26, 0.85)');
    fireGlow.addColorStop(0.5, 'rgba(180, 30, 15, 0.45)');
    fireGlow.addColorStop(1, 'rgba(15, 5, 5, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, 0, width, height);
    // Charred factory beams
    ctx.fillStyle = '#140806';
    ctx.fillRect(width * 0.08, height * 0.34, 520, height * 0.44);
    ctx.fillRect(width * 0.66, height * 0.38, 480, height * 0.4);
    // Flickering flames
    for (let i = 0; i < 14; i++) {
      const fx = (width / 14) * i + Math.sin(localFrame * 0.18 + i) * 18;
      const fh = 150 + Math.sin(localFrame * 0.25 + i * 1.7) * 55;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 120, 20, 0.62)' : 'rgba(255, 200, 60, 0.45)';
      ctx.beginPath();
      ctx.moveTo(fx - 45, height * 0.78);
      ctx.quadraticCurveTo(fx, height * 0.78 - fh, fx + 45, height * 0.78);
      ctx.closePath();
      ctx.fill();
    }
  } else if (scene.environment === 'whiteSandOrphanage') {
    // Cold gloomy White Sand Street Orphanage corridor
    ctx.fillStyle = '#121821';
    ctx.fillRect(0, 0, width, height * 0.78);
    // Tall barred windows with moonlight
    for (let i = 0; i < 4; i++) {
      const wx = 220 + i * 420;
      ctx.fillStyle = 'rgba(148, 197, 255, 0.14)';
      ctx.fillRect(wx, 110, 140, 360);
      ctx.strokeStyle = '#090c12';
      ctx.lineWidth = 6;
      for (let b = 1; b <= 3; b++) {
        ctx.beginPath();
        ctx.moveTo(wx + b * 35, 110);
        ctx.lineTo(wx + b * 35, 470);
        ctx.stroke();
      }
    }
  } else if (scene.environment === 'asylumElectro') {
    // White Sand Street Asylum / Sacred Heart electroshock room
    const pulse = 0.2 + Math.abs(Math.sin(localFrame * 0.45)) * 0.35;
    const coldGlow = ctx.createRadialGradient(width * 0.5, height * 0.42, 30, width * 0.5, height * 0.42, 650);
    coldGlow.addColorStop(0, `rgba(125, 211, 252, ${pulse})`);
    coldGlow.addColorStop(1, 'rgba(6, 12, 22, 0)');
    ctx.fillStyle = coldGlow;
    ctx.fillRect(0, 0, width, height);
    // Tile grid walls
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 2;
    for (let gx = 0; gx < width; gx += 120) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height * 0.78);
      ctx.stroke();
    }
    for (let gy = 0; gy < height * 0.78; gy += 120) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
  } else if (scene.environment === 'oletusManor') {
    // Gothic Oletus Manor gates & moon
    ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
    ctx.beginPath();
    ctx.arc(width * 0.78, height * 0.22, 74, 0, Math.PI * 2);
    ctx.fill();
    // Manor silhouette
    ctx.fillStyle = '#0b0f19';
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.78);
    ctx.lineTo(width * 0.2, height * 0.36);
    ctx.lineTo(width * 0.35, height * 0.22);
    ctx.lineTo(width * 0.5, height * 0.36);
    ctx.lineTo(width * 0.65, height * 0.22);
    ctx.lineTo(width * 0.8, height * 0.36);
    ctx.lineTo(width * 0.8, height * 0.78);
    ctx.closePath();
    ctx.fill();
    // Iron fence pickets
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    for (let fx = 60; fx < width; fx += 70) {
      ctx.beginPath();
      ctx.moveTo(fx, height * 0.58);
      ctx.lineTo(fx, height * 0.78);
      ctx.stroke();
    }
  } else if (scene.environment === 'rocketChairGarden') {
    // Foggy manor garden with rocket chair silhouette
    const mist = ctx.createLinearGradient(0, height * 0.35, 0, height * 0.85);
    mist.addColorStop(0, 'rgba(30, 58, 52, 0)');
    mist.addColorStop(1, 'rgba(52, 92, 78, 0.35)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, width, height);
    // Rocket chair silhouette on right
    ctx.fillStyle = '#181414';
    ctx.fillRect(width * 0.74, height * 0.44, 24, height * 0.34);
    ctx.fillRect(width * 0.71, height * 0.62, 86, 18);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(width * 0.73, height * 0.46, 44, 62);
  } else if (scene.environment === 'armsFactoryRuins') {
    // Foggy ruined Arms Factory — the fateful chase
    const moon = ctx.createRadialGradient(width * 0.5, height * 0.24, 15, width * 0.5, height * 0.24, 340);
    moon.addColorStop(0, 'rgba(220, 230, 245, 0.32)');
    moon.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#11151f';
    ctx.fillRect(width * 0.06, height * 0.32, 360, height * 0.46);
    ctx.fillRect(width * 0.68, height * 0.28, 420, height * 0.5);
    // Broken chimney
    ctx.fillRect(width * 0.76, height * 0.12, 54, height * 0.22);
  }

  // Ground horizon platform
  ctx.fillStyle = 'rgba(5, 8, 15, 0.82)';
  ctx.fillRect(0, height * 0.78, width, height * 0.22);
  ctx.strokeStyle = scene.theme.accentGlow + '66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.78);
  ctx.lineTo(width, height * 0.78);
  ctx.stroke();
  void localFrame;
}

function drawChainSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  highlight: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const linkStep = 34;
  const count = Math.max(2, Math.floor(dist / linkStep));

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(angle);
  for (let i = 0; i < count; i++) {
    const lx = i * linkStep;
    ctx.beginPath();
    ctx.ellipse(lx + 14, 0, 18, i % 2 === 0 ? 9 : 6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVfxLayer(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  width: number,
  height: number,
  frame: number,
  localFrame: number
): void {
  const accent = scene.theme.accentGlow;
  const isEditorial =
    scene.subtitleLayout === 'editorialLeft' || scene.subtitleLayout === 'diegeticCenter';
  const impactFrame = scene.subtitle.impactFrame ?? scene.startFrame + 30;
  const shouldFlashImpact = !isEditorial || scene.subtitle.impactFrame !== undefined;

  drawPatientPsychologistVfx(ctx, scene, width, height, frame, localFrame);

  for (const fx of scene.vfx) {
    if (drawHermitVfx(ctx, scene, width, height, frame, localFrame, fx)) {
      continue;
    }
    if (drawKelThuzadVfx(ctx, scene, width, height, frame, localFrame, fx)) {
      continue;
    }
    if (drawCircusVfx(ctx, scene, width, height, frame, localFrame, fx)) {
      continue;
    }
    if (fx === 'magicCircle') {
      ctx.save();
      ctx.translate(width * 0.5, height * 0.79);
      ctx.scale(1, 0.28);
      ctx.rotate(localFrame * 0.03);
      ctx.strokeStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4;
      ctx.setLineDash([28, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, 320, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, 230, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (fx === 'chains') {
      const anchors = [
        [0, 180],
        [0, 620],
        [width, 180],
        [width, 620],
      ];
      for (const [ax, ay] of anchors) {
        drawChainSegment(ctx, ax, ay, width * 0.5, height * 0.56, '#394657', '#89a5c2');
      }
    }

    if (fx === 'chainShatter') {
      const anchors = [
        [0, 140],
        [0, 480],
        [0, 820],
        [width, 140],
        [width, 480],
        [width, 820],
      ];
      if (frame < impactFrame) {
        const tension = Math.sin(localFrame * 1.4) * 4;
        for (const [ax, ay] of anchors) {
          drawChainSegment(
            ctx,
            ax,
            ay,
            width * 0.5 + tension,
            height * 0.54,
            '#c99728',
            '#fff0a6'
          );
        }
      } else {
        // Deterministic shattered golden chain links under gravity
        const dt = frame - impactFrame;
        const rng = mulberry32(9901);
        for (let i = 0; i < 64; i++) {
          const ang = rng() * Math.PI * 2;
          const spd = 12 + rng() * 34;
          const x = width * 0.5 + Math.cos(ang) * spd * dt;
          const y = height * 0.52 + Math.sin(ang) * spd * dt + 0.85 * dt * dt;
          const rot = rng() * 6 + dt * (rng() - 0.5) * 0.4;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          ctx.strokeStyle = '#ffd15c';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (fx === 'clashSparks') {
      const cx = width * 0.5;
      const cy = height * 0.48;
      const pulse = 1 + Math.sin(localFrame * 0.9) * 0.25;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = accent;
      ctx.shadowBlur = 32;
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(135 * pulse, 0);
        ctx.lineTo(0, 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Radiating sparks
      const rng = mulberry32(3105);
      for (let i = 0; i < 42; i++) {
        const ang = rng() * Math.PI * 2;
        const cycle = ((localFrame * (8 + rng() * 14) + rng() * 240) % 360);
        const sx = cx + Math.cos(ang) * cycle;
        const sy = cy + Math.sin(ang) * cycle;
        ctx.fillStyle = i % 2 === 0 ? '#4fd8ff' : '#39ff14';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (fx === 'hudTarget') {
      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      ctx.rotate(localFrame * 0.04);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, 195, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(175, 0);
        ctx.lineTo(225, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (fx === 'felFlames') {
      const rng = mulberry32(7711);
      for (let i = 0; i < 48; i++) {
        const bx = rng() * width;
        const by = height - ((localFrame * (4 + rng() * 6) + rng() * height) % height);
        const r = 3 + rng() * 7;
        ctx.save();
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.25 + rng() * 0.55;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (fx === 'snow') {
      const rng = mulberry32(5512);
      ctx.fillStyle = 'rgba(220, 245, 255, 0.72)';
      for (let i = 0; i < 90; i++) {
        const sx = (rng() * width + localFrame * (3 + rng() * 4)) % width;
        const sy = (rng() * height + localFrame * (5 + rng() * 6)) % height;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + rng() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (fx === 'shockwave' && frame >= impactFrame) {
      const dt = frame - impactFrame;
      if (dt < 26) {
        const p = easeOutCubic(clamp(dt / 26));
        ctx.save();
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 10 * (1 - p) + 2;
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.52, 80 + p * 820, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (fx === 'bansheeWail') {
      const cx = width * 0.5;
      const cy = height * 0.46;
      for (let ring = 0; ring < 3; ring++) {
        const phase = ((localFrame + ring * 18) % 54) / 54;
        const r = 60 + easeOutCubic(phase) * 760;
        ctx.save();
        ctx.strokeStyle = ring % 2 === 0 ? accent : '#c084fc';
        ctx.globalAlpha = (1 - phase) * 0.72;
        ctx.lineWidth = 6 * (1 - phase) + 1.5;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (fx === 'shadowArrows') {
      const rng = mulberry32(6142);
      for (let i = 0; i < 18; i++) {
        const speed = 28 + rng() * 20;
        const startX = -300 - rng() * 600;
        const yBase = 140 + rng() * (height * 0.58);
        const x = ((startX + localFrame * speed) % (width + 600)) - 200;
        const y = yBase + Math.sin(localFrame * 0.08 + i) * 6;
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = i % 3 === 0 ? '#d8b4fe' : accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-90, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
        ctx.fillStyle = '#f5f3ff';
        ctx.beginPath();
        ctx.moveTo(28, 0);
        ctx.lineTo(8, -6);
        ctx.lineTo(12, 0);
        ctx.lineTo(8, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    if (fx === 'plagueMist') {
      const rng = mulberry32(8321);
      for (let i = 0; i < 24; i++) {
        const bx = ((rng() * width + localFrame * (1.2 + rng() * 1.8)) % (width + 240)) - 120;
        const by = height * 0.74 + rng() * (height * 0.22);
        const rad = 70 + rng() * 95;
        ctx.save();
        const mist = ctx.createRadialGradient(bx, by, 10, bx, by, rad);
        mist.addColorStop(0, 'rgba(65, 255, 130, 0.16)');
        mist.addColorStop(1, 'rgba(65, 255, 130, 0)');
        ctx.fillStyle = mist;
        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (fx === 'embers') {
      const rng = mulberry32(9417);
      for (let i = 0; i < 64; i++) {
        const ex = (rng() * width + Math.sin(localFrame * 0.05 + i) * 35) % width;
        const ey = height - ((localFrame * (3.5 + rng() * 5.5) + rng() * height) % height);
        const r = 2 + rng() * 4.5;
        ctx.save();
        ctx.fillStyle = i % 3 === 0 ? '#ffd15c' : '#ff6b2b';
        ctx.globalAlpha = 0.35 + rng() * 0.6;
        ctx.shadowColor = '#ff6b2b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ex, ey, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (fx === 'tyndallRays') {
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(width * 0.45 + i * 230, -40);
        ctx.rotate(0.28);
        const ray = ctx.createLinearGradient(0, 0, 0, height * 1.1);
        ray.addColorStop(0, 'rgba(255, 224, 130, 0.22)');
        ray.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = ray;
        ctx.fillRect(-50, 0, 100, height * 1.1);
        ctx.restore();
      }
    }

    if (fx === 'goldenLeaves') {
      const rng = mulberry32(4040);
      for (let i = 0; i < 40; i++) {
        const lx = (rng() * width + localFrame * (2.5 + rng() * 3)) % width;
        const ly = (rng() * height + localFrame * (1.8 + rng() * 2.5)) % height;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(localFrame * 0.05 + i);
        ctx.fillStyle = i % 2 === 0 ? '#ffd15c' : '#f59e0b';
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (fx === 'undeadHorde') {
      // S05: Icy blue undead skeletons/ghouls surging below the wall
      const rng = mulberry32(5050);
      for (let i = 0; i < 28; i++) {
        const ux = (rng() * width + localFrame * 2.5) % width;
        const uy = height * 0.72 + rng() * (height * 0.16);
        const s = 0.75 + rng() * 0.55;
        ctx.save();
        ctx.translate(ux, uy);
        ctx.scale(s, s);
        ctx.fillStyle = '#0c1c30';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        // Skull + hunched shoulders
        ctx.beginPath();
        ctx.arc(0, -34, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(-14, -22);
        ctx.lineTo(14, -22);
        ctx.lineTo(20, 0);
        ctx.closePath();
        ctx.fill();
        // Glowing icy eyes
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(-5, -36, 3, 3);
        ctx.fillRect(2, -36, 3, 3);
        ctx.restore();
      }
    }

    if (fx === 'frostmourneSoulRip') {
      // S07: Ultra slow-motion Frostmourne piercing + blue soul pulled into sword + purple banshee spirit
      const dur = Math.max(1, scene.endFrame - scene.startFrame);
      const p = clamp(localFrame / dur);
      const cx = width * 0.5;
      const cy = height * 0.48;

      // Glowing icy runeblade piercing horizontally/diagonally
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#93c5fd';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.moveTo(-360, -10);
      ctx.lineTo(220, -4);
      ctx.lineTo(260, 0);
      ctx.lineTo(220, 4);
      ctx.lineTo(-360, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Gentle glowing blue soul half stretched and pulled into the sword
      const pullX = cx - 80 - p * 140;
      ctx.save();
      ctx.strokeStyle = '#7dd3fc';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 22;
      ctx.lineWidth = 16 * (1 - p * 0.4);
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx - 50, cy - 60, pullX, cy - 20);
      ctx.stroke();
      ctx.restore();

      // Jagged dark purple banshee spirit screaming on the right
      const screamX = cx + 70 + p * 95;
      ctx.save();
      ctx.translate(screamX, cy - 25);
      ctx.strokeStyle = '#c084fc';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 26;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 46 + Math.sin(localFrame * 0.4) * 6, 0, Math.PI * 2);
      ctx.stroke();
      // Crackling purple lightning arcs
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + localFrame * 0.08;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * 90, Math.sin(ang) * 90);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (fx === 'engulfingSmoke') {
      // S08: Thick black smoke rising to engulf the frame
      const dur = Math.max(1, scene.endFrame - scene.startFrame);
      const p = clamp(localFrame / dur);
      const smokeT = clamp((p - 0.55) / 0.45);
      if (smokeT > 0) {
        ctx.save();
        ctx.fillStyle = '#050508';
        ctx.globalAlpha = smokeT * 0.96;
        ctx.fillRect(0, height * (1 - smokeT * 1.15), width, height * 1.2);
        ctx.restore();
      }
    }

    if (fx === 'venomArrowFlight') {
      // S10: Bullet-time spinning venom arrow in foreground + radial speed lines
      const cx = width * 0.5;
      const cy = height * 0.48;
      // Radial speed lines
      const rng = mulberry32(1010);
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 240, 255, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 44; i++) {
        const ang = rng() * Math.PI * 2;
        const r1 = 120 + ((localFrame * 28 + rng() * 400) % 520);
        const r2 = r1 + 95;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();

      // Spinning venom-dripping arrow tip
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(localFrame * 0.25) * 0.06);
      // Shaft
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-260, -8, 260, 16);
      // Glowing green venom arrowhead
      ctx.fillStyle = '#39ff14';
      ctx.shadowColor = '#39ff14';
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.moveTo(95, 0);
      ctx.lineTo(-20, -28);
      ctx.lineTo(0, 0);
      ctx.lineTo(-20, 28);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (fx === 'bansheeSmokeTransform') {
      // S14: Swirling dark purple banshee smoke coalescing + siege tower silhouette
      const dur = Math.max(1, scene.endFrame - scene.startFrame);
      const p = clamp(localFrame / dur);
      const swirlR = (1 - clamp(p / 0.65)) * 220 + 35;
      ctx.save();
      ctx.translate(width * 0.5, height * 0.52);
      for (let i = 0; i < 10; i++) {
        const ang = localFrame * 0.14 + (i / 10) * Math.PI * 2;
        ctx.fillStyle = 'rgba(139, 92, 246, 0.28)';
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * swirlR, Math.sin(ang) * swirlR * 0.6, 48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (fx === 'catapultMeteors') {
      // S15: Fiery catapult rocks arcing across night sky into Teldrassil
      const dur = Math.max(1, scene.endFrame - scene.startFrame);
      const p = clamp(localFrame / dur);
      if (p > 0.22) {
        const rng = mulberry32(1515);
        for (let i = 0; i < 14; i++) {
          const mt = ((localFrame * 0.025 + rng()) % 1);
          const mx = lerp(140, width * 0.54, mt);
          const arc = Math.sin(mt * Math.PI) * 280;
          const my = lerp(height * 0.62, height * 0.45, mt) - arc;
          ctx.save();
          ctx.fillStyle = '#ff6b2b';
          ctx.shadowColor = '#ff4500';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(mx, my, 9 + (i % 3) * 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    if (fx === 'skyGlassShatter') {
      // S16: Vertical blue-white beam + shattering sky glass fragments
      const dur = Math.max(1, scene.endFrame - scene.startFrame);
      const p = clamp(localFrame / dur);
      if (p > 0.3) {
        const st = clamp((p - 0.3) / 0.7);
        // Vertical beam
        ctx.save();
        ctx.fillStyle = `rgba(186, 230, 253, ${0.75 * (1 - st * 0.5)})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 40;
        ctx.fillRect(width * 0.5 - 26, 0, 52, height * 0.72);
        ctx.restore();

        // Shattered sky fragments
        const rng = mulberry32(1616);
        for (let i = 0; i < 28; i++) {
          const ang = rng() * Math.PI * 2;
          const dist = st * (140 + rng() * 620);
          const fx = width * 0.5 + Math.cos(ang) * dist;
          const fy = height * 0.25 + Math.sin(ang) * dist * 0.6;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(ang + st * 2.5);
          ctx.fillStyle = 'rgba(125, 211, 252, 0.38)';
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(16, 12);
          ctx.lineTo(-14, 16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (fx === 'ghostlyRuneChains') {
      // S17: Faint ethereal rune chains behind Sylvanas
      const dur = Math.max(1, scene.endFrame - scene.startFrame);
      const alpha = clamp(localFrame / (dur * 0.5)) * 0.45;
      ctx.save();
      ctx.globalAlpha = alpha;
      for (const [ax, ay] of [
        [220, 120],
        [220, 720],
        [width - 220, 120],
        [width - 220, 720],
      ]) {
        drawChainSegment(ctx, ax, ay, width * 0.5, height * 0.65, '#334155', '#7dd3fc');
      }
      ctx.restore();
    }

    if (fx === 'soulOrbMerge') {
      // S18: Soft glowing pale blue soul orb merging into chest
      const dur = Math.max(1, scene.endFrame - scene.startFrame);
      const p = clamp(localFrame / dur);
      const orbT = clamp(p / 0.45);
      const ox = lerp(width * 0.72, width * 0.5, easeOutCubic(orbT));
      const oy = lerp(height * 0.24, height * 0.52, easeOutCubic(orbT));
      const r = lerp(28, 6, orbT);
      if (p < 0.55) {
        ctx.save();
        ctx.fillStyle = '#bae6fd';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 32;
        ctx.globalAlpha = 1 - clamp((p - 0.4) / 0.15);
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (fx === 'soulFireflies') {
      // S20: Thousands of softly glowing blue soul lights drifting upward like fireflies
      const rng = mulberry32(2020);
      for (let i = 0; i < 140; i++) {
        const sx = (rng() * width + Math.sin(localFrame * 0.03 + i) * 24) % width;
        const sy = height - ((localFrame * (1.2 + rng() * 2.4) + rng() * height) % height);
        const r = 1.5 + rng() * 3.5;
        ctx.save();
        ctx.fillStyle = i % 5 === 0 ? '#e0f2fe' : '#60a5fa';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.globalAlpha = 0.25 + rng() * 0.65;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (fx === 'electroSparks') {
      // High-voltage jagged blue-white arcs
      ctx.save();
      ctx.strokeStyle = '#7dd3fc';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3;
      for (let b = 0; b < 5; b++) {
        let bx = width * (0.2 + b * 0.15);
        let by = height * 0.15;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        for (let s = 0; s < 6; s++) {
          bx += (Math.sin(localFrame * 1.7 + b * 3 + s * 5) * 42);
          by += 95;
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else if (fx === 'puppetEmbers') {
      const rng = mulberry32(4109);
      // Crimson resentment embers rising
      for (let i = 0; i < 36; i++) {
        const ex = (rng() * width + Math.sin(localFrame * 0.05 + i) * 30) % width;
        const ey = height - ((localFrame * (2.5 + rng() * 3.5) + rng() * height) % height);
        ctx.fillStyle = i % 3 === 0 ? '#ff6b35' : '#ff2a2a';
        ctx.globalAlpha = 0.35 + rng() * 0.55;
        ctx.beginPath();
        ctx.arc(ex, ey, 2 + rng() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'thistlePetals') {
      const rng = mulberry32(5209);
      // Drifting purple thistle petals (revenge flower)
      for (let i = 0; i < 24; i++) {
        const px = (rng() * width + localFrame * (1.6 + rng() * 1.5)) % width;
        const py = (rng() * height + localFrame * (1.2 + rng())) % height;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(localFrame * 0.04 + i);
        ctx.fillStyle = '#c084fc';
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (fx === 'rainMist') {
      const rng = mulberry32(6309);
      // Gothic diagonal rain streaks
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 55; i++) {
        const rx = (rng() * width - localFrame * 4) % width;
        const ry = (rng() * height + localFrame * 16) % height;
        const x0 = rx < 0 ? rx + width : rx;
        ctx.beginPath();
        ctx.moveTo(x0, ry);
        ctx.lineTo(x0 - 12, ry + 36);
        ctx.stroke();
      }
    }
  }

  // Impact flash frame
  if (shouldFlashImpact && (frame === impactFrame || frame === impactFrame + 1)) {
    ctx.fillStyle = isEditorial ? 'rgba(255,250,240,0.22)' : 'rgba(255,255,255,0.45)';
    ctx.fillRect(0, 0, width, height);
  }
}

export function drawFilmFinish(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  vignetteStrength = 0.68,
  grainAlpha = 0,
  grainSeed = 7717
): void {
  // Subtle cinematic radial vignette
  if (vignetteStrength > 0) {
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      width * 0.28,
      width * 0.5,
      height * 0.5,
      width * 0.68
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(0,0,0,${clamp(vignetteStrength, 0, 0.92)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  // Optional warm film / parchment micro-grain
  if (grainAlpha > 0) {
    drawMicroGrain(ctx, width, height, grainAlpha, grainSeed);
  }
}
