import type { Storyboard } from '../types/storyboard';
import { clamp, computeShake, easeOutCubic, lerp } from './math';
import { drawActor } from './rigs';
import { drawEnvironment, drawFilmFinish, drawVfxLayer } from './vfx';
import { drawOverlays } from './overlays';

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  story: Storyboard,
  frame: number
): void {
  const { width, height } = story;
  const scene =
    story.scenes.find((s) => frame >= s.startFrame && frame <= s.endFrame) ??
    story.scenes[story.scenes.length - 1];

  const duration = Math.max(1, scene.endFrame - scene.startFrame);
  const localFrame = Math.max(0, frame - scene.startFrame);
  const progress = clamp(localFrame / duration);

  // Camera zoom + beat-cut transition punch + offset framing + impact shake
  const isEthan = story.styleMode === 'ethanEditorial';
  const transition = scene.transition ?? 'flash';
  const transT = clamp(localFrame / 8);
  const cutPunch =
    transition === 'zoomSnap' && localFrame < 8
      ? (1 - transT) * (isEthan ? 0.08 : 0.14)
      : localFrame < 6 && !isEthan
        ? (1 - localFrame / 6) * 0.055
        : 0;
  const camScale =
    lerp(
      scene.camera?.startScale ?? 1.0,
      scene.camera?.endScale ?? 1.06,
      progress
    ) + cutPunch;
  const offX = lerp(
    scene.camera?.startOffsetX ?? scene.camera?.offsetX ?? 0,
    scene.camera?.endOffsetX ?? scene.camera?.offsetX ?? 0,
    progress
  );
  const offY = lerp(
    scene.camera?.startOffsetY ?? scene.camera?.offsetY ?? 0,
    scene.camera?.endOffsetY ?? scene.camera?.offsetY ?? 0,
    progress
  );
  const camRot = lerp(
    scene.camera?.startRotation ?? 0,
    scene.camera?.endRotation ?? 0,
    progress
  );
  const hh = scene.camera?.handheldShake ?? 0;
  const hhX = hh > 0 ? Math.sin(frame * 0.47) * hh + Math.cos(frame * 1.13) * hh * 0.45 : 0;
  const hhY = hh > 0 ? Math.cos(frame * 0.53) * hh + Math.sin(frame * 0.91) * hh * 0.45 : 0;
  const { dx, dy } = computeShake(
    frame,
    scene.camera?.shakeAtFrame,
    scene.camera?.shakeIntensity ?? 0
  );

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // Per-scene geometric wipe / iris / slash transition clip
  if (frame > 0 && localFrame < 8) {
    ctx.beginPath();
    if (transition === 'wipeLeft') {
      ctx.rect(width * (1 - easeOutCubic(transT)), 0, width, height);
    } else if (transition === 'wipeRight') {
      ctx.rect(0, 0, width * easeOutCubic(transT), height);
    } else if (transition === 'slashCut') {
      const p = easeOutCubic(transT);
      const xEdge = width * p;
      ctx.moveTo(0, 0);
      ctx.lineTo(xEdge + 220, 0);
      ctx.lineTo(xEdge - 220, height);
      ctx.lineTo(0, height);
      ctx.closePath();
    } else if (transition === 'irisOpen') {
      const r = easeOutCubic(transT) * Math.hypot(width, height) * 0.6;
      ctx.arc(width * 0.5, height * 0.5, r, 0, Math.PI * 2);
    } else {
      ctx.rect(0, 0, width, height);
    }
    ctx.clip();
  }

  ctx.save();
  ctx.translate(width * 0.5 + dx + hhX, height * 0.5 + dy + hhY);
  if (camRot !== 0) {
    ctx.rotate(camRot);
  }
  ctx.scale(camScale, camScale);
  ctx.translate(-width * 0.5 + offX, -height * 0.5 + offY);

  // Layer 1: Backdrop & Environment
  drawEnvironment(ctx, scene, width, height, localFrame);

  // Layer 2: Characters
  for (const actor of scene.actors) {
    drawActor({ ctx, actor, scene, frame, localFrame, progress });
  }

  // Layer 3: VFX & Impact
  drawVfxLayer(ctx, scene, width, height, frame, localFrame);

  ctx.restore();

  // Layer 4: Global Film Finish, Cut Transition Flash & Typography
  drawFilmFinish(ctx, width, height);
  if (frame > 0 && transition === 'whiteFlash' && localFrame === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  } else if (frame > 0 && localFrame < 4 && (!isEthan || transition === 'whiteFlash')) {
    ctx.fillStyle = transition === 'whiteFlash' ? '#ffffff' : scene.theme.accentGlow;
    ctx.globalAlpha = (1 - localFrame / 4) * (transition === 'whiteFlash' ? 0.55 : 0.24);
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }
  drawOverlays(ctx, story, scene, frame);

  // Optional cinema fade-out at end of final scene
  if (scene.fadeOutFrames && scene.fadeOutFrames > 0) {
    const remaining = scene.endFrame - frame;
    if (remaining < scene.fadeOutFrames) {
      const fadeA = clamp(1 - remaining / scene.fadeOutFrames);
      ctx.fillStyle = '#03050a';
      ctx.globalAlpha = fadeA;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
  }

  ctx.restore();
}
