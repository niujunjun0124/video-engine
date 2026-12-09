import type { SceneSpec, Storyboard } from '../types/storyboard';
import { clamp, easeOutBack } from './math';

export function drawOverlays(
  ctx: CanvasRenderingContext2D,
  story: Storyboard,
  scene: SceneSpec,
  frame: number
): void {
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
    const [before, after] = text.split(highlight);
    const wBefore = ctx.measureText(before).width;
    const wHigh = ctx.measureText(highlight).width;
    const wAfter = ctx.measureText(after).width;
    const totalW = wBefore + wHigh + wAfter;
    let cursorX = -totalW / 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5f7fa';
    ctx.fillText(before, cursorX, 0);
    cursorX += wBefore;

    ctx.save();
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 22;
    ctx.fillText(highlight, cursorX, 0);
    ctx.restore();
    cursorX += wHigh;

    ctx.fillStyle = '#f5f7fa';
    ctx.fillText(after, cursorX, 0);
  } else {
    ctx.fillStyle = '#f5f7fa';
    ctx.fillText(text, 0, 0);
  }

  ctx.restore();
}
