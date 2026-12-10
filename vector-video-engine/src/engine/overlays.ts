import type {
  ArchiveCardSpec,
  EraBadgeSpec,
  PointerCalloutSpec,
  SceneSpec,
  SpeechBubbleSpec,
  StickerTagSpec,
  Storyboard,
} from '../types/storyboard';
import { INK_ESPRESSO } from './cel';
import { clamp, easeOutBack, easeOutCubic, lerp } from './math';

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

// ============================================================================
// Painted-Lore Diegetic Storytelling UI Suite
// (Era Badges, Tilted Sticker Tags, Hand-Drawn Arrows, Parchment/Dark/Comic Bubbles, Archive Cards)
// ============================================================================

function wrapBubbleText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const rawLines = text.split('\n');
  const out: string[] = [];
  for (const raw of rawLines) {
    if (!raw) continue;
    // Support both space-delimited English and CJK character wrapping
    const hasSpaces = raw.includes(' ');
    const tokens = hasSpaces ? raw.split(' ') : Array.from(raw);
    let cur = '';
    for (const tok of tokens) {
      const next = cur ? (hasSpaces ? `${cur} ${tok}` : `${cur}${tok}`) : tok;
      if (ctx.measureText(next).width > maxWidth && cur) {
        out.push(cur);
        cur = tok;
      } else {
        cur = next;
      }
    }
    if (cur) out.push(cur);
  }
  return out.length > 0 ? out : [text];
}

function drawEraBadge(
  ctx: CanvasRenderingContext2D,
  width: number,
  badge: EraBadgeSpec,
  localFrame: number
): void {
  const alpha = clamp(localFrame / 10);
  const slide = (1 - easeOutCubic(clamp(localFrame / 14))) * 12;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '700 22px "Cinzel", "Noto Serif SC", Georgia, serif';
  const tw = ctx.measureText(badge.text).width;
  const padX = 24;
  const boxW = tw + padX * 2;
  const boxH = 44;
  const x = badge.position === 'topLeft' ? 48 : width - boxW - 48;
  const y = 38 - slide;

  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(20, 18, 18, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 8);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(232, 214, 178, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#f3ead8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.text, x + boxW * 0.5, y + boxH * 0.5 + 1);
  ctx.restore();
}

function drawStickerTag(
  ctx: CanvasRenderingContext2D,
  tag: StickerTagSpec,
  frame: number,
  sceneStartFrame: number
): void {
  const start = tag.startFrame ?? sceneStartFrame;
  const end = tag.endFrame ?? Number.MAX_SAFE_INTEGER;
  if (frame < start || frame > end) return;

  const lf = frame - start;
  const pop = easeOutBack(clamp(lf / 11));
  const alpha = clamp(lf / 6);
  const angle = ((tag.angleDeg ?? -3.5) * Math.PI) / 180;
  const tone = tag.tone ?? 'paper';

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(tag.x, tag.y);
  ctx.rotate(angle);
  ctx.scale(pop, pop);

  ctx.font = '800 32px "Montserrat", "Noto Sans SC", system-ui, sans-serif';
  const titleW = ctx.measureText(tag.title).width;
  let subW = 0;
  if (tag.subtitle) {
    ctx.font = '600 18px "Montserrat", "Noto Sans SC", system-ui, sans-serif';
    subW = ctx.measureText(tag.subtitle).width;
  }
  const boxW = Math.max(titleW, subW) + 46;
  const boxH = tag.subtitle ? 84 : 58;

  // Hard + soft editorial sticker drop shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 6;

  const bg = ctx.createLinearGradient(0, -boxH * 0.5, 0, boxH * 0.5);
  if (tone === 'parchment') {
    bg.addColorStop(0, '#f4e8ce');
    bg.addColorStop(1, '#dfd0ab');
  } else if (tone === 'darkGold') {
    bg.addColorStop(0, '#221c18');
    bg.addColorStop(1, '#120f0d');
  } else {
    bg.addColorStop(0, '#faf7f0');
    bg.addColorStop(1, '#e8e2d5');
  }

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, 10);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = tone === 'darkGold' ? '#d8b464' : INK_ESPRESSO;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = tone === 'darkGold' ? '#f7e5bc' : INK_ESPRESSO;
  ctx.font = '800 32px "Montserrat", "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText(tag.title, 0, tag.subtitle ? -11 : 1);

  if (tag.subtitle) {
    ctx.fillStyle = tone === 'darkGold' ? 'rgba(235, 218, 180, 0.78)' : '#4a3f38';
    ctx.font = '600 18px "Montserrat", "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText(tag.subtitle, 0, 21);
  }

  ctx.restore();
}

function drawPointerCallout(
  ctx: CanvasRenderingContext2D,
  callout: PointerCalloutSpec,
  frame: number,
  sceneStartFrame: number
): void {
  const start = callout.startFrame ?? sceneStartFrame;
  const end = callout.endFrame ?? Number.MAX_SAFE_INTEGER;
  if (frame < start || frame > end) return;

  const lf = frame - start;
  const textPop = easeOutBack(clamp(lf / 10));
  const textAlpha = clamp(lf / 6);
  const drawFrames = Math.max(4, callout.drawFrames ?? 14);
  const arrowT = easeOutCubic(clamp((lf - 4) / drawFrames));
  const col = callout.color ?? '#faf5e8';

  // 1. Floating uppercase callout text + optional witty subtext
  ctx.save();
  ctx.globalAlpha = textAlpha;
  ctx.translate(callout.x, callout.y);
  ctx.scale(textPop, textPop);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 34px "Montserrat", "Noto Sans SC", system-ui, sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK_ESPRESSO;
  ctx.lineWidth = 7;
  ctx.strokeText(callout.text, 0, 0);
  ctx.fillStyle = col;
  ctx.fillText(callout.text, 0, 0);

  if (callout.subtext) {
    ctx.font = 'italic 700 20px "Noto Serif SC", Georgia, serif';
    ctx.lineWidth = 5;
    ctx.strokeText(callout.subtext, 0, 30);
    ctx.fillStyle = '#e8cfa0';
    ctx.fillText(callout.subtext, 0, 30);
  }
  ctx.restore();

  // 2. Progressively drawn hand-drawn curved Bezier arrow from text toward target
  if (arrowT <= 0.01) return;
  const startX = callout.x;
  const startY = callout.y + (callout.subtext ? 46 : 26);
  const endX = callout.tipX;
  const endY = callout.tipY;
  const midX = (startX + endX) * 0.5;
  const midY = (startY + endY) * 0.5;
  const dx = endX - startX;
  const dy = endY - startY;
  const len = Math.hypot(dx, dy) || 1;
  const bend = callout.curveBend ?? Math.min(85, len * 0.28);
  const ctrlX = midX - (dy / len) * bend;
  const ctrlY = midY + (dx / len) * bend;

  const segs = 22;
  const maxStep = Math.max(1, Math.floor(segs * arrowT));

  const buildCurve = (c: CanvasRenderingContext2D) => {
    c.moveTo(startX, startY);
    for (let i = 1; i <= maxStep; i++) {
      const t = (i / segs) * arrowT;
      const mt = 1 - t;
      const px = mt * mt * startX + 2 * mt * t * ctrlX + t * t * endX;
      const py = mt * mt * startY + 2 * mt * t * ctrlY + t * t * endY;
      c.lineTo(px, py);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Crisp dark espresso backing stroke for universal contrast
  ctx.beginPath();
  buildCurve(ctx);
  ctx.strokeStyle = INK_ESPRESSO;
  ctx.lineWidth = 7.5;
  ctx.stroke();

  ctx.beginPath();
  buildCurve(ctx);
  ctx.strokeStyle = col;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Draw crisp 2-stroke arrowhead as stroke approaches completion
  if (arrowT > 0.72) {
    const headAlpha = clamp((arrowT - 0.72) / 0.28);
    const t = arrowT;
    const mt = 1 - t;
    const tipX = mt * mt * startX + 2 * mt * t * ctrlX + t * t * endX;
    const tipY = mt * mt * startY + 2 * mt * t * ctrlY + t * t * endY;
    const tx = 2 * mt * (ctrlX - startX) + 2 * t * (endX - ctrlX);
    const ty = 2 * mt * (ctrlY - startY) + 2 * t * (endY - ctrlY);
    const ang = Math.atan2(ty, tx);
    const headLen = 18;

    ctx.globalAlpha = headAlpha;
    const buildHead = (c: CanvasRenderingContext2D) => {
      c.moveTo(tipX - Math.cos(ang - 0.52) * headLen, tipY - Math.sin(ang - 0.52) * headLen);
      c.lineTo(tipX, tipY);
      c.lineTo(tipX - Math.cos(ang + 0.52) * headLen, tipY - Math.sin(ang + 0.52) * headLen);
    };
    ctx.beginPath();
    buildHead(ctx);
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 7.5;
    ctx.stroke();

    ctx.beginPath();
    buildHead(ctx);
    ctx.strokeStyle = col;
    ctx.lineWidth = 3.6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  bubble: SpeechBubbleSpec,
  frame: number,
  sceneStartFrame: number
): void {
  const start = bubble.startFrame ?? sceneStartFrame;
  const end = bubble.endFrame ?? Number.MAX_SAFE_INTEGER;
  if (frame < start || frame > end) return;

  const lf = frame - start;
  const pop = easeOutBack(clamp(lf / 11));
  const alpha = clamp(lf / 6);
  const variant = bubble.variant ?? 'parchment';
  const kind = bubble.kind ?? 'speech';
  const maxW = bubble.maxWidth ?? 440;

  ctx.save();
  ctx.font = '700 28px "Noto Sans SC", "Montserrat", system-ui, sans-serif';
  const lines = wrapBubbleText(ctx, bubble.text, maxW - 56);
  const lineH = 38;
  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const boxW = Math.min(maxW, Math.max(150, textW + 60));
  const boxH = lines.length * lineH + 34;

  // Elastic scale anchored toward speaker tail if present
  const anchorX = bubble.tailX ?? bubble.x;
  const anchorY = bubble.tailY ?? bubble.y + boxH * 0.5;
  ctx.globalAlpha = alpha;
  ctx.translate(anchorX, anchorY);
  ctx.scale(pop, pop);
  ctx.translate(bubble.x - anchorX, bubble.y - anchorY);

  const bx = -boxW * 0.5;
  const by = -boxH * 0.5;
  const r = Math.min(26, boxH * 0.42);

  // Palette per bubble variant
  const fillTop =
    variant === 'cinematicDark'
      ? 'rgba(18, 20, 28, 0.88)'
      : variant === 'parchment'
        ? '#f3e7cb'
        : '#fdfcf9';
  const fillBot =
    variant === 'cinematicDark'
      ? 'rgba(10, 12, 18, 0.92)'
      : variant === 'parchment'
        ? '#dfd0ab'
        : '#e8e5df';
  const strokeCol = variant === 'cinematicDark' ? '#d4af37' : INK_ESPRESSO;
  const textCol = variant === 'cinematicDark' ? '#f5ecd8' : INK_ESPRESSO;

  const bg = ctx.createLinearGradient(0, by, 0, by + boxH);
  bg.addColorStop(0, fillTop);
  bg.addColorStop(1, fillBot);

  // Thought bubble graduated circular dots OR sharp speech tail
  if (bubble.tailX !== undefined && bubble.tailY !== undefined) {
    const relTx = bubble.tailX - bubble.x;
    const relTy = bubble.tailY - bubble.y;

    if (kind === 'thought') {
      for (const [frac, rad] of [
        [0.42, 11],
        [0.68, 7.5],
        [0.88, 4.5],
      ]) {
        const dx = lerp(0, relTx, frac);
        const dy = lerp(0, relTy, frac);
        ctx.fillStyle = fillTop;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = variant === 'cinematicDark' ? 2 : 2.8;
        ctx.beginPath();
        ctx.arc(dx, dy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Sharp tapered pointer triangle merged behind pill
      const edgeX = clamp(relTx, bx + 32, bx + boxW - 32);
      const isBelow = relTy >= 0;
      const baseY = isBelow ? by + boxH - 4 : by + 4;
      ctx.save();
      ctx.fillStyle = fillBot;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = variant === 'cinematicDark' ? 2.2 : 3.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(edgeX - 16, baseY);
      ctx.lineTo(relTx, relTy);
      ctx.lineTo(edgeX + 16, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Main bubble pill body
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, r);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = variant === 'cinematicDark' ? 2.2 : 3.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, r);
  ctx.stroke();

  // Subtle parchment inner hairline frame
  if (variant === 'parchment') {
    ctx.strokeStyle = 'rgba(122, 76, 54, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx + 5, by + 5, boxW - 10, boxH - 10, Math.max(4, r - 4));
    ctx.stroke();
  }

  // Mask tail seam cleanly inside pill
  if (kind === 'speech' && bubble.tailX !== undefined && bubble.tailY !== undefined) {
    const relTx = bubble.tailX - bubble.x;
    const relTy = bubble.tailY - bubble.y;
    const edgeX = clamp(relTx, bx + 32, bx + boxW - 32);
    const isBelow = relTy >= 0;
    ctx.fillStyle = isBelow ? fillBot : fillTop;
    ctx.fillRect(edgeX - 14, isBelow ? by + boxH - 8 : by + 2, 28, 7);
  }

  // Bubble copy
  ctx.fillStyle = textCol;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = -((lines.length - 1) * lineH) * 0.5 + 1;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 0, startY + idx * lineH);
  });

  ctx.restore();
}

function drawArchiveCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  card: ArchiveCardSpec,
  frame: number,
  sceneStartFrame: number,
  sceneEndFrame: number
): void {
  const lf = Math.max(0, frame - sceneStartFrame);
  const progress = clamp(lf / Math.max(1, sceneEndFrame - sceneStartFrame));

  if (card.kind === 'chapterCard') {
    const alpha = clamp(lf / 18);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const accent = card.accentColor ?? '#d4af37';

    if (card.subtitle) {
      ctx.fillStyle = accent;
      ctx.font = '700 28px "Cinzel", "Noto Serif SC", Georgia, serif';
      ctx.fillText(card.subtitle.toUpperCase(), width * 0.5, height * 0.43);
    }

    // Minimalist horizontal gold divider
    const lineW = 240 * easeOutCubic(clamp(lf / 24));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.5 - lineW, height * 0.485);
    ctx.lineTo(width * 0.5 + lineW, height * 0.485);
    ctx.stroke();

    if (card.title) {
      ctx.fillStyle = '#f5efe2';
      ctx.font = '700 72px "Noto Serif SC", "Cinzel", Georgia, serif';
      ctx.fillText(card.title, width * 0.5, height * 0.56);
    }
    ctx.restore();
    return;
  }

  if (card.kind === 'yearTicker') {
    const sY = card.startYear ?? 1500;
    const eY = card.endYear ?? 1600;
    const curYear = Math.round(lerp(sY, eY, easeOutCubic(progress)));
    const cx = card.x ?? width * 0.5;
    const cy = card.y ?? height * 0.22;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 74px "Cinzel", "Noto Serif SC", Georgia, serif';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 10;
    ctx.strokeText(String(curYear), cx, cy);
    const g = ctx.createLinearGradient(0, cy - 36, 0, cy + 36);
    g.addColorStop(0, '#fff5d2');
    g.addColorStop(0.6, '#f2c15a');
    g.addColorStop(1, '#b88228');
    ctx.fillStyle = g;
    ctx.fillText(String(curYear), cx, cy);
    ctx.restore();
    return;
  }

  if (card.kind === 'parchmentList') {
    const items = card.items ?? [];
    const cx = card.x ?? width * 0.5;
    const cy = card.y ?? height * 0.5;
    const cardW = 760;
    const cardH = Math.max(320, 140 + items.length * 116);
    const pop = easeOutCubic(clamp(lf / 14));

    ctx.save();
    ctx.translate(cx, cy + (1 - pop) * 28);
    ctx.globalAlpha = pop;

    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    const pg = ctx.createLinearGradient(0, -cardH * 0.5, 0, cardH * 0.5);
    pg.addColorStop(0, '#efe1be');
    pg.addColorStop(1, '#d8c393');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 12);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = '#5c3c22';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    if (card.title) {
      ctx.fillStyle = '#5c2c18';
      ctx.textAlign = 'center';
      ctx.font = '700 26px "Cinzel", "Noto Serif SC", Georgia, serif';
      ctx.fillText(card.title, 0, -cardH * 0.5 + 48);
    }

    items.forEach((item, idx) => {
      const iy = -cardH * 0.5 + 125 + idx * 114;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#24160e';
      ctx.font = '800 42px "Noto Serif SC", Georgia, serif';
      const labelW = ctx.measureText(item.label).width;
      ctx.fillText(item.label, -cardW * 0.5 + 84, iy);

      if (item.sublabel) {
        ctx.fillStyle = '#63462e';
        ctx.font = 'italic 600 24px "Noto Serif SC", Georgia, serif';
        ctx.fillText(item.sublabel, -cardW * 0.5 + 86, iy + 34);
      }

      if (item.crossedOut) {
        const crossStart = item.crossAtFrame ?? sceneStartFrame + 16;
        const ct = easeOutCubic(clamp((frame - crossStart) / 14));
        if (ct > 0.01) {
          ctx.strokeStyle = '#9e1b1b';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-cardW * 0.5 + 72, iy - 6);
          ctx.lineTo(-cardW * 0.5 + 72 + (labelW + 30) * ct, iy - 12);
          ctx.stroke();
        }
      }
    });

    ctx.restore();
  }
}

function drawDiegeticSuite(
  ctx: CanvasRenderingContext2D,
  story: Storyboard,
  scene: SceneSpec,
  frame: number
): void {
  const localFrame = Math.max(0, frame - scene.startFrame);
  if (scene.archiveCard) {
    drawArchiveCard(
      ctx,
      story.width,
      story.height,
      scene.archiveCard,
      frame,
      scene.startFrame,
      scene.endFrame
    );
  }
  if (scene.eraBadge) {
    drawEraBadge(ctx, story.width, scene.eraBadge, localFrame);
  }
  if (scene.stickerTags) {
    for (const tag of scene.stickerTags) {
      drawStickerTag(ctx, tag, frame, scene.startFrame);
    }
  }
  if (scene.pointerCallouts) {
    for (const callout of scene.pointerCallouts) {
      drawPointerCallout(ctx, callout, frame, scene.startFrame);
    }
  }
  if (scene.speechBubbles) {
    for (const bubble of scene.speechBubbles) {
      drawSpeechBubble(ctx, bubble, frame, scene.startFrame);
    }
  }
}

export function drawOverlays(
  ctx: CanvasRenderingContext2D,
  story: Storyboard,
  scene: SceneSpec,
  frame: number
): void {
  // Always render any declared Diegetic Painted-Lore overlays (eraBadge, stickers, arrows, bubbles, archive cards)
  drawDiegeticSuite(ctx, story, scene, frame);

  if (scene.subtitleLayout === 'none') {
    return;
  }

  // In paintedLore mode without explicit editorial/bottomCenter subtitle override, show sleek minimal parchment caption only if subtitle text is non-empty
  if (story.styleMode === 'paintedLore' || scene.subtitleLayout === 'diegeticLore') {
    const activeCueObj = scene.subtitles?.find(
      (c) => frame >= c.startFrame && frame <= c.endFrame
    );
    const activeCue = activeCueObj ?? scene.subtitle;
    if (!activeCue?.text) return;

    const { width, height } = story;
    const cueStart = activeCueObj ? activeCueObj.startFrame : scene.startFrame;
    const lf = Math.max(0, frame - cueStart);
    const alpha = clamp(lf / 10);
    const slide = (1 - easeOutCubic(clamp(lf / 12))) * 10;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 38px "Noto Serif SC", Georgia, serif';
    const tw = ctx.measureText(activeCue.text).width;
    const pillW = tw + 56;
    const pillH = 62;
    const py = height - 86 + slide;

    ctx.fillStyle = 'rgba(16, 13, 12, 0.72)';
    ctx.beginPath();
    ctx.roundRect(width * 0.5 - pillW * 0.5, py - pillH * 0.5, pillW, pillH, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(218, 186, 122, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f5ecd8';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 10;
    ctx.fillText(activeCue.text, width * 0.5, py + 1);
    ctx.restore();
    return;
  }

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
