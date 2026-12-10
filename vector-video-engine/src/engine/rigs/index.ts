import type { ActorSpec, SceneSpec } from '../../types/storyboard';
import { drawIllidan } from './illidan';
import { drawMaiev } from './maiev';
import { drawArthas } from './arthas';
import { drawXera } from './xera';
import { drawTemplateHero } from './templateHero';
import { drawSylvanas } from './sylvanas';
import { drawSylvanasCloseup } from './sylvanasCloseup';
import { drawJailer } from './jailer';
import { drawLeo } from './leo';
import { drawEmma } from './emma';
import { drawIdvSupport } from './idvSupport';
import { drawAlva } from './alva';
import { drawLuca } from './luca';
import { drawHermitCast } from './hermitCast';
import { drawKelThuzad } from './kelthuzad';
import { drawKelThuzadCast } from './kelthuzadCast';
import { drawAda } from './ada';
import { drawEmil } from './emil';
import { drawAdaEmilSupport } from './adaEmilSupport';
import { drawPortraitHero } from './portraitHead';
import { drawGhost } from './ghost';
import { drawGhostCast } from './ghostCast';
import { drawMike } from './mike';
import { drawJoker } from './joker';
import { drawCircusCast } from './circusCast';

export { drawPortraitHead } from './portraitHead';
export type { PortraitHeadOptions } from './portraitHead';

export interface RigContext {
  ctx: CanvasRenderingContext2D;
  actor: ActorSpec;
  scene: SceneSpec;
  frame: number;
  localFrame: number;
  progress: number;
}

export type RigRenderer = (rc: RigContext) => void;

const REGISTRY: Record<string, RigRenderer> = {
  illidan: drawIllidan,
  maiev: drawMaiev,
  arthas: drawArthas,
  xera: drawXera,
  templateHero: drawTemplateHero,
  sylvanas: drawSylvanas,
  sylvanasCloseup: drawSylvanasCloseup,
  jailer: drawJailer,
  leo: drawLeo,
  emma: drawEmma,
  idvSupport: drawIdvSupport,
  alva: drawAlva,
  luca: drawLuca,
  hermitCast: drawHermitCast,
  kelthuzad: drawKelThuzad,
  kelthuzadCast: drawKelThuzadCast,
  ada: drawAda,
  emil: drawEmil,
  adaEmilSupport: drawAdaEmilSupport,
  portraitHero: drawPortraitHero,
  ghost: drawGhost,
  ghostCast: drawGhostCast,
  mike: drawMike,
  joker: drawJoker,
  circusCast: drawCircusCast,
};

export function registerRig(id: string, renderer: RigRenderer): void {
  REGISTRY[id] = renderer;
}

export function drawActor(rc: RigContext): void {
  const fn = REGISTRY[rc.actor.rigId] ?? drawTemplateHero;
  const { ctx, actor, progress } = rc;
  const curX = actor.endX !== undefined ? actor.x + (actor.endX - actor.x) * progress : actor.x;
  const curY = actor.endY !== undefined ? actor.y + (actor.endY - actor.y) * progress : actor.y;
  const baseAlpha = actor.fadeAlpha ?? 1;

  // Optional Ethan-style spirit/motion ghost trail
  if (actor.ghostTrail) {
    const offsets = [-34, -18];
    const alphas = [0.16, 0.3];
    for (let i = 0; i < offsets.length; i++) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * alphas[i];
      ctx.translate(curX + offsets[i], curY);
      ctx.scale((actor.flipX ? -1 : 1) * (actor.scale ?? 1), actor.scale ?? 1);
      fn(rc);
      ctx.restore();
    }
  }

  ctx.save();
  ctx.globalAlpha = baseAlpha;
  ctx.translate(curX, curY);
  ctx.scale((actor.flipX ? -1 : 1) * (actor.scale ?? 1), actor.scale ?? 1);
  fn(rc);
  ctx.restore();
}
