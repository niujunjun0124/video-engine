import type { SceneSpec, Storyboard } from '../types/storyboard';
import { clamp, easeOutBack, easeOutCubic } from './math';

function drawEditorialLeftOverlays(
  ctx: CanvasRenderingContext2D,
  story: Storyboard,
  scene: SceneSpec,
  frame: number
): void {
  const { width, height } = story;
  const layout = scene.subtitleLayout ?? 'editorialLeft';

  // 1. Top-Right Spatial-Temporal Chronicle Anchor (subtle, sleek serif)
  ctx.save();
  ctx.textAlign = 'right';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = 'rgba(225, 232, 242, 0.86)';
  ctx.font = '600 22px "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", Georgia, serif';
  ctx.fillText(story.seriesTitle, width - 64, 62);

  ctx.fillStyle = 'rgba(195, 206, 220, 0.72)';
  ctx.font = '500 20px "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", Georgia, serif';
  ctx.fillText(scene.chapterLabel, width - 64, 94);
  ctx.restore();

  // Active cue
  const activeCueObj = scene.subtitles?.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  const activeCue = activeCueObj ?? scene.subtitle;
  const cueStart = activeCueObj ? activeCueObj.startFrame : scene.startFrame;
  const localFrame = Math.max(0, frame - cueStart);
  const text = activeCue.text;
  const highlight = activeCue.highlight;

  // 2A. Diegetic Centered Gold Quote (Climax / Epilogue emotional peak)
  if (layout === 'diegeticCenter') {
    const parts = text.split('\n');
    const mainQuote = parts[0] ?? text;
    const subLine = parts[1] ?? '';
    const reveal = easeOutCubic(clamp(localFrame / 36));
    const subReveal = easeOutCubic(clamp((localFrame - 24) / 28));

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Main diegetic golden quote
    ctx.font = '700 68px "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", Georgia, serif';
    const qW = ctx.measureText(mainQuote).width;
    const g = ctx.createLinearGradient(0, height * 0.44 - 38, 0, height * 0.44 + 38);
    g.addColorStop(0, '#fff9e6');
    g.addColorStop(0.55, '#f6d482');
    g.addColorStop(1, '#c9973b');

    ctx.save();
    // Clip reveal left-to-right like golden ink writing in the air
    ctx.beginPath();
    ctx.rect(width * 0.5 - qW * 0.55, height * 0.34, qW * 1.1 * reveal, 200);
    ctx.clip();
    ctx.shadowColor = 'rgba(255, 206, 102, 0.75)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = g;
    ctx.fillText(mainQuote, width * 0.5, height * 0.44);
    ctx.restore();

    // Traveling golden spark orb at writing tip
    if (reveal > 0.02 && reveal < 0.99) {
      const orbX = width * 0.5 - qW * 0.5 + qW * reveal;
      const orbY = height * 0.44;
      const og = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, 44);
      og.addColorStop(0, 'rgba(255, 252, 230, 0.95)');
      og.addColorStop(0.35, 'rgba(255, 214, 110, 0.55)');
      og.addColorStop(1, 'rgba(255, 214, 110, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    if (subLine) {
      ctx.globalAlpha = subReveal;
      ctx.font = '600 36px "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", Georgia, serif';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#e8dec8';
      ctx.fillText(subLine, width * 0.5, height * 0.54 + (1 - subReveal) * 14);
    }
    ctx.restore();
    return;
  }

  // 2B. Asymmetric Left-Zone Editorial Typography (Ethan Signature Style)
  // Support explicit '\n' line breaks; otherwise split cleanly at comma/pause for 2-line rhythm
  let lines: string[] = [];
  if (text.includes('\n')) {
    lines = text.split('\n').filter(Boolean);
  } else {
    const breakMatch = text.match(/^(.{4,16}[，、：—])(.+)$/);
    if (breakMatch) {
      lines = [breakMatch[1], breakMatch[2]];
    } else {
      lines = [text];
    }
  }

  const baseSize = 46;
  const highSize = 62;
  const startX = 142;
  const startY = 212;
  const lineGap = 86;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  lines.forEach((line, lineIdx) => {
    const lineDelay = lineIdx * 16;
    const lineLocal = Math.max(0, localFrame - lineDelay);
    const lineAlpha = clamp(lineLocal / 14);
    const lineSlide = (1 - easeOutCubic(clamp(lineLocal / 16))) * 14;
    if (lineAlpha <= 0.001) return;

    const y = startY + lineIdx * lineGap + lineSlide;
    const segments: { str: string; isHigh: boolean }[] = [];

    if (highlight && line.includes(highlight)) {
      const splitParts = line.split(highlight);
      for (let i = 0; i < splitParts.length; i++) {
        if (splitParts[i]) segments.push({ str: splitParts[i], isHigh: false });
        if (i < splitParts.length - 1) segments.push({ str: highlight, isHigh: true });
      }
    } else {
      segments.push({ str: line, isHigh: false });
    }

    let cursorX = startX;
    for (const seg of segments) {
      if (seg.isHigh) {
        const popT = easeOutBack(clamp((lineLocal - 4) / 14));
        const curSize = Math.round(baseSize + (highSize - baseSize) * clamp(popT, 0.4, 1.08));
        ctx.save();
        ctx.globalAlpha = lineAlpha;
        ctx.font = `900 ${curSize}px "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", Georgia, serif`;
        const w = ctx.measureText(seg.str).width;
        const g = ctx.createLinearGradient(0, y - curSize, 0, y + 6);
        g.addColorStop(0, '#fff7db');
        g.addColorStop(0.55, '#f6cf70');
        g.addColorStop(1, '#c99438');

        ctx.shadowColor = 'rgba(246, 207, 112, 0.55)';
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = g;
        ctx.fillText(seg.str, cursorX, y + 4);
        ctx.restore();
        cursorX += w + 3;
      } else {
        ctx.save();
        ctx.globalAlpha = lineAlpha;
        ctx.font = `700 ${baseSize}px "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", Georgia, serif`;
        const w = ctx.measureText(seg.str).width;
        const g = ctx.createLinearGradient(0, y - baseSize, 0, y + 4);
        g.addColorStop(0, '#faf6ee');
        g.addColorStop(0.7, '#e2d2b0');
        g.addColorStop(1, '#baa274');

        ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = g;
        ctx.fillText(seg.str, cursorX, y);
        ctx.restore();
        cursorX += w + 2;
      }
    }
  });

  ctx.restore();
}

export function drawOverlays(
  ctx: CanvasRenderingContext2D,
  story: Storyboard,
  scene: SceneSpec,
  frame: number
): void {
  if (
    story.styleMode === 'ethanEditorial' ||
    scene.subtitleLayout === 'editorialLeft' ||
    scene.subtitleLayout === 'diegeticCenter'
  ) {
    drawEditorialLeftOverlays(ctx, story, scene, frame);
    return;
  }

  const { width, height } = story;
  const accent = scene.theme.accentGlow;

  // 1. Top-Right Chapter Badge
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#d4af37';
  ctx.font = '700 28px "Noto Serif SC", Georgia, serif';
  ctx.fillText(story.seriesTitle, width - 64, 72);

  ctx.fillStyle = 'rgba(235, 240, 248, 0.85)';
  ctx.font = '500 22px "Noto Serif SC", Georgia, serif';
  ctx.fillText(scene.chapterLabel, width - 64, 108);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width - 280, 124);
  ctx.lineTo(width - 64, 124);
  ctx.stroke();
  ctx.restore();

  // 2. Kinetic Bottom Subtitle with Highlight Keyword (supports timed cues)
  const activeCueObj = scene.subtitles?.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  const activeCue = activeCueObj ?? scene.subtitle;
  const cueStart = activeCueObj ? activeCueObj.startFrame : scene.startFrame;
  const localFrame = Math.max(0, frame - cueStart);
  const enter = easeOutBack(clamp(localFrame / 12));
  const text = activeCue.text;
  const highlight = activeCue.highlight;

  const fontSize = text.length > 28 ? 42 : text.length > 20 ? 48 : 54;
  ctx.save();
  ctx.translate(width * 0.5, height - 104 + (1 - enter) * 24);
  ctx.globalAlpha = clamp(localFrame / 8);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontSize}px "Noto Serif SC", Georgia, serif`;

  ctx.shadowColor = 'rgba(0,0,0,0.92)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;

  if (highlight && text.includes(highlight)) {
    const parts = text.split(highlight);
    const wHigh = ctx.measureText(highlight).width;
    const partWidths = parts.map((p) => ctx.measureText(p).width);
    const totalW =
      partWidths.reduce((sum, w) => sum + w, 0) + wHigh * (parts.length - 1);
    let cursorX = -totalW / 2;

    ctx.textAlign = 'left';
    for (let i = 0; i < parts.length; i++) {
      if (parts[i]) {
        ctx.fillStyle = '#f5f7fa';
        ctx.fillText(parts[i], cursorX, 0);
        cursorX += partWidths[i];
      }
      if (i < parts.length - 1) {
        ctx.save();
        ctx.fillStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 22;
        ctx.fillText(highlight, cursorX, 0);
        ctx.restore();
        cursorX += wHigh;
      }
    }
  } else {
    ctx.fillStyle = '#f5f7fa';
    ctx.fillText(text, 0, 0);
  }

  ctx.restore();
}
