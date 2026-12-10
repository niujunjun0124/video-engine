import type { RigContext } from './index';
import { INK_ESPRESSO, drawContinuousLimb, softPaintedCell } from '../cel';
import { drawPortraitHead } from './portraitHead';

/**
 * Call of Duty Supporting Cast Rigs (`rigId: 'ghostCast'`)
 * Variants:
 *  - 'shepherd': General Shepherd (tan military beret, weathered PortraitHead, .44 Magnum revolver)
 *  - 'roach': Sgt. Gary "Roach" Sanderson (TF141 olive helmet, tan goggles, tactical fleece)
 *  - 'roba': Manuel Roba (cartel boss, heavySquare jaw, dark shirt, gold chain, cigar)
 *  - 'tommyMask': Little brother Tommy wearing the spooky white Halloween skull mask
 */
export function drawGhostCast(rc: RigContext): void {
  const { ctx, actor, scene, frame, localFrame } = rc;
  const variant = actor.variant ?? 'shepherd';
  const pose = actor.pose ?? 'closeup';
  const p = actor.params ?? {};
  const isCloseup = pose === 'closeup';
  const breath = Math.sin(localFrame * 0.06 + 1.2) * 2;
  const yaw = typeof p.yaw === 'number' ? p.yaw : -0.22;

  ctx.save();

  if (variant === 'tommyMask') {
    softPaintedCell(
      ctx,
      (c) => {
        c.roundRect(-36, -24 + breath, 72, 92, 22);
      },
      {
        baseTop: '#8f2c2c',
        baseBottom: '#571919',
        outline: INK_ESPRESSO,
        lineWidth: 3,
      }
    );
    ctx.translate(0, -68 + breath);
    // Spooky white Halloween skull mask over chibi head
    softPaintedCell(
      ctx,
      (c) => {
        c.ellipse(0, 0, 56, 62, 0, 0, Math.PI * 2);
      },
      {
        baseTop: '#f5f2ea',
        baseBottom: '#d4cfc2',
        outline: INK_ESPRESSO,
        lineWidth: 3.4,
      }
    );
    ctx.fillStyle = INK_ESPRESSO;
    ctx.beginPath();
    ctx.ellipse(-20, -8, 12, 14, -0.15, 0, Math.PI * 2);
    ctx.ellipse(20, -8, 12, 14, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(7, 22);
    ctx.lineTo(-7, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, 36);
    ctx.lineTo(24, 36);
    for (const tx of [-14, -4, 6, 16]) {
      ctx.moveTo(tx, 30);
      ctx.lineTo(tx, 42);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (variant === 'shepherd') {
    // Bust / shoulders in tan-olive US Army General uniform
    if (isCloseup) {
      softPaintedCell(
        ctx,
        (c) => {
          c.moveTo(-200, 260);
          c.quadraticCurveTo(-180, 118, -64, 96);
          c.lineTo(64, 96);
          c.quadraticCurveTo(180, 118, 200, 260);
          c.closePath();
        },
        {
          baseTop: '#8c8369',
          baseMid: '#6d6650',
          baseBottom: '#474234',
          side: -1,
          shadowColor: '#14120d',
          shadowAlpha: 0.45,
          rim: scene.theme.rimLight,
          outline: INK_ESPRESSO,
          lineWidth: 3.5,
        }
      );

      // General's 3-star collar insignia
      ctx.fillStyle = '#e8c872';
      for (const sx of [-42, -32, -22]) {
        ctx.beginPath();
        ctx.arc(sx, 122, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.translate(0, -18 + breath * 0.5);
    } else {
      drawContinuousLimb(ctx, -22, 46, -24, 114, -26, 180, 28, 24, 19, {
        baseTop: '#6b644f',
        baseBottom: '#423d30',
      });
      drawContinuousLimb(ctx, 22, 46, 24, 114, 26, 180, 28, 24, 19, {
        baseTop: '#6b644f',
        baseBottom: '#423d30',
      });
      softPaintedCell(
        ctx,
        (c) => {
          c.moveTo(-54, -80 + breath);
          c.lineTo(54, -80 + breath);
          c.lineTo(44, 54 + breath * 0.4);
          c.lineTo(-44, 54 + breath * 0.4);
          c.closePath();
        },
        {
          baseTop: '#8c8369',
          baseBottom: '#524c3c',
          outline: INK_ESPRESSO,
          lineWidth: 3.2,
        }
      );
      drawContinuousLimb(ctx, -50, -68 + breath, -66, -12 + breath, -56, 46 + breath, 24, 20, 16, {
        baseTop: '#847b62',
        baseBottom: '#524c3c',
      });
      drawContinuousLimb(ctx, 50, -68 + breath, 88, -56 + breath, 128, -62 + breath, 24, 20, 16, {
        baseTop: '#847b62',
        baseBottom: '#524c3c',
      });
      // Gleaming silver .44 Magnum revolver aimed forward
      ctx.save();
      ctx.translate(132, -66 + breath);
      ctx.fillStyle = '#cfd6de';
      ctx.strokeStyle = INK_ESPRESSO;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-8, -10, 56, 12, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5c3c24';
      ctx.beginPath();
      ctx.roundRect(-14, 0, 14, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.translate(0, -140 + breath);
    }

    const headScale = isCloseup ? 1.36 : 0.64;
    drawPortraitHead(ctx, {
      scale: headScale,
      jawShape: 'heavySquare',
      yaw,
      ageFactor: 0.78,
      expression: 'smirk',
      skinBase: '#d4a688',
      hairColor: '#989ca2',
      hairStyle: 'shortSwept',
      beardStyle: 'stubble',
      capColor: '#6b6149',
      mouthOpen: typeof p.mouthOpen === 'number' ? p.mouthOpen : 0.25,
      warmBounceColor: scene.theme.accentGlow,
      warmBounceIntensity: 0.5,
      frame,
      seed: 2016,
    });
    ctx.restore();
    return;
  }

  if (variant === 'roba') {
    if (isCloseup) {
      softPaintedCell(
        ctx,
        (c) => {
          c.moveTo(-195, 255);
          c.quadraticCurveTo(-175, 118, -62, 96);
          c.lineTo(62, 96);
          c.quadraticCurveTo(175, 118, 195, 255);
          c.closePath();
        },
        {
          baseTop: '#6e1d1e',
          baseBottom: '#3b0e10',
          outline: INK_ESPRESSO,
          lineWidth: 3.5,
        }
      );
      ctx.translate(0, -18 + breath * 0.5);
    } else {
      ctx.translate(0, -140 + breath);
    }
    drawPortraitHead(ctx, {
      scale: isCloseup ? 1.36 : 0.64,
      jawShape: 'heavySquare',
      yaw,
      ageFactor: 0.55,
      expression: 'smirk',
      skinBase: '#c9936e',
      hairColor: '#1b1614',
      hairStyle: 'shortSwept',
      beardStyle: 'shortBeard',
      warmBounceColor: scene.theme.accentGlow,
      warmBounceIntensity: 0.5,
      frame,
      seed: 808,
    });
    ctx.restore();
    return;
  }

  // 'roach': Gary "Roach" Sanderson (TF141 olive helmet + tan goggles)
  if (isCloseup) {
    softPaintedCell(
      ctx,
      (c) => {
        c.moveTo(-190, 255);
        c.quadraticCurveTo(-170, 118, -60, 96);
        c.lineTo(60, 96);
        c.quadraticCurveTo(170, 118, 190, 255);
        c.closePath();
      },
      {
        baseTop: '#6c7560',
        baseBottom: '#404738',
        outline: INK_ESPRESSO,
        lineWidth: 3.4,
      }
    );
    ctx.translate(0, -18 + breath * 0.5);
  } else {
    ctx.translate(0, -140 + breath);
  }

  const s = isCloseup ? 1.32 : 0.62;
  drawPortraitHead(ctx, {
    scale: s,
    jawShape: 'sharpV',
    yaw,
    ageFactor: 0.14,
    expression: 'stoic',
    hairStyle: 'none',
    warmBounceColor: scene.theme.accentGlow,
    warmBounceIntensity: 0.4,
    frame,
    seed: 142,
  });

  // Olive tactical MICH helmet + tan goggles on forehead
  ctx.save();
  ctx.scale(s, s);
  softPaintedCell(
    ctx,
    (c) => {
      c.moveTo(-70, -34);
      c.quadraticCurveTo(-76, -112, 0, -114);
      c.quadraticCurveTo(76, -112, 70, -34);
      c.quadraticCurveTo(0, -48, -70, -34);
      c.closePath();
    },
    {
      baseTop: '#5c664e',
      baseBottom: '#373e2e',
      outline: INK_ESPRESSO,
      lineWidth: 3.2,
    }
  );
  // Forehead tactical goggles
  softPaintedCell(
    ctx,
    (c) => {
      c.roundRect(-48, -66, 96, 26, 8);
    },
    {
      baseTop: '#c2b494',
      baseBottom: '#8c7e62',
      outline: INK_ESPRESSO,
      lineWidth: 2.4,
    }
  );
  ctx.fillStyle = '#252c36';
  ctx.beginPath();
  ctx.roundRect(-40, -61, 36, 16, 4);
  ctx.roundRect(4, -61, 36, 16, 4);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}
