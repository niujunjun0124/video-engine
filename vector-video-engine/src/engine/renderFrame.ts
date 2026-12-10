import type { ActorSpec, DepthLayer, SceneSpec, Storyboard } from '../types/storyboard';
import { clamp, computeShake, easeInOutCubic, easeOutCubic, lerp } from './math';
import { drawActor } from './rigs';
import { drawEnvironment, drawFilmFinish, drawVfxLayer } from './vfx';
import { drawOverlays } from './overlays';

const DEPTH_INDEX: Record<DepthLayer, number> = {
  far: 0,
  mid: 1,
  hero: 2,
  fg: 3,
};

const DEFAULT_PARALLAX: Record<DepthLayer, number> = {
  far: 0.25,
  mid: 0.62,
  hero: 1.0,
  fg: 1.42,
};

interface LayerCameraParams {
  width: number;
  height: number;
  camScale: number;
  offX: number;
  offY: number;
  camRot: number;
  dx: number;
  dy: number;
  hhX: number;
  hhY: number;
}

/**
 * Compute per-plane Gaussian blur (px) from camera.rackFocus or direct bgBlur/fgBlur shorthands.
 * Smoothly interpolates focus depth across Z planes using easeInOutCubic.
 */
function computePlaneBlurs(
  scene: SceneSpec,
  localFrame: number,
  progress: number
): Record<DepthLayer, number> {
  const cam = scene.camera;
  const blurs: Record<DepthLayer, number> = { far: 0, mid: 0, hero: 0, fg: 0 };

  if (cam?.rackFocus) {
    const rf = cam.rackFocus;
    const startIdx = DEPTH_INDEX[rf.startPlane];
    const endIdx = DEPTH_INDEX[rf.endPlane ?? rf.startPlane];
    const startOff = rf.startFrameOffset ?? 0;
    const dur = Math.max(1, rf.durationFrames ?? 24);
    const t = easeInOutCubic(clamp((localFrame - startOff) / dur));
    const focusZ = lerp(startIdx, endIdx, t);
    const maxBlur = rf.maxBlur ?? 11;

    (Object.keys(DEPTH_INDEX) as DepthLayer[]).forEach((layer) => {
      const dist = Math.abs(DEPTH_INDEX[layer] - focusZ);
      // 0 blur on focus plane, gentle blur at 1 plane away, full maxBlur at >=2 planes away
      blurs[layer] = dist < 0.01 ? 0 : Math.min(maxBlur, dist * maxBlur * 0.68);
    });
  }

  // Direct shorthand overrides (bgBlur affects far & mid; fgBlur affects fg)
  if (cam?.bgBlur !== undefined || cam?.endBgBlur !== undefined) {
    const bgB = lerp(cam.bgBlur ?? 0, cam.endBgBlur ?? cam.bgBlur ?? 0, progress);
    blurs.far = Math.max(blurs.far, bgB * 1.15);
    blurs.mid = Math.max(blurs.mid, bgB);
  }
  if (cam?.fgBlur !== undefined || cam?.endFgBlur !== undefined) {
    const fgB = lerp(cam.fgBlur ?? 0, cam.endFgBlur ?? cam.fgBlur ?? 0, progress);
    blurs.fg = Math.max(blurs.fg, fgB);
  }

  return blurs;
}

let dofCanvas: HTMLCanvasElement | null = null;
let dofCtx: CanvasRenderingContext2D | null = null;

function getDofBuffer(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  if (!dofCanvas) {
    dofCanvas = document.createElement('canvas');
    dofCtx = dofCanvas.getContext('2d');
  }
  if (!dofCtx) return null;
  if (dofCanvas.width !== w || dofCanvas.height !== h) {
    dofCanvas.width = w;
    dofCanvas.height = h;
  }
  return { canvas: dofCanvas, ctx: dofCtx };
}

/**
 * Render a blurred depth plane using a single half-resolution offscreen pass.
 * Prevents Chromium software Canvas2D from re-blurring hundreds of individual draw calls per frame (~20x faster).
 */
function renderBlurredPlane(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  blurPx: number,
  drawFn: (targetCtx: CanvasRenderingContext2D) => void
): void {
  const buf = getDofBuffer(Math.max(1, Math.round(width * 0.5)), Math.max(1, Math.round(height * 0.5)));
  if (!buf) {
    ctx.save();
    ctx.filter = `blur(${blurPx.toFixed(2)}px)`;
    drawFn(ctx);
    ctx.restore();
    return;
  }
  const { canvas, ctx: bctx } = buf;
  bctx.save();
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, canvas.width, canvas.height);
  bctx.scale(0.5, 0.5);
  drawFn(bctx);
  bctx.restore();

  ctx.save();
  ctx.filter = `blur(${(blurPx * 0.65).toFixed(2)}px)`;
  ctx.drawImage(canvas, 0, 0, width, height);
  ctx.restore();
}

/** Apply Z-plane camera transform with parallax scaling and optional blur edge-overscan. */
function applyPlaneTransform(
  ctx: CanvasRenderingContext2D,
  p: LayerCameraParams,
  mult: number,
  blurPx: number
): void {
  // Subtle overscan when blurred so Gaussian filter edges never pull dark vignette borders inward
  const blurOverscan = blurPx > 0.2 ? 1 + Math.min(0.08, blurPx * 0.0045) : 1;
  const planeScale = (1 + (p.camScale - 1) * mult) * blurOverscan;
  const planeOffX = p.offX * mult;
  const planeOffY = p.offY * mult;
  const planeShakeX = (p.dx + p.hhX) * mult;
  const planeShakeY = (p.dy + p.hhY) * mult;

  ctx.translate(p.width * 0.5 + planeShakeX, p.height * 0.5 + planeShakeY);
  if (p.camRot !== 0) {
    ctx.rotate(p.camRot * Math.min(1.15, 0.5 + mult * 0.5));
  }
  ctx.scale(planeScale, planeScale);
  ctx.translate(-p.width * 0.5 + planeOffX, -p.height * 0.5 + planeOffY);
}

function drawActorsOnLayer(
  ctx: CanvasRenderingContext2D,
  actors: ActorSpec[],
  scene: SceneSpec,
  frame: number,
  localFrame: number,
  progress: number,
  planeBlur: number
): void {
  for (const actor of actors) {
    const hasActorBlur = actor.blur !== undefined || actor.endBlur !== undefined;
    const actorBlur = hasActorBlur
      ? lerp(actor.blur ?? 0, actor.endBlur ?? actor.blur ?? 0, progress)
      : 0;

    if (hasActorBlur && Math.abs(actorBlur - planeBlur) > 0.2) {
      ctx.save();
      ctx.filter = actorBlur > 0.2 ? `blur(${actorBlur.toFixed(2)}px)` : 'none';
      drawActor({ ctx, actor, scene, frame, localFrame, progress });
      ctx.restore();
    } else {
      drawActor({ ctx, actor, scene, frame, localFrame, progress });
    }
  }
}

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
  const isPaintedLore = story.styleMode === 'paintedLore';
  const transition = scene.transition ?? (isPaintedLore ? 'zoomSnap' : 'flash');
  const transT = clamp(localFrame / 8);
  const cutPunch =
    transition === 'zoomSnap' && localFrame < 8
      ? (1 - transT) * (isEthan || isPaintedLore ? 0.045 : 0.14)
      : localFrame < 6 && !isEthan && !isPaintedLore
        ? (1 - localFrame / 6) * 0.055
        : 0;
  const camScale =
    lerp(
      scene.camera?.startScale ?? 1.0,
      scene.camera?.endScale ?? (isPaintedLore ? 1.04 : 1.06),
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

  const camParams: LayerCameraParams = {
    width,
    height,
    camScale,
    offX,
    offY,
    camRot,
    dx,
    dy,
    hhX,
    hhY,
  };

  const hasDepthActors = scene.actors.some((a) => a.depthLayer && a.depthLayer !== 'hero');
  const useParallax =
    scene.camera?.parallax === true ||
    (scene.camera?.parallax !== false &&
      (isPaintedLore || hasDepthActors || !!scene.camera?.rackFocus));
  const planeBlurs = computePlaneBlurs(scene, localFrame, progress);
  const hasAnyBlur =
    planeBlurs.far > 0.2 ||
    planeBlurs.mid > 0.2 ||
    planeBlurs.hero > 0.2 ||
    planeBlurs.fg > 0.2;

  const mults: Record<DepthLayer, number> = useParallax
    ? {
        far: scene.camera?.layerMultipliers?.far ?? DEFAULT_PARALLAX.far,
        mid: scene.camera?.layerMultipliers?.mid ?? DEFAULT_PARALLAX.mid,
        hero: scene.camera?.layerMultipliers?.hero ?? DEFAULT_PARALLAX.hero,
        fg: scene.camera?.layerMultipliers?.fg ?? DEFAULT_PARALLAX.fg,
      }
    : { far: 1, mid: 1, hero: 1, fg: 1 };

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

  if (!useParallax && !hasAnyBlur && !hasDepthActors) {
    // Fast-path: 100% legacy-identical single-plane rendering for older cel/ethan stories
    ctx.save();
    applyPlaneTransform(ctx, camParams, 1, 0);
    drawEnvironment(ctx, scene, width, height, localFrame);
    drawActorsOnLayer(ctx, scene.actors, scene, frame, localFrame, progress, 0);
    drawVfxLayer(ctx, scene, width, height, frame, localFrame);
    ctx.restore();
  } else {
    // 4-Layer Z-Axis Parallax + Animated Rack-Focus Depth-of-Field Pipeline
    const farActors = scene.actors.filter((a) => a.depthLayer === 'far');
    const midActors = scene.actors.filter((a) => a.depthLayer === 'mid');
    const heroActors = scene.actors.filter((a) => !a.depthLayer || a.depthLayer === 'hero');
    const fgActors = scene.actors.filter((a) => a.depthLayer === 'fg');

    // Plane 1: Environment backdrop (mid-plane parallax + single-pass offscreen bgBlur)
    if (planeBlurs.mid > 0.2) {
      renderBlurredPlane(ctx, width, height, planeBlurs.mid, (bctx) => {
        applyPlaneTransform(bctx, camParams, mults.mid, planeBlurs.mid);
        drawEnvironment(bctx, scene, width, height, localFrame);
      });
    } else {
      ctx.save();
      applyPlaneTransform(ctx, camParams, mults.mid, 0);
      drawEnvironment(ctx, scene, width, height, localFrame);
      ctx.restore();
    }

    // Optional Far-plane actors (distant silhouettes, armies, landmarks)
    if (farActors.length > 0) {
      ctx.save();
      applyPlaneTransform(ctx, camParams, mults.far, planeBlurs.far);
      drawActorsOnLayer(ctx, farActors, scene, frame, localFrame, progress, planeBlurs.far);
      ctx.restore();
    }

    // Optional Mid-plane actors (midground crowds, secondary props)
    if (midActors.length > 0) {
      ctx.save();
      applyPlaneTransform(ctx, camParams, mults.mid, planeBlurs.mid);
      drawActorsOnLayer(ctx, midActors, scene, frame, localFrame, progress, planeBlurs.mid);
      ctx.restore();
    }

    // Plane 2 & 3: Hero Stage Actors + Scene VFX (1.0x camera + heroBlur)
    ctx.save();
    applyPlaneTransform(ctx, camParams, mults.hero, planeBlurs.hero);
    drawActorsOnLayer(ctx, heroActors, scene, frame, localFrame, progress, planeBlurs.hero);
    drawVfxLayer(ctx, scene, width, height, frame, localFrame);
    ctx.restore();

    // Plane 4: Foreground Occluders (1.42x parallax + fgBlur: window frames, silhouettes, desks, hands)
    if (fgActors.length > 0) {
      ctx.save();
      applyPlaneTransform(ctx, camParams, mults.fg, planeBlurs.fg);
      drawActorsOnLayer(ctx, fgActors, scene, frame, localFrame, progress, planeBlurs.fg);
      ctx.restore();
    }
  }

  // Layer 5: Global Film Finish (Vignette + Optional Warm Micro-Grain), Cut Transition Flash & Overlays
  const vignetteStrength = scene.vignetteStrength ?? (isPaintedLore ? 0.56 : 0.68);
  const grainAlpha = scene.grainAlpha ?? (isPaintedLore ? 0.036 : 0);
  drawFilmFinish(ctx, width, height, vignetteStrength, grainAlpha, 7717 + scene.startFrame);

  if (frame > 0 && transition === 'whiteFlash' && localFrame === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  } else if (
    frame > 0 &&
    localFrame < 4 &&
    ((!isEthan && !isPaintedLore) || transition === 'whiteFlash')
  ) {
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
