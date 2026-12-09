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
};

export function registerRig(id: string, renderer: RigRenderer): void {
  REGISTRY[id] = renderer;
}

export function drawActor(rc: RigContext): void {
  const fn = REGISTRY[rc.actor.rigId] ?? drawTemplateHero;
  const { ctx, actor, progress } = rc;
  const curX = actor.endX !== undefined ? actor.x + (actor.endX - actor.x) * progress : actor.x;
  const curY = actor.endY !== undefined ? actor.y + (actor.endY - actor.y) * progress : actor.y;
  ctx.save();
  ctx.translate(curX, curY);
  ctx.scale((actor.flipX ? -1 : 1) * (actor.scale ?? 1), actor.scale ?? 1);
  fn(rc);
  ctx.restore();
}
