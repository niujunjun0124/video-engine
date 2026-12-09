import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import type { ActorSpec, SceneSpec } from '../types/storyboard';
import { drawActor } from '../engine/rigs';
import { boltPath } from '../engine/cel';
import { mulberry32 } from '../engine/math';

export interface PosterCoverProps {
  badge?: string;
  title?: string;
  quote?: string;
  accent?: string;
  rimLight?: string;
  fxStyle?: 'electric' | 'ember' | 'frost' | 'empathy' | 'none';
  actors?: ActorSpec[];
}

const DEFAULT_ACTORS_3X4: ActorSpec[] = [
  { rigId: 'alva', variant: 'hermit', pose: 'castCharge', x: 310, y: 1210, scale: 2.15 },
  { rigId: 'luca', variant: 'prisoner', pose: 'accuse', x: 780, y: 1240, scale: 2.1, flipX: true },
];

const DEFAULT_ACTORS_4X3: ActorSpec[] = [
  { rigId: 'alva', variant: 'hermit', pose: 'castCharge', x: 470, y: 885, scale: 1.78 },
  { rigId: 'luca', variant: 'prisoner', pose: 'accuse', x: 980, y: 905, scale: 1.74, flipX: true },
];

export const PosterCover: React.FC<PosterCoverProps> = ({
  badge = '第五人格',
  title = '隐士·囚徒',
  quote = '「公式能推演宇宙，却推演不出人情。」',
  accent = '#4fd8ff',
  rimLight = '#fef08a',
  fxStyle = 'electric',
  actors,
}) => {
  const { width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isVertical = height > width;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = width;
    const h = height;
    const cx = w * 0.5;
    const haloY = isVertical ? h * 0.64 : h * 0.64;
    const haloR = isVertical ? 260 : 220;

    // 1. Deep dark atmospheric backdrop (matching reference dark vignette + warm/cool center glow)
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#07080e');
    bg.addColorStop(0.38, '#0c0e1a');
    bg.addColorStop(0.76, '#1a1529');
    bg.addColorStop(1, '#09070d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft atmospheric radial glow behind hero & halo
    const aura = ctx.createRadialGradient(cx, haloY, haloR * 0.15, cx, haloY, haloR * 2.5);
    aura.addColorStop(0, 'rgba(255, 224, 150, 0.34)');
    aura.addColorStop(0.38, 'rgba(79, 216, 255, 0.18)');
    aura.addColorStop(0.7, 'rgba(139, 92, 246, 0.08)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // 2. Iconic glowing moon / electromagnetic halo behind characters
    ctx.save();
    ctx.translate(cx, haloY);
    // Outer sunburst / gear spikes (inspired by Horus / perpetual motion wheel)
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.38)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const r0 = haloR + 8;
      const r1 = haloR + (i % 3 === 0 ? 34 : 18);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }
    // Glowing disc
    const disc = ctx.createRadialGradient(0, -haloR * 0.15, haloR * 0.1, 0, 0, haloR);
    disc.addColorStop(0, '#fff9e6');
    disc.addColorStop(0.58, '#f5d487');
    disc.addColorStop(0.88, '#c7933b');
    disc.addColorStop(1, 'rgba(199, 147, 59, 0.08)');
    ctx.fillStyle = disc;
    ctx.shadowColor = '#ffd15c';
    ctx.shadowBlur = 45;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Gothic Victorian manor & spires silhouette along lower horizon
    const horizonY = isVertical ? h * 0.84 : h * 0.85;
    ctx.save();
    ctx.fillStyle = '#090b14';
    const rng = mulberry32(8848);
    let sx = -20;
    while (sx < w + 40) {
      const bw = 42 + rng() * 54;
      const bh = 90 + rng() * 170;
      ctx.fillRect(sx, horizonY - bh, bw, h - (horizonY - bh));
      if (rng() > 0.45) {
        ctx.beginPath();
        ctx.moveTo(sx, horizonY - bh);
        ctx.lineTo(sx + bw * 0.5, horizonY - bh - (40 + rng() * 65));
        ctx.lineTo(sx + bw, horizonY - bh);
        ctx.closePath();
        ctx.fill();
      }
      // Tiny glowing gothic windows
      if (rng() > 0.55) {
        ctx.fillStyle = 'rgba(255, 210, 120, 0.45)';
        ctx.fillRect(sx + bw * 0.35, horizonY - bh + 28, 7, 14);
        ctx.fillStyle = '#090b14';
      }
      sx += bw - 6;
    }
    ctx.restore();

    // 4. Hero characters from the actual video rigs
    const fakeScene: SceneSpec = {
      id: 'poster-cover',
      chapterLabel: '',
      startFrame: 0,
      endFrame: 60,
      environment: 'stormManor',
      theme: {
        bgTop: '#07080e',
        bgBottom: '#1a1529',
        accentGlow: accent,
        rimLight,
      },
      actors: actors ?? (isVertical ? DEFAULT_ACTORS_3X4 : DEFAULT_ACTORS_4X3),
      vfx: [],
      subtitle: { text: '' },
    };

    for (const actor of fakeScene.actors) {
      drawActor({
        ctx,
        actor,
        scene: fakeScene,
        frame: 18,
        localFrame: 18,
        progress: 0.3,
      });
    }

    // 5. Signature connecting / atmosphere VFX
    if (fxStyle === 'electric' && fakeScene.actors.length >= 2) {
      const a0 = fakeScene.actors[0];
      const a1 = fakeScene.actors[1];
      const ax = a0.x + 80;
      const ay = a0.y - 220 * (a0.scale ?? 1) * 0.5;
      const bx = a1.x - 80;
      const by = a1.y - 220 * (a1.scale ?? 1) * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [lw, col] of [
        [14, 'rgba(79, 216, 255, 0.28)'],
        [5, 'rgba(186, 230, 253, 0.9)'],
        [2, '#ffffff'],
      ] as const) {
        const br = mulberry32(3021);
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        boltPath(ctx, ax, ay, bx, by, 10, 48, br);
        ctx.stroke();
      }
      ctx.restore();

      // Polarity (+) and (-) badges
      const drawCharge = (x: number, y: number, plus: boolean) => {
        const col = plus ? '#f87171' : '#60a5fa';
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = col + '33';
        ctx.strokeStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        if (plus) {
          ctx.moveTo(0, -10);
          ctx.lineTo(0, 10);
        }
        ctx.stroke();
        ctx.restore();
      };
      drawCharge(ax - 35, ay - 75, true);
      drawCharge(bx + 35, by - 75, false);
    } else if (fxStyle === 'frost') {
      // Icy frost-necrotic arc & floating frost/plague spores
      if (fakeScene.actors.length >= 2) {
        const a0 = fakeScene.actors[0];
        const a1 = fakeScene.actors[1];
        const ax = a0.x + 70;
        const ay = a0.y - 210 * (a0.scale ?? 1) * 0.5;
        const bx = a1.x - 70;
        const by = a1.y - 210 * (a1.scale ?? 1) * 0.5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const [lw, col] of [
          [16, 'rgba(79, 216, 255, 0.3)'],
          [6, 'rgba(186, 230, 253, 0.92)'],
          [2.5, '#ffffff'],
        ] as const) {
          const br = mulberry32(7331);
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          boltPath(ctx, ax, ay, bx, by, 10, 44, br);
          ctx.stroke();
        }
        ctx.restore();
      }
      const fr = mulberry32(6123);
      for (let i = 0; i < 42; i++) {
        const fx = fr() * w;
        const fy = h * 0.32 + fr() * h * 0.66;
        const r = 2 + fr() * 4.5;
        ctx.save();
        ctx.fillStyle = i % 3 === 0 ? '#39ff14' : '#4fd8ff';
        ctx.shadowColor = i % 3 === 0 ? '#39ff14' : '#4fd8ff';
        ctx.shadowBlur = 14;
        ctx.globalAlpha = 0.4 + fr() * 0.5;
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (fxStyle === 'ember') {
      // Rising fiery factory embers & warm glow along lower edge
      const eg = ctx.createLinearGradient(0, h * 0.65, 0, h);
      eg.addColorStop(0, 'rgba(255, 90, 20, 0)');
      eg.addColorStop(1, 'rgba(220, 48, 16, 0.36)');
      ctx.fillStyle = eg;
      ctx.fillRect(0, h * 0.65, w, h * 0.35);
      const er = mulberry32(9527);
      for (let i = 0; i < 48; i++) {
        const ex = er() * w;
        const ey = h * 0.35 + er() * h * 0.65;
        const r = 2 + er() * 4.5;
        ctx.save();
        ctx.fillStyle = i % 2 === 0 ? '#ff6a1a' : '#fde047';
        ctx.shadowColor = '#ff4500';
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 0.45 + er() * 0.5;
        ctx.beginPath();
        ctx.arc(ex, ey, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (fxStyle === 'empathy') {
      // Golden Empathy Silk Thread + Concentric Whistle Ripples connecting Ada & Emil
      if (fakeScene.actors.length >= 2) {
        const a0 = fakeScene.actors[0];
        const a1 = fakeScene.actors[1];
        const ax = a0.x + 60;
        const ay = a0.y - 230 * (a0.scale ?? 1) * 0.52;
        const bx = a1.x - 60;
        const by = a1.y - 230 * (a1.scale ?? 1) * 0.52;
        const mx = (ax + bx) * 0.5;
        const my = (ay + by) * 0.5 - 55;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Outer concentric golden soundwave rings around Ada's whistle
        for (const r of [65, 118, 175]) {
          ctx.strokeStyle = 'rgba(255, 214, 112, 0.28)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(ax, ay - 45, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Golden Empathy ribbon
        ctx.strokeStyle = 'rgba(255, 206, 98, 0.42)';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, bx, by);
        ctx.stroke();
        ctx.strokeStyle = '#fff9e6';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 6. Floating embers / light motes (like reference cover sparks)
    const pr = mulberry32(4411);
    for (let i = 0; i < 42; i++) {
      const px = pr() * w;
      const py = h * 0.25 + pr() * h * 0.72;
      const r = 1.5 + pr() * 3.5;
      ctx.save();
      ctx.fillStyle = i % 3 === 0 ? '#bae6fd' : '#fde68a';
      ctx.globalAlpha = 0.35 + pr() * 0.55;
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.8, r * 0.7, pr() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Soft dark gradient at top & bottom for crisp title legibility
    const topFade = ctx.createLinearGradient(0, 0, 0, h * 0.42);
    topFade.addColorStop(0, 'rgba(5, 6, 11, 0.92)');
    topFade.addColorStop(0.7, 'rgba(5, 6, 11, 0.55)');
    topFade.addColorStop(1, 'rgba(5, 6, 11, 0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, w, h * 0.42);

    // 8. Top-center 3-tier Typography Stack (Red Badge -> Bold Serif Main Title -> Quote Subtitle)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const badgeY = isVertical ? 125 : 96;
    const titleY = isVertical ? 225 : 188;
    const quoteY = isVertical ? 315 : 266;

    // 8a. Small Red Pill Badge (小标题)
    const badgeFontSize = isVertical ? 36 : 28;
    ctx.font = `700 ${badgeFontSize}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
    const badgeW = ctx.measureText(badge).width + (isVertical ? 56 : 44);
    const badgeH = isVertical ? 58 : 46;
    ctx.fillStyle = '#c81e1e';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(cx - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 8);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(badge, cx, badgeY + 1);

    // 8b. Bold Serif Main Title (主标题)
    const baseTitleSize = isVertical ? 124 : 104;
    const titleFontSize = title.length > 6 ? Math.round(baseTitleSize * 0.84) : baseTitleSize;
    ctx.font = `900 ${titleFontSize}px "Noto Serif SC", "Source Han Serif SC", SimSun, Georgia, serif`;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    const titleGrad = ctx.createLinearGradient(0, titleY - 60, 0, titleY + 60);
    titleGrad.addColorStop(0, '#ffffff');
    titleGrad.addColorStop(0.65, '#f6ebd4');
    titleGrad.addColorStop(1, '#dfc58e');
    ctx.fillStyle = titleGrad;
    ctx.fillText(title, cx, titleY);

    // 8c. Quote Subtitle (经典台词引语)
    const quoteFontSize = isVertical ? 38 : 30;
    ctx.font = `500 ${quoteFontSize}px "Noto Serif SC", SimSun, Georgia, serif`;
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(235, 224, 198, 0.92)';
    ctx.fillText(quote, cx, quoteY);

    ctx.restore();
  }, [width, height, isVertical, badge, title, quote, accent, rimLight, fxStyle, actors]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#07080e' }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </AbsoluteFill>
  );
};
