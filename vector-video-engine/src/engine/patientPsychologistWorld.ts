import type { SceneSpec } from '../types/storyboard';
import { boltPath, concentricHalo, flatGrad, rimSilhouette } from './cel';
import { clamp, easeInOutCubic, easeOutCubic, lerp, mulberry32 } from './math';

function actorAt(
  scene: SceneSpec,
  rigId: string,
  localFrame: number
): { x: number; y: number; scale: number } | null {
  const actor = scene.actors.find((a) => a.rigId === rigId);
  if (!actor) return null;
  const dur = Math.max(1, scene.endFrame - scene.startFrame);
  const p = clamp(localFrame / dur);
  const x = actor.endX !== undefined ? lerp(actor.x, actor.endX, p) : actor.x;
  const y = actor.endY !== undefined ? lerp(actor.y, actor.endY, p) : actor.y;
  return { x, y, scale: actor.scale ?? 1 };
}

function drawGothicArches(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  count: number,
  stroke: string,
  fill?: string
): void {
  const span = width / count;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const cx = (i + 0.5) * span;
    const w = span * 0.72;
    const topY = height * 0.14;
    const springY = height * 0.42;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.5, height);
    ctx.lineTo(cx - w * 0.5, springY);
    ctx.quadraticCurveTo(cx - w * 0.45, topY + 60, cx, topY);
    ctx.quadraticCurveTo(cx + w * 0.45, topY + 60, cx + w * 0.5, springY);
    ctx.lineTo(cx + w * 0.5, height);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPineForest(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  colorFar: string,
  colorNear: string,
  groundY: number
): void {
  const rng = mulberry32(seed);
  // Far trees
  ctx.fillStyle = colorFar;
  for (let i = 0; i < 16; i++) {
    const tx = (i / 15) * width + (rng() - 0.5) * 70;
    const th = 220 + rng() * 190;
    const tw = 48 + rng() * 34;
    ctx.beginPath();
    ctx.moveTo(tx, groundY - th);
    ctx.lineTo(tx - tw, groundY);
    ctx.lineTo(tx + tw, groundY);
    ctx.closePath();
    ctx.fill();
  }
  // Near stylized tiered pines
  ctx.fillStyle = colorNear;
  for (let i = 0; i < 10; i++) {
    const tx = (i / 9) * width + (rng() - 0.5) * 90;
    const th = 280 + rng() * 220;
    const tw = 64 + rng() * 38;
    ctx.fillRect(tx - 6, groundY - 90, 12, 95);
    for (let tier = 0; tier < 3; tier++) {
      const ty = groundY - th + tier * (th * 0.25);
      const tr = tw * (0.55 + tier * 0.24);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - tr, ty + th * 0.36);
      ctx.lineTo(tx + tr, ty + th * 0.36);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawLowContrastBricks(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha = 0.055
): void {
  ctx.save();
  ctx.strokeStyle = `rgba(180, 215, 235, ${alpha})`;
  ctx.lineWidth = 1.5;
  const bw = 128;
  const bh = 62;
  for (let row = 0; row * bh < height; row++) {
    const y = row * bh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
    const off = (row % 2) * (bw * 0.5);
    for (let x = -bw + off; x < width + bw; x += bw) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + bh);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBigWhistleProp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  swing: number,
  pulse: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.rotate(swing);

  // Chain from above
  ctx.strokeStyle = 'rgba(218, 228, 240, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -340);
  ctx.lineTo(0, -18);
  ctx.stroke();

  if (pulse > 0) {
    concentricHalo(ctx, 36, 0, 120 + pulse * 45, '255, 214, 112', [0.08 * pulse, 0.16 * pulse, 0.26 * pulse]);
  }

  // Whistle body (lineless metallic silver gradient + crisp rim)
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-64, -22);
      c.lineTo(42, -26);
      c.arc(42, 8, 34, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineTo(-64, 20);
      c.closePath();
    },
    '#eef5fc',
    '#677687',
    -64,
    -28,
    76,
    42,
    { rim: '#ffffff', rimWidth: 2.2 }
  );

  // Sound slit
  ctx.fillStyle = '#18202b';
  ctx.fillRect(-16, -24, 24, 10);

  // Dangling Heart-Shaped Padlock (signature Ada prop!)
  ctx.save();
  ctx.translate(-68, 42);
  ctx.rotate(-swing * 1.4);
  ctx.strokeStyle = '#f2d07e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -20, 12, Math.PI, 0);
  ctx.stroke();
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(0, 34);
      c.bezierCurveTo(-40, 10, -40, -24, 0, -4);
      c.bezierCurveTo(40, -24, 40, 10, 0, 34);
      c.closePath();
    },
    '#fae09b',
    '#a3752c',
    -36,
    -20,
    36,
    34,
    { rim: '#fff7db', rimWidth: 2 }
  );
  // Keyhole
  ctx.fillStyle = '#24180c';
  ctx.beginPath();
  ctx.arc(0, 5, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-2.5, 7, 5, 11);
  ctx.restore();

  ctx.restore();
}

function drawBigRingHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX: boolean,
  ringGlow: number,
  bandaged: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX ? -1 : 1, 1);

  // Forearm sleeve
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-480, -34);
      c.lineTo(-80, -42);
      c.lineTo(-80, 42);
      c.lineTo(-480, 52);
      c.closePath();
    },
    bandaged ? '#b8c3cf' : '#9aa6b5',
    bandaged ? '#636e7d' : '#4a5563',
    -480,
    -42,
    -80,
    52,
    { rim: '#e4eef8', rimWidth: 2 }
  );

  // Crisp cuff or restraint wrap
  if (bandaged) {
    flatGrad(ctx, (c) => { c.rect(-125, -44, 52, 88); }, '#f2f5f9', '#aeb8c4', -125, -44, -73, 44);
    ctx.strokeStyle = 'rgba(70,80,95,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-110, -44);
    ctx.lineTo(-92, 44);
    ctx.stroke();
  } else {
    flatGrad(ctx, (c) => { c.rect(-96, -45, 20, 90); }, '#f5f8fc', '#b4c0ce', -96, -45, -76, 45);
  }

  // Hand palm & slender fingers reaching right
  flatGrad(
    ctx,
    (c) => {
      c.moveTo(-76, -34);
      c.lineTo(14, -36);
      c.quadraticCurveTo(38, -36, 44, -22);
      c.lineTo(132, -22); // index
      c.arc(132, -14, 8, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineTo(48, -6);
      c.lineTo(146, -4); // middle
      c.arc(146, 4, 8, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineTo(48, 12);
      c.lineTo(136, 14); // ring finger
      c.arc(136, 22, 8, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineTo(44, 30);
      c.lineTo(106, 32); // pinky
      c.arc(106, 39, 7, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineTo(10, 44);
      c.quadraticCurveTo(-20, 44, -76, 36);
      c.closePath();
    },
    '#f2ceb8',
    '#a37761',
    -76,
    -38,
    154,
    46,
    { rim: '#fff2e8', rimWidth: 1.8 }
  );

  // Matching Silver Ring on Ring Finger!
  ctx.save();
  ctx.translate(82, 22);
  if (ringGlow > 0) {
    concentricHalo(ctx, 0, 0, 38 + ringGlow * 28, '255, 222, 130', [0.12 * ringGlow, 0.24 * ringGlow, 0.4 * ringGlow]);
  }
  ctx.strokeStyle = '#fff9eb';
  ctx.shadowColor = '#ffd875';
  ctx.shadowBlur = 14 * ringGlow;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 10);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawPatientPsychologistEnvironment(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  width: number,
  height: number,
  localFrame: number
): boolean {
  const env = scene.environment;
  const dur = Math.max(1, scene.endFrame - scene.startFrame);
  const p = clamp(localFrame / dur);

  switch (env) {
    case 'asylumMistManor': {
      drawPineForest(ctx, width, height, 7101, '#091524', '#13263d', height * 0.88);
      // Distant Gothic Oletus Manor silhouette on right horizon
      ctx.fillStyle = '#0b1829';
      const mx = width * 0.68;
      const my = height * 0.86;
      ctx.fillRect(mx - 180, my - 210, 360, 220);
      // Spires
      for (const ox of [-140, 0, 140]) {
        const sh = ox === 0 ? 180 : 120;
        ctx.beginPath();
        ctx.moveTo(mx + ox - 36, my - 210);
        ctx.lineTo(mx + ox, my - 210 - sh);
        ctx.lineTo(mx + ox + 36, my - 210);
        ctx.closePath();
        ctx.fill();
      }
      // Tiny warm gothic manor windows (Ethan snow village cabin contrast!)
      ctx.fillStyle = 'rgba(245, 200, 115, 0.68)';
      for (const wx of [-95, -45, 45, 95]) {
        ctx.fillRect(mx + wx, my - 155, 14, 24);
      }
      // Subtle floor fog plane
      const fog = ctx.createLinearGradient(0, height * 0.78, 0, height);
      fog.addColorStop(0, 'rgba(18, 30, 48, 0)');
      fog.addColorStop(1, '#050a12');
      ctx.fillStyle = fog;
      ctx.fillRect(0, height * 0.78, width, height * 0.22);
      return true;
    }

    case 'whistleCloseupVoid': {
      // Soft radial misty vignette + giant Hero Heart-Lock Whistle swaying in spotlight
      const sway = Math.sin(localFrame * 0.055) * 0.14;
      const pulse = 0.65 + 0.35 * Math.sin(localFrame * 0.14);
      drawBigWhistleProp(ctx, width * 0.64, height * 0.52, 1.55 + p * 0.22, sway, pulse);
      return true;
    }

    case 'splitPropsBoard': {
      // Diagonal 2-Panel Split Wipe (Ethan diagonal montage!)
      const splitTopX = width * 0.58;
      const splitBotX = width * 0.42;

      // Left-Top Panel: Deep Teal + Heart-Lock Whistle
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(splitTopX, 0);
      ctx.lineTo(splitBotX, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.clip();
      const lg = ctx.createLinearGradient(0, 0, 0, height);
      lg.addColorStop(0, '#04121c');
      lg.addColorStop(1, '#0c2738');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, width, height);
      // Expanding gold soundwave rings
      for (let i = 0; i < 3; i++) {
        const rp = (localFrame * 0.03 + i / 3) % 1;
        ctx.strokeStyle = `rgba(246, 207, 112, ${(1 - rp) * 0.55})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(width * 0.28, height * 0.64, 50 + rp * 290, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawBigWhistleProp(ctx, width * 0.28, height * 0.64, 1.05, Math.sin(localFrame * 0.08) * 0.09, 0.8);
      ctx.restore();

      // Right-Bottom Panel: Crimson-Slate + Bandaged Arm Firing Grapple Hook!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(splitTopX, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, height);
      ctx.lineTo(splitBotX, height);
      ctx.closePath();
      ctx.clip();
      const rg = ctx.createLinearGradient(0, 0, 0, height);
      rg.addColorStop(0, '#1c0c12');
      rg.addColorStop(1, '#42171e');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
      // Diagonal forearm + hand fist + metal grapple shooting upward-right
      ctx.save();
      ctx.translate(width * 0.66, height * 0.72);
      ctx.rotate(-0.46);
      flatGrad(ctx, (c) => {
        c.moveTo(-380, -34);
        c.lineTo(0, -25);
        c.lineTo(0, 25);
        c.lineTo(-380, 34);
        c.closePath();
      }, '#e3bea8', '#8f6552', -380, -34, 0, 34, { rim: '#fff0e6', rimWidth: 1.8 });
      // Clenched hand fist gripping grapple mount
      flatGrad(ctx, (c) => { c.roundRect(-6, -28, 48, 56, 16); }, '#ebbda4', '#946853', -6, -28, 42, 28, { rim: '#fff2e8', rimWidth: 1.6 });
      // Criss-crossing white restraint straps
      ctx.fillStyle = '#edf2f7';
      ctx.fillRect(-200, -32, 34, 64);
      ctx.fillRect(-115, -30, 30, 60);
      // Steel launcher + shooting wire
      flatGrad(ctx, (c) => { c.roundRect(-24, -18, 66, 36, 6); }, '#755c4c', '#2e2119', -24, -18, 42, 18, { rim: '#e8d4c5', rimWidth: 2 });
      const wireLen = 80 + easeOutCubic(clamp(p * 1.4)) * 380;
      ctx.strokeStyle = '#eef5ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(36, 0);
      ctx.lineTo(36 + wireLen, 0);
      ctx.stroke();
      // Claw prongs
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = '#ff7b7b';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(36 + wireLen - 34, -28);
      ctx.lineTo(36 + wireLen + 18, 0);
      ctx.lineTo(36 + wireLen - 34, 28);
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      // Razor golden diagonal divider line
      ctx.strokeStyle = '#f5d27a';
      ctx.shadowColor = '#ffd875';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(splitTopX, 0);
      ctx.lineTo(splitBotX, height);
      ctx.stroke();
      ctx.shadowBlur = 0;
      return true;
    }

    case 'ringTouchVoid': {
      // Deep void with two slender left hands approaching until silver rings touch & bloom gold!
      const approach = easeInOutCubic(clamp(p * 1.25));
      const gap = lerp(240, 26, approach);
      const glow = clamp((p - 0.55) / 0.35);

      if (glow > 0) {
        concentricHalo(ctx, width * 0.54, height * 0.62, 160 + glow * 190, '255, 214, 112', [0.07 * glow, 0.14 * glow, 0.24 * glow]);
      }
      drawBigRingHand(ctx, width * 0.54 - gap - 135, height * 0.62, false, 0.5 + glow * 0.8, false);
      drawBigRingHand(ctx, width * 0.54 + gap + 135, height * 0.62, true, 0.5 + glow * 0.8, true);
      return true;
    }

    case 'lectureRejection': {
      drawGothicArches(ctx, width, height, 5, 'rgba(130, 82, 98, 0.28)');
      // Overhead cold spotlight isolating Ada
      const cone = ctx.createLinearGradient(width * 0.62, 0, width * 0.62, height * 0.9);
      cone.addColorStop(0, 'rgba(225, 200, 190, 0.22)');
      cone.addColorStop(1, 'rgba(225, 200, 190, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(width * 0.56, 0);
      ctx.lineTo(width * 0.68, 0);
      ctx.lineTo(width * 0.8, height * 0.9);
      ctx.lineTo(width * 0.44, height * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#090609';
      ctx.fillRect(0, height * 0.84, width, height * 0.16);
      return true;
    }

    case 'studyDeskLamp': {
      // Tabletop moody study desk with concentric warm lamp halo + falling crossed-out papers
      const deskY = height * 0.66;
      concentricHalo(ctx, width * 0.72, height * 0.48, 310, '242, 192, 92', [0.09, 0.16, 0.26]);

      // Sleek vintage desk lamp silhouette on right
      flatGrad(ctx, (c) => { c.rect(width * 0.78, height * 0.44, 10, deskY - height * 0.44); }, '#6b5742', '#261e16', width * 0.78, height * 0.44, width * 0.79, deskY);
      flatGrad(ctx, (c) => { c.moveTo(width * 0.71, height * 0.44); c.lineTo(width * 0.85, height * 0.44); c.lineTo(width * 0.81, height * 0.37); c.lineTo(width * 0.75, height * 0.37); c.closePath(); }, '#3d6b58', '#173026', width * 0.71, height * 0.37, width * 0.85, height * 0.44, { rim: '#d9c58c', rimWidth: 1.5 });

      // Dark wood desk plane
      flatGrad(ctx, (c) => { c.rect(0, deskY, width, height - deskY); }, '#181418', '#08070a', 0, deskY, 0, height);

      // Center illuminated blank dossier + floating rejected hypnosis sheets
      const rng = mulberry32(4106);
      for (let i = 0; i < 6; i++) {
        const px = width * (0.42 + rng() * 0.36);
        const py = deskY - 24 + (rng() - 0.5) * 80 + p * (20 + i * 14);
        const rot = (rng() - 0.5) * 0.5 + p * (i % 2 === 0 ? 0.15 : -0.15);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillStyle = 'rgba(225, 222, 212, 0.82)';
        ctx.fillRect(-52, -34, 104, 68);
        // Red rejection X
        ctx.strokeStyle = 'rgba(185, 45, 55, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-30, -16);
        ctx.lineTo(30, 16);
        ctx.moveTo(30, -16);
        ctx.lineTo(-30, 16);
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    case 'dogPitCage': {
      // Underground crimson-shadow dog fighting pit + tall foreground vertical iron cage bars
      drawLowContrastBricks(ctx, width, height, 0.045);
      // Overhead dusty pit cone light
      const cone = ctx.createLinearGradient(width * 0.64, 0, width * 0.64, height * 0.88);
      cone.addColorStop(0, 'rgba(220, 130, 95, 0.24)');
      cone.addColorStop(1, 'rgba(220, 130, 95, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(width * 0.58, 0);
      ctx.lineTo(width * 0.7, 0);
      ctx.lineTo(width * 0.84, height * 0.88);
      ctx.lineTo(width * 0.44, height * 0.88);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0c070a';
      ctx.fillRect(0, height * 0.84, width, height * 0.16);

      // Foreground iron cage bars (horizontal drift creates parallax!)
      const shift = -p * 60;
      for (let x = -80; x < width + 180; x += 155) {
        ctx.fillStyle = 'rgba(8, 6, 10, 0.88)';
        ctx.fillRect(x + shift, 0, 22, height);
        ctx.fillStyle = 'rgba(225, 155, 130, 0.18)';
        ctx.fillRect(x + shift + 19, 0, 3, height);
      }
      return true;
    }

    case 'dogPitHoundsPov': {
      // HIGH-DETAIL POV THREAT PUSH-IN: Ferocious anatomical mastiff/hellhounds with fangs, spiked collars & snapping chains!
      const lunge = 0.78 + easeInOutCubic(p) * 0.58;
      // Roaring tiered pit-crowd silhouettes & waving arms along upper arena rim (varied organic heights)
      const rngCrowd = mulberry32(8011);
      ctx.fillStyle = '#0c0508';
      for (let i = 0; i < 20; i++) {
        const cx = (i / 19) * width + (rngCrowd() - 0.5) * 42;
        const hOff = (rngCrowd() - 0.5) * 34;
        const headR = 20 + rngCrowd() * 10;
        const wave = Math.sin(localFrame * 0.22 + i * 1.3) * 14;
        ctx.beginPath();
        ctx.arc(cx, height * 0.36 + hOff, headR, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx, height * 0.48 + hOff, headR * 1.45, 95, 0, 0, Math.PI * 2);
        ctx.fill();
        if (rngCrowd() > 0.45) {
          ctx.lineWidth = 8;
          ctx.strokeStyle = '#0c0508';
          ctx.beginPath();
          ctx.moveTo(cx + 12, height * 0.41 + hOff);
          ctx.lineTo(cx + 26 + (rngCrowd() - 0.5) * 18, height * 0.26 + hOff + wave);
          ctx.stroke();
        }
      }

      // Flying snapped iron chain links bursting toward viewer
      const rngChain = mulberry32(8008);
      ctx.strokeStyle = 'rgba(235, 165, 145, 0.72)';
      ctx.lineWidth = 3.5;
      for (let c = 0; c < 14; c++) {
        const ang = (c / 14) * Math.PI * 2 + 0.2;
        const dist = 140 + p * (260 + rngChain() * 420);
        const lx = width * 0.54 + Math.cos(ang) * dist;
        const ly = height * 0.62 + Math.sin(ang) * dist * 0.65;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang + localFrame * 0.12);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const drawFerociousHound = (
        hx: number,
        hy: number,
        scale: number,
        dir: number,
        jawOpen: number
      ) => {
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(scale * dir, scale);

        // Muscular hunched hound shoulders & bristling hackles
        rimSilhouette(
          ctx,
          (c) => {
            c.moveTo(-210, 210);
            c.bezierCurveTo(-185, 65, -155, -25, -108, -76);
            // Jagged bristling fur hackles along spine
            c.lineTo(-124, -96);
            c.lineTo(-82, -106);
            c.lineTo(-92, -132);
            c.lineTo(-48, -112);
            // Sculpted tall torn ears & skull brow
            c.lineTo(-68, -172); // back ear
            c.lineTo(-18, -124);
            c.lineTo(14, -122);
            c.lineTo(42, -168); // front ear
            c.lineTo(54, -110);
            // Snarling wrinkled snout & upper jaw
            c.bezierCurveTo(96, -98, 138, -74, 164, -42);
            c.quadraticCurveTo(174, -22, 148, -10);
            c.lineTo(84, -4);
            // Open gaping lower jaw
            c.lineTo(142, 34 + jawOpen * 22);
            c.quadraticCurveTo(132, 62 + jawOpen * 20, 82, 56 + jawOpen * 14);
            c.lineTo(28, 42);
            // Powerful chest & lunging foreleg
            c.bezierCurveTo(55, 92, 92, 135, 118, 210);
            c.closePath();
          },
          'rgba(255, 142, 128, 0.85)',
          2.6,
          '#090407'
        );

        // Interior crimson gullet glow inside open jaws
        ctx.fillStyle = 'rgba(150, 20, 32, 0.72)';
        ctx.beginPath();
        ctx.moveTo(68, -6);
        ctx.lineTo(146, -12);
        ctx.lineTo(136, 36 + jawOpen * 20);
        ctx.lineTo(62, 30);
        ctx.closePath();
        ctx.fill();

        // Individual razor-sharp gleaming white fangs (upper & lower canines + incisors!)
        ctx.fillStyle = '#fff5f2';
        ctx.shadowColor = '#ffd4cc';
        ctx.shadowBlur = 8;
        // Upper fangs
        for (const [fx, fy, fh] of [[146, -12, 26], [128, -9, 16], [112, -7, 14], [94, -6, 17]]) {
          ctx.beginPath();
          ctx.moveTo(fx - 6, fy);
          ctx.lineTo(fx, fy + fh);
          ctx.lineTo(fx + 5, fy);
          ctx.closePath();
          ctx.fill();
        }
        // Lower fangs
        const jy = 36 + jawOpen * 20;
        for (const [fx, fh] of [[132, 24], [114, 15], [96, 14]]) {
          ctx.beginPath();
          ctx.moveTo(fx - 5, jy);
          ctx.lineTo(fx + 2, jy - fh);
          ctx.lineTo(fx + 6, jy);
          ctx.closePath();
          ctx.fill();
        }
        ctx.shadowBlur = 0;

        // Heavy spiked iron pit collar & broken chain ring around neck
        ctx.strokeStyle = '#c48f82';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(-58, -44);
        ctx.quadraticCurveTo(-8, 12, 34, 48);
        ctx.stroke();
        // Collar spikes
        ctx.fillStyle = '#f2dcd6';
        for (const [sx, sy, sa] of [[-42, -26, -2.4], [-18, -2, -2.3], [8, 22, -2.2]]) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(sa);
          ctx.beginPath();
          ctx.moveTo(-6, 0);
          ctx.lineTo(0, -18);
          ctx.lineTo(6, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Fierce glowing crimson beast eyes with predator slit & motion streak
        ctx.fillStyle = '#ff2438';
        ctx.shadowColor = '#ff2438';
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.moveTo(16, -86);
        ctx.lineTo(54, -70);
        ctx.lineTo(24, -64);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff0b3';
        ctx.beginPath();
        ctx.arc(34, -74, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.restore();
      };

      const snapJaw = 0.4 + 0.6 * Math.abs(Math.sin(localFrame * 0.24));
      drawFerociousHound(width * 0.2, height * 0.84, 0.84 * lunge, 1, snapJaw * 0.8);
      drawFerociousHound(width * 0.85, height * 0.82, 0.88 * lunge, -1, snapJaw * 0.9);
      drawFerociousHound(width * 0.54, height * 0.88, 1.12 * lunge, 1, snapJaw);
      return true;
    }

    case 'asylumRainGate': {
      // Towering White Sand Street Asylum Gothic Iron Gate closing in heavy rain
      drawPineForest(ctx, width, height, 7109, '#08121f', '#102036', height * 0.86);
      const gateX = width * 0.62;
      // Tall stone gate pillars
      flatGrad(ctx, (c) => { c.rect(gateX - 270, height * 0.16, 64, height * 0.72); }, '#1b2b40', '#0a121d', gateX - 270, height * 0.16, gateX - 206, height * 0.88, { rim: '#6b8aa8', rimWidth: 1.8 });
      flatGrad(ctx, (c) => { c.rect(gateX + 206, height * 0.16, 64, height * 0.72); }, '#1b2b40', '#0a121d', gateX + 206, height * 0.16, gateX + 270, height * 0.88, { rim: '#6b8aa8', rimWidth: 1.8 });
      // Iron arch sign
      ctx.strokeStyle = '#536e8a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(gateX, height * 0.24, 210, Math.PI, 0);
      ctx.stroke();
      // Closing wrought-iron gate doors
      const closeT = easeInOutCubic(p);
      const doorW = lerp(70, 204, closeT);
      ctx.strokeStyle = '#253952';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const lx = gateX - 204 + (i / 5) * doorW;
        const rx = gateX + 204 - (i / 5) * doorW;
        ctx.beginPath();
        ctx.moveTo(lx, height * 0.26);
        ctx.lineTo(lx, height * 0.88);
        ctx.moveTo(rx, height * 0.26);
        ctx.lineTo(rx, height * 0.88);
        ctx.stroke();
      }
      ctx.fillStyle = '#060c14';
      ctx.fillRect(0, height * 0.86, width, height * 0.14);
      return true;
    }

    case 'electroWard': {
      drawLowContrastBricks(ctx, width, height, 0.065);
      // Cold surgical overhead lamp cone
      const flicker = 0.75 + 0.25 * Math.sin(localFrame * 1.9);
      const cone = ctx.createLinearGradient(width * 0.62, 0, width * 0.62, height * 0.88);
      cone.addColorStop(0, `rgba(170, 230, 255, ${0.28 * flicker})`);
      cone.addColorStop(1, 'rgba(170, 230, 255, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(width * 0.56, 0);
      ctx.lineTo(width * 0.68, 0);
      ctx.lineTo(width * 0.84, height * 0.88);
      ctx.lineTo(width * 0.4, height * 0.88);
      ctx.closePath();
      ctx.fill();

      // Electroshock metal chair silhouette behind Emil
      const cx = width * 0.62;
      const cy = height * 0.82;
      flatGrad(ctx, (c) => { c.roundRect(cx - 72, cy - 290, 144, 210, 8); }, '#223342', '#0b141c', cx - 72, cy - 290, cx + 72, cy - 80, { rim: '#8cd4f5', rimWidth: 1.8 });
      // Crackling electric arcs around chair
      const rng = mulberry32(9900 + Math.floor(localFrame / 2));
      ctx.strokeStyle = '#b8f0ff';
      ctx.shadowColor = '#4fd8ff';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        boltPath(ctx, cx - 120 + rng() * 60, cy - 260 + rng() * 140, cx + 60 + rng() * 80, cy - 240 + rng() * 160, 7, 38, rng);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#050b10';
      ctx.fillRect(0, height * 0.84, width, height * 0.16);
      return true;
    }

    case 'asylumDoorBeam': {
      drawLowContrastBricks(ctx, width, height, 0.045);
      // Heavy iron cell door swinging open on left-center, pouring warm golden volumetric beam!
      const openT = easeOutCubic(clamp(p * 1.25));
      const doorX = width * 0.52;
      const beamW = 80 + openT * 460;
      const g = ctx.createLinearGradient(doorX, height * 0.25, doorX + beamW, height * 0.88);
      g.addColorStop(0, `rgba(255, 224, 150, ${0.42 * openT})`);
      g.addColorStop(0.65, `rgba(245, 200, 115, ${0.14 * openT})`);
      g.addColorStop(1, 'rgba(245, 200, 115, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(doorX, height * 0.22);
      ctx.lineTo(doorX + 135 * openT, height * 0.22);
      ctx.lineTo(doorX + beamW, height * 0.88);
      ctx.lineTo(doorX - 110, height * 0.88);
      ctx.closePath();
      ctx.fill();

      // Doorframe
      ctx.strokeStyle = 'rgba(255, 226, 165, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(doorX, height * 0.22, 135 * openT, height * 0.64);
      ctx.fillStyle = '#04090e';
      ctx.fillRect(0, height * 0.86, width, height * 0.14);
      return true;
    }

    case 'asylumWardCalm': {
      drawLowContrastBricks(ctx, width, height, 0.055);
      // Tall barred asylum window
      ctx.fillStyle = 'rgba(130, 185, 220, 0.14)';
      ctx.fillRect(width * 0.52, height * 0.14, 180, 260);
      ctx.strokeStyle = '#08121a';
      ctx.lineWidth = 6;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(width * 0.52 + i * 45, height * 0.14);
        ctx.lineTo(width * 0.52 + i * 45, height * 0.14 + 260);
        ctx.stroke();
      }
      ctx.fillStyle = '#050a0f';
      ctx.fillRect(0, height * 0.85, width, height * 0.15);
      return true;
    }

    case 'observationDesk': {
      drawLowContrastBricks(ctx, width, height, 0.04);
      // Glowing gold handwritten dossier "Emil" revealing in foreground right
      const cx = width * 0.62;
      const cy = height * 0.62;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.08);
      flatGrad(ctx, (c) => { c.roundRect(-210, -140, 420, 280, 6); }, '#18242e', '#0c141c', -210, -140, 210, 140, { rim: '#89a8c4', rimWidth: 1.5 });
      // Case lines
      ctx.fillStyle = 'rgba(190, 210, 228, 0.25)';
      ctx.fillRect(-160, -90, 200, 10);
      ctx.fillRect(-160, -64, 280, 8);
      // Golden reveal of "Emil"
      const rev = easeOutCubic(clamp((p - 0.15) * 1.4));
      ctx.save();
      ctx.beginPath();
      ctx.rect(-160, -30, 320 * rev, 120);
      ctx.clip();
      ctx.font = 'italic 700 84px Georgia, serif';
      ctx.fillStyle = '#f6cf70';
      ctx.shadowColor = '#ffd875';
      ctx.shadowBlur = 18;
      ctx.fillText('Emil', -110, 52);
      ctx.restore();
      ctx.restore();
      return true;
    }

    case 'hypnosisRoom': {
      // Abyssal cyan-black therapy room + vertical spotlight + swinging golden hypnosis pendulum!
      const cx = width * 0.62;
      const cone = ctx.createLinearGradient(cx, 0, cx, height * 0.88);
      cone.addColorStop(0, 'rgba(135, 195, 225, 0.24)');
      cone.addColorStop(1, 'rgba(135, 195, 225, 0.03)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(cx - 110, 0);
      ctx.lineTo(cx + 110, 0);
      ctx.lineTo(cx + 280, height * 0.86);
      ctx.lineTo(cx - 280, height * 0.86);
      ctx.closePath();
      ctx.fill();

      // Floor oval spotlight pool
      ctx.fillStyle = 'rgba(110, 170, 205, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, height * 0.86, 280, 36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Swinging golden pendulum overhead
      const swing = Math.sin(localFrame * 0.09) * 0.42;
      const px = cx + Math.sin(swing) * 320;
      const py = Math.cos(swing) * 320;
      ctx.strokeStyle = 'rgba(246, 207, 112, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(px, py);
      ctx.stroke();
      concentricHalo(ctx, px, py, 58, '255, 214, 112', [0.12, 0.22, 0.4]);
      return true;
    }

    case 'asylumCorridorMoon': {
      // Moonlit gothic arched window + symmetric close-up of silver rings sliding on!
      drawGothicArches(ctx, width, height, 4, 'rgba(215, 175, 125, 0.22)');
      concentricHalo(ctx, width * 0.62, height * 0.36, 180, '255, 224, 155', [0.08, 0.15, 0.26]);
      const slip = easeInOutCubic(clamp(p * 1.2));
      drawBigRingHand(ctx, width * 0.54 - 240 + slip * 90, height * 0.68, false, 0.4 + slip * 0.9, false);
      drawBigRingHand(ctx, width * 0.54 + 240 - slip * 90, height * 0.68, true, 0.4 + slip * 0.9, true);
      return true;
    }

    case 'restraintCutNight': {
      // Dramatic close-up of taut white restraint straps being snipped in half during lightning!
      const cutP = clamp((p - 0.32) * 2.4);
      const snap = easeOutCubic(cutP);
      const cx = width * 0.6;
      const cy = height * 0.58;

      if (cutP > 0 && cutP < 0.28) {
        ctx.fillStyle = `rgba(210, 235, 255, ${(1 - cutP / 0.28) * 0.38})`;
        ctx.fillRect(0, 0, width, height);
      }

      // Left & right halves of white leather restraint strap springing apart after cut!
      ctx.save();
      ctx.translate(cx - snap * 95, cy + snap * 28);
      ctx.rotate(-0.18 - snap * 0.22);
      flatGrad(ctx, (c) => { c.rect(-480, -34, 480, 68); }, '#f0f4f8', '#9aa6b5', -480, -34, 0, 34, { rim: '#ffffff', rimWidth: 2 });
      ctx.fillStyle = '#c9a255';
      ctx.fillRect(-130, -38, 22, 76);
      ctx.restore();

      ctx.save();
      ctx.translate(cx + snap * 95, cy + snap * 36);
      ctx.rotate(0.18 + snap * 0.25);
      flatGrad(ctx, (c) => { c.rect(0, -34, 480, 68); }, '#f0f4f8', '#9aa6b5', 0, -34, 480, 34, { rim: '#ffffff', rimWidth: 2 });
      ctx.restore();

      // Glinting silver scissors snipping through center
      const bladeAngle = lerp(0.45, 0.03, easeOutCubic(clamp(p * 2.2)));
      ctx.save();
      ctx.translate(cx + 80, cy - 20);
      ctx.rotate(-0.15);
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.rotate(s * bladeAngle);
        flatGrad(ctx, (c) => { c.moveTo(-220, 0); c.lineTo(40, -14 * s); c.lineTo(40, 14 * s); c.closePath(); }, '#ffffff', '#8fa2b8', -220, -14, 40, 14);
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    case 'asylumEscapeRun': {
      // Scrolling gothic iron fence + sweeping asylum searchlight cone in heavy rain!
      const scroll = -(localFrame * 9) % 160;
      drawPineForest(ctx, width, height, 7118, '#081220', '#12243b', height * 0.85);
      // Sweeping guard searchlight from top-left tower
      const sweep = -0.35 + Math.sin(localFrame * 0.045) * 0.45;
      ctx.save();
      ctx.translate(width * 0.14, height * 0.12);
      ctx.rotate(sweep);
      const beam = ctx.createLinearGradient(0, 0, 0, height * 1.1);
      beam.addColorStop(0, 'rgba(215, 238, 255, 0.34)');
      beam.addColorStop(1, 'rgba(215, 238, 255, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(18, 0);
      ctx.lineTo(260, height * 1.1);
      ctx.lineTo(-260, height * 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Scrolling iron fence silhouette
      ctx.strokeStyle = '#070e18';
      ctx.lineWidth = 6;
      for (let x = scroll; x < width + 160; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, height * 0.48);
        ctx.lineTo(x, height * 0.88);
        ctx.stroke();
      }
      ctx.fillStyle = '#050b12';
      ctx.fillRect(0, height * 0.85, width, height * 0.15);
      return true;
    }

    case 'warmClinicRoom':
    case 'clinicWindowShadow':
    case 'clinicFreezeShift': {
      // Ethan Warm Cabin Hearth Contrast!
      // For clinicFreezeShift (Shot 22): warm amber snaps to icy blue at p > 0.36!
      const freezeT =
        env === 'clinicFreezeShift' ? easeOutCubic(clamp((p - 0.34) * 3.2)) : 0;

      if (freezeT > 0) {
        const cold = ctx.createLinearGradient(0, 0, 0, height);
        cold.addColorStop(0, '#040e1c');
        cold.addColorStop(1, '#10243d');
        ctx.save();
        ctx.globalAlpha = freezeT;
        ctx.fillStyle = cold;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Warm Hearth / Table Lamp Concentric Halo on Left-Bottom (dims when freezing!)
      const warmAlpha = 1 - freezeT;
      if (warmAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = warmAlpha;
        concentricHalo(ctx, width * 0.2, height * 0.72, 260, '245, 180, 75', [0.1, 0.18, 0.3]);
        // Cute stylized warm hearth flame / lamp shade
        flatGrad(ctx, (c) => { c.moveTo(width * 0.15, height * 0.64); c.lineTo(width * 0.25, height * 0.64); c.lineTo(width * 0.23, height * 0.56); c.lineTo(width * 0.17, height * 0.56); c.closePath(); }, '#ffdf8e', '#c98836', width * 0.15, height * 0.56, width * 0.25, height * 0.64);
        ctx.restore();
      }

      // Cold Blue Night Window on Right (Signature Warm Interior vs Cold Window Contrast!)
      const wx = width * 0.72;
      const wy = height * 0.18;
      const ww = 340;
      const wh = 380;
      flatGrad(ctx, (c) => { c.rect(wx, wy, ww, wh); }, '#143357', '#08182b', wx, wy, wx, wy + wh);

      // Passerby dark silhouettes walking outside window in Shot 20
      if (env === 'clinicWindowShadow') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(wx, wy, ww, wh);
        ctx.clip();
        for (let i = 0; i < 3; i++) {
          const sx = wx + ((localFrame * (3.5 + i) + i * 130) % (ww + 140)) - 70;
          ctx.fillStyle = 'rgba(4, 9, 16, 0.72)';
          ctx.beginPath();
          ctx.arc(sx, wy + 220, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(sx - 34, wy + 248, 68, 150);
        }
        ctx.restore();
      }

      // Shattered cold ice/glass shards flying inward during freeze shift (Shot 22)
      if (freezeT > 0.05) {
        const rng = mulberry32(7222);
        ctx.fillStyle = `rgba(165, 220, 255, ${0.75 * freezeT})`;
        for (let i = 0; i < 16; i++) {
          const sx = wx - freezeT * (80 + rng() * 440);
          const sy = wy + 60 + rng() * 260 + freezeT * (rng() - 0.3) * 140;
          const sz = 10 + rng() * 22;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + sz, sy + sz * 0.4);
          ctx.lineTo(sx + sz * 0.2, sy + sz * 1.1);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Window mullions
      ctx.strokeStyle = freezeT > 0.5 ? '#060d18' : '#1f120b';
      ctx.lineWidth = 10;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.5, wy);
      ctx.lineTo(wx + ww * 0.5, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.5);
      ctx.lineTo(wx + ww, wy + wh * 0.5);
      ctx.stroke();

      // Floor plane
      ctx.fillStyle = freezeT > 0.5 ? '#050c16' : '#140a05';
      ctx.fillRect(0, height * 0.85, width, height * 0.15);
      return true;
    }

    case 'twilightCorridor': {
      drawGothicArches(ctx, width, height, 6, 'rgba(242, 194, 118, 0.26)');
      concentricHalo(ctx, width * 0.56, height * 0.56, 260, '255, 208, 118', [0.08, 0.15, 0.25]);
      ctx.fillStyle = '#0e0808';
      ctx.fillRect(0, height * 0.85, width, height * 0.15);
      return true;
    }

    case 'memoryFractureAbyss': {
      // Ethan Fall-to-Ripple Stage! Expanding cyan concentric water ripples + overhead spotlight
      const cx = width * 0.6;
      const cy = height * 0.78;
      // Vertical stage spotlight
      const spot = ctx.createLinearGradient(cx, 0, cx, cy + 80);
      spot.addColorStop(0, 'rgba(120, 185, 220, 0.26)');
      spot.addColorStop(1, 'rgba(120, 185, 220, 0.02)');
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.moveTo(cx - 120, 0);
      ctx.lineTo(cx + 120, 0);
      ctx.lineTo(cx + 340, cy + 60);
      ctx.lineTo(cx - 340, cy + 60);
      ctx.closePath();
      ctx.fill();

      // Expanding concentric ripples
      for (let i = 0; i < 4; i++) {
        const rp = (localFrame * 0.022 + i / 4) % 1;
        ctx.strokeStyle = `rgba(130, 200, 235, ${(1 - rp) * 0.5})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 80 + rp * 540, 16 + rp * 110, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      return true;
    }

    case 'clinicDoorNovelist': {
      drawGothicArches(ctx, width, height, 4, 'rgba(165, 105, 115, 0.22)');
      // Tall clinic doorway frame
      const dx = width * 0.52;
      flatGrad(ctx, (c) => { c.rect(dx, height * 0.18, 220, height * 0.68); }, '#22141a', '#0c070a', dx, height * 0.18, dx + 220, height * 0.86, { rim: '#8a5d66', rimWidth: 2 });
      ctx.fillStyle = '#080507';
      ctx.fillRect(0, height * 0.85, width, height * 0.15);
      return true;
    }

    case 'archiveCabinet': {
      // Hidden bookcase compartment sliding open to reveal "WHITE SAND" patient roster!
      const cx = width * 0.62;
      const cy = height * 0.56;
      const slide = easeOutCubic(clamp(p * 1.4)) * 180;

      // Bookcase shelves background
      flatGrad(ctx, (c) => { c.rect(cx - 320, height * 0.14, 640, height * 0.72); }, '#1b2029', '#0a0d12', cx - 320, height * 0.14, cx + 320, height * 0.86);
      // Glowing secret dossier revealed inside
      concentricHalo(ctx, cx, cy, 180, '245, 200, 115', [0.08, 0.15, 0.25]);
      flatGrad(ctx, (c) => { c.roundRect(cx - 120, cy - 155, 240, 310, 6); }, '#a8875a', '#574228', cx - 120, cy - 155, cx + 120, cy + 155, { rim: '#f5dc9e', rimWidth: 2 });
      ctx.fillStyle = '#24180d';
      ctx.font = '700 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('WHITE SAND', cx, cy - 34);
      ctx.font = '600 20px "Noto Serif SC", serif';
      ctx.fillText('病患名录 · 绝密', cx, cy + 14);

      // Sliding dark wood cabinet panel
      flatGrad(ctx, (c) => { c.rect(cx - 150 + slide, cy - 190, 300, 380); }, '#222b38', '#0c1018', cx - 150 + slide, cy - 190, cx + 150 + slide, cy + 190, { rim: '#6a7f99', rimWidth: 1.8 });
      return true;
    }

    case 'rainAlleyDeal': {
      // Narrow blood-dark brick alley + puddle reflection + glowing crimson wax seal
      drawLowContrastBricks(ctx, width, height, 0.045);
      // Towering dark alley walls framing center
      ctx.fillStyle = '#0d0408';
      ctx.fillRect(0, 0, width * 0.24, height);
      ctx.fillRect(width * 0.84, 0, width * 0.16, height);
      // Crimson moonlight reflection on wet alley floor
      const fl = ctx.createLinearGradient(0, height * 0.84, 0, height);
      fl.addColorStop(0, '#1e080e');
      fl.addColorStop(1, '#080205');
      ctx.fillStyle = fl;
      ctx.fillRect(0, height * 0.84, width, height * 0.16);
      // Floating crimson wax glow at exchange point
      concentricHalo(ctx, width * 0.58, height * 0.58, 120, '220, 48, 68', [0.1, 0.2, 0.32]);
      return true;
    }

    case 'manorFogChase': {
      // Crimson-umber fog courtyard with ruined gothic pillars
      drawGothicArches(ctx, width, height, 5, 'rgba(215, 115, 105, 0.24)');
      ctx.fillStyle = '#0b0608';
      ctx.fillRect(0, height * 0.85, width, height * 0.15);
      return true;
    }

    case 'manorWallLeap': {
      // Dynamic diagonal slash backdrop over manor wall!
      ctx.save();
      ctx.fillStyle = 'rgba(10, 6, 12, 0.55)';
      ctx.beginPath();
      ctx.moveTo(width * 0.35, 0);
      ctx.lineTo(width * 0.72, 0);
      ctx.lineTo(width * 0.54, height);
      ctx.lineTo(width * 0.18, height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(246, 207, 112, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
      // Manor stone wall silhouette below
      flatGrad(ctx, (c) => { c.rect(0, height * 0.84, width, height * 0.16); }, '#1f1418', '#090507', 0, height * 0.84, 0, height);
      return true;
    }

    case 'splitTimelineMerge': {
      // CROWN JEWEL SHOT (Ethan 01:51–01:54 Past/Present Split-Screen Merge!)
      // Left half: Cold White Sand Asylum Blue; Right half: Warm Blood-Gold Oletus Manor
      const midX = width * 0.5;
      const lg = ctx.createLinearGradient(0, 0, 0, height);
      lg.addColorStop(0, '#071526');
      lg.addColorStop(1, '#122b47');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, midX, height);

      const rg = ctx.createLinearGradient(0, 0, 0, height);
      rg.addColorStop(0, '#290b12');
      rg.addColorStop(1, '#521922');
      ctx.fillStyle = rg;
      ctx.fillRect(midX, 0, midX, height);

      // Perspective spotlight trapezoids on both sides
      ctx.fillStyle = 'rgba(130, 195, 245, 0.08)';
      ctx.beginPath();
      ctx.moveTo(midX - 420, height);
      ctx.lineTo(midX - 240, height * 0.25);
      ctx.lineTo(midX, height * 0.25);
      ctx.lineTo(midX, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 195, 130, 0.08)';
      ctx.beginPath();
      ctx.moveTo(midX, height * 0.25);
      ctx.lineTo(midX + 240, height * 0.25);
      ctx.lineTo(midX + 420, height);
      ctx.lineTo(midX, height);
      ctx.closePath();
      ctx.fill();

      // Merging halo blooming right at the center line as the two timelines converge!
      const mergeGlow = easeOutCubic(clamp((p - 0.35) / 0.45));
      if (mergeGlow > 0) {
        concentricHalo(ctx, midX, height * 0.62, 160 + mergeGlow * 180, '255, 220, 135', [0.12 * mergeGlow, 0.22 * mergeGlow, 0.35 * mergeGlow]);
      }

      // Razor vertical gold center line
      ctx.strokeStyle = '#f5d27a';
      ctx.shadowColor = '#ffd875';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(midX, 0);
      ctx.lineTo(midX, height);
      ctx.stroke();
      ctx.shadowBlur = 0;
      return true;
    }

    case 'diegeticGoldQuote': {
      // Deep starry void + clasping silver-ring hands glowing softly below centered quote!
      concentricHalo(ctx, width * 0.5, height * 0.78, 220, '255, 214, 112', [0.07, 0.14, 0.24]);
      drawBigRingHand(ctx, width * 0.5 - 155, height * 0.78, false, 0.9, false);
      drawBigRingHand(ctx, width * 0.5 + 155, height * 0.78, true, 0.9, true);
      return true;
    }

    case 'manorDawnCorridor': {
      // Ethan Epilogue Horizon Pull-Back Finale! Muted steel-blue dawn, geometric pines & perspective road
      const horizonY = height * 0.76;
      drawPineForest(ctx, width, height, 7132, '#354968', '#26364e', horizonY);

      // Soft snowy/misty ground
      flatGrad(ctx, (c) => { c.rect(0, horizonY, width, height - horizonY); }, '#8f9ba8', '#526072', 0, horizonY, 0, height);

      // Centered perspective manor walkway leading toward horizon
      flatGrad(
        ctx,
        (c) => {
          c.moveTo(width * 0.48, horizonY);
          c.lineTo(width * 0.52, horizonY);
          c.lineTo(width * 0.64, height);
          c.lineTo(width * 0.36, height);
          c.closePath();
        },
        '#252e3d',
        '#141a24',
        width * 0.5,
        horizonY,
        width * 0.5,
        height
      );

      // Single crisp diagonal dawn light shaft pouring down onto the path
      const ray = ctx.createLinearGradient(width * 0.72, 0, width * 0.42, height);
      ray.addColorStop(0, 'rgba(240, 246, 255, 0.28)');
      ray.addColorStop(1, 'rgba(240, 246, 255, 0.02)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(width * 0.62, 0);
      ctx.lineTo(width * 0.92, 0);
      ctx.lineTo(width * 0.64, height);
      ctx.lineTo(width * 0.34, height);
      ctx.closePath();
      ctx.fill();
      return true;
    }

    default:
      return false;
  }
}

export function drawPatientPsychologistVfx(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  width: number,
  height: number,
  frame: number,
  localFrame: number
): void {
  const dur = Math.max(1, scene.endFrame - scene.startFrame);
  const p = clamp(localFrame / dur);

  // 1. Diagonal Volumetric God-Rays (Ethan Signature Layer 1!)
  if (scene.vfx.includes('diagonalGodRays')) {
    ctx.save();
    const rays = [
      { x: width * 0.58, w: 140, a: 0.09 },
      { x: width * 0.74, w: 220, a: 0.12 },
      { x: width * 0.92, w: 110, a: 0.07 },
    ];
    for (const r of rays) {
      const drift = Math.sin(frame * 0.015 + r.x) * 18;
      const g = ctx.createLinearGradient(r.x + drift, 0, r.x - 360 + drift, height);
      g.addColorStop(0, `rgba(205, 228, 250, ${r.a})`);
      g.addColorStop(1, 'rgba(205, 228, 250, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(r.x + drift, 0);
      ctx.lineTo(r.x + r.w + drift, 0);
      ctx.lineTo(r.x + r.w - 380 + drift, height);
      ctx.lineTo(r.x - 380 + drift, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Three-Layer Depth Bokeh & Floating Motes (Ethan Air Perspective!)
  if (scene.vfx.includes('bokehMotes')) {
    const rng = mulberry32(3104);
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const isFar = i < 9;
      const r = isFar ? 18 + rng() * 28 : 2.5 + rng() * 5;
      const x = (rng() * width + frame * (isFar ? 0.3 : 0.75)) % (width + 80) - 40;
      const y = (rng() * height - frame * (isFar ? 0.18 : 0.45) + height * 10) % height;
      const alpha = isFar ? 0.07 + rng() * 0.08 : 0.25 + rng() * 0.4;
      const warm = rng() > 0.45;
      const col = warm ? `rgba(246, 207, 118, ${alpha})` : `rgba(195, 222, 248, ${alpha})`;
      if (isFar) {
        const bg = ctx.createRadialGradient(x, y, 0, x, y, r);
        bg.addColorStop(0, col);
        bg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bg;
      } else {
        ctx.fillStyle = col;
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Rising Warm Golden Dust Motes
  if (scene.vfx.includes('warmDustMotes')) {
    const rng = mulberry32(3119);
    ctx.save();
    for (let i = 0; i < 34; i++) {
      const bx = rng() * width;
      const by = rng() * height;
      const r = 2 + rng() * 4.5;
      const x = bx + Math.sin(frame * 0.025 + i) * 24;
      const y = (by - frame * (0.45 + rng() * 0.65) + height * 10) % height;
      ctx.fillStyle = `rgba(255, 218, 128, ${0.28 + rng() * 0.48})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Directional Slanted Rain / Snow Streaks
  if (scene.vfx.includes('rainSlant')) {
    const rng = mulberry32(3128);
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 228, 250, 0.34)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 65; i++) {
      const speed = 16 + rng() * 14;
      const rx = (rng() * (width + 400) - frame * speed * 0.42 + width * 20) % (width + 400) - 200;
      const ry = (rng() * height + frame * speed) % height;
      const len = 18 + rng() * 24;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.42, ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Whistle Concentric Gold Soundwave Rings (locked to Ada!)
  if (scene.vfx.includes('whistleGoldRings')) {
    const adaPos = actorAt(scene, 'ada', localFrame);
    const ox = adaPos ? adaPos.x + 20 : width * 0.42;
    const oy = adaPos ? adaPos.y - 210 * adaPos.scale : height * 0.48;
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const rp = (localFrame * 0.028 + i / 4) % 1;
      ctx.strokeStyle = `rgba(255, 218, 120, ${(1 - rp) * 0.72})`;
      ctx.lineWidth = 3.2 - rp * 2;
      ctx.beginPath();
      ctx.arc(ox, oy, 26 + rp * 520, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Live Actor-Tracked Golden Empathy Ribbon (Ada <-> Emil!)
  if (scene.vfx.includes('empathyGoldThread')) {
    const adaPos = actorAt(scene, 'ada', localFrame);
    const emilPos = actorAt(scene, 'emil', localFrame);
    const x0 = emilPos ? emilPos.x : width * 0.38;
    const y0 = emilPos ? emilPos.y - 165 * emilPos.scale : height * 0.62;
    const x1 = adaPos ? adaPos.x : width * 0.72;
    const y1 = adaPos ? adaPos.y - 175 * adaPos.scale : height * 0.58;
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5 - 55 + Math.sin(frame * 0.1) * 22;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // Outer warm gold aura ribbon
    ctx.strokeStyle = 'rgba(255, 206, 98, 0.45)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
    // Crisp bright inner core thread
    ctx.strokeStyle = '#fff8de';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Flowing golden energy motes transferring Emil's pain -> Ada
    for (let i = 0; i < 8; i++) {
      const t = (localFrame * 0.025 + i / 8) % 1;
      const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
      const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
      ctx.fillStyle = '#ffe294';
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Grapple Wire Diagonal Slash
  if (scene.vfx.includes('grappleSlash')) {
    const t = easeOutCubic(clamp(p * 1.5));
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.shadowColor = '#ffd875';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.25, height * 0.74);
    ctx.lineTo(lerp(width * 0.25, width * 0.82, t), lerp(height * 0.74, height * 0.24, t));
    ctx.stroke();
    ctx.restore();
  }

  // 8. Radiating Memory Fracture Cracks (Ethan chest-crack energy!)
  if (scene.vfx.includes('memoryCracks')) {
    const cx = width * 0.6;
    const cy = height * 0.56;
    const grow = easeOutCubic(clamp(p * 1.35));
    const rng = mulberry32(3199);
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      const len = (140 + rng() * 340) * grow;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(239, 68, 68, 0.78)' : 'rgba(210, 232, 248, 0.65)';
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.8;
      ctx.beginPath();
      boltPath(ctx, cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len, 6, 26, rng);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Dual-Gold-Ring Whiteout Shockwave (Climax end of Split-Screen Merge!)
  if (scene.vfx.includes('whiteoutShockwave') && p > 0.72) {
    const wt = clamp((p - 0.72) / 0.28);
    const cx = width * 0.5;
    const cy = height * 0.58;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 224, 130, ${(1 - wt * 0.4) * 0.9})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 60 + easeOutCubic(wt) * 680, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 30 + easeOutCubic(wt) * 510, 0, Math.PI * 2);
    ctx.stroke();

    // Expanding full-screen whiteout
    const whiteA = clamp((wt - 0.35) / 0.65);
    if (whiteA > 0) {
      ctx.fillStyle = `rgba(255, 252, 242, ${whiteA * 0.92})`;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}
