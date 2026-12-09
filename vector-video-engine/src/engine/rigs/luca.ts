import type { RigContext } from './index';
import { cel, limbEnd, limbPath, tone, boltPath } from '../cel';
import { mulberry32 } from '../math';

// 囚徒 · 卢卡·巴尔萨 (Luca Balsa)
// variant: 'apprentice' (shirt, waistcoat, brass goggles) | 'prisoner' (tattered long coat over striped
// convict shirt, iron shackles with broken chains, copper coil) | 'injured' (prisoner + head bandage + sparks)
// Reference: pale young man, messy brown hair in a loose low ponytail, asymmetrical bangs.

type ArmPose = [number, number, number, number];

const ARM_POSES: Record<string, ArmPose> = {
  idle: [0.1, 0.06, -0.08, 0.1],
  work: [0.5, 1.35, 0.4, 1.25],
  accuse: [-0.2, 0.25, 1.68, 1.62],
  run: [0, 0, 0, 0],
  walk: [0, 0, 0, 0],
  chained: [0.32, 0.75, -0.12, -0.55],
  drawChalk: [0.15, 0.3, 2.35, 2.6],
  electrocuted: [2.5, 2.9, -2.3, -2.7],
  reachOut: [0.15, 0.2, 1.35, 1.5],
  lookUp: [0.12, 0.1, -0.1, 0.05],
  bow: [0.25, 0.3, 0.2, 0.25],
  fallen: [1.9, 2.4, 1.2, 1.6],
  kneel: [0.4, 1.2, 0.3, 0.9],
  holdLetter: [0.12, 0.08, 0.7, 1.9],
};

export function drawLuca(rc: RigContext): void {
  const { ctx, actor, localFrame, scene } = rc;
  const variant = actor.variant ?? 'prisoner';
  const pose = actor.pose ?? 'idle';
  const rim = scene.theme.rimLight;
  const lf = localFrame;
  const prisoner = variant !== 'apprentice';
  const injured = variant === 'injured';

  const moving = pose === 'run' || pose === 'walk';
  const speed = pose === 'run' ? 0.34 : 0.18;
  const amp = pose === 'run' ? 0.75 : 0.38;
  const cyc = Math.sin(lf * speed);
  const shake = pose === 'electrocuted' ? Math.sin(lf * 2.3) * 5 : 0;
  const breath = Math.sin(lf * 0.1) * 2;
  const bob = moving ? -Math.abs(cyc) * (pose === 'run' ? 10 : 4) : 0;

  let arms = ARM_POSES[pose] ?? ARM_POSES.idle;
  if (moving) arms = [-cyc * amp, -cyc * amp + 0.5, cyc * amp, cyc * amp + 0.5];
  if (pose === 'drawChalk') {
    const s = Math.sin(lf * 0.25) * 0.25;
    arms = [arms[0], arms[1], arms[2] + s, arms[3] + s * 1.4];
  }

  const skin = injured ? '#e2d2c6' : '#efdccb';
  const hair = '#5b3a24';
  const coat = '#2c303d';
  const skinT = tone(skin, rim, -0.28);

  ctx.save();
  if (pose === 'fallen') {
    ctx.translate(-10, 128);
    ctx.rotate(-1.48);
  }
  ctx.translate(shake, bob);

  // Ground shadow
  if (pose !== 'fallen') {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 168 - bob, 70, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const kneel = pose === 'kneel';
  const lean = pose === 'accuse' ? 0.1 : pose === 'bow' ? 0.42 : pose === 'run' ? 0.16 : pose === 'drawChalk' ? 0.05 : 0;
  ctx.translate(0, kneel ? 84 : 0);

  // ---- Legs ----
  const trouser = tone(prisoner ? '#3a3d48' : '#2b2a33', rim);
  const trouserBack = tone(prisoner ? '#2a2c35' : '#1f1e26', rim);
  const drawLeg = (hx: number, a1: number, a2: number, t: typeof trouser, front: boolean) => {
    const [kx, ky] = limbEnd(hx, 4, a1, 80);
    const [fx, fy] = limbEnd(kx, ky, a2, 80);
    cel(ctx, limbPath(hx, 4, a1, 80, 28, 22), t, { split: hx + 4 });
    cel(ctx, limbPath(kx, ky, a2, 76, 22, 18), t, { split: kx + 3 });
    // Boot
    cel(ctx, (c) => c.roundRect(fx - 12, fy - 10, 34, 16, 6), tone('#1d1510', rim, -0.4), { split: fx + 6 });
    // Ankle shackle
    if (prisoner && front) {
      cel(ctx, (c) => c.roundRect(fx - 13, fy - 26, 26, 11, 3), tone('#5b6370', rim), { split: fx + 2, lineWidth: 2 });
    }
  };
  if (kneel) {
    drawLeg(-10, 0.2, -1.45, trouserBack, false);
    drawLeg(12, 1.45, 0.02, trouser, true);
  } else if (moving) {
    drawLeg(-10, -cyc * amp * 0.8, -cyc * amp * 0.8 - Math.max(0, cyc) * 0.7, trouserBack, false);
    drawLeg(12, cyc * amp * 0.8, cyc * amp * 0.8 - Math.max(0, -cyc) * 0.7, trouser, true);
  } else {
    drawLeg(-12, 0.05, 0.0, trouserBack, false);
    drawLeg(12, -0.05, 0.02, trouser, true);
  }

  // ---- Upper body (leans from hip) ----
  ctx.save();
  ctx.rotate(lean);
  const shY = -118 + breath;
  const shBack: [number, number] = [-34, shY];
  const shFront: [number, number] = [34, shY];

  const drawArm = (sh: [number, number], a1: number, a2: number, back: boolean) => {
    const [ex, ey] = limbEnd(sh[0], sh[1], a1, 60);
    const [hx, hy] = limbEnd(ex, ey, a2, 54);
    const sleeveBase = prisoner ? coat : '#e9e4da';
    const t = tone(back ? (prisoner ? '#1f222c' : '#c9c2b6') : sleeveBase, rim);
    cel(ctx, limbPath(sh[0], sh[1], a1, 60, 24, 20), t, { split: sh[0] + 5 });
    if (prisoner) {
      cel(ctx, limbPath(ex, ey, a2, 46, 20, 18), t, { split: ex + 4 });
    } else {
      // Rolled sleeve then bare forearm
      cel(ctx, limbPath(ex, ey, a2, 12, 24, 22), t, { split: ex + 4 });
      const [rx, ry] = limbEnd(ex, ey, a2, 10);
      cel(ctx, limbPath(rx, ry, a2, 40, 15, 13), skinT, { split: rx + 3 });
    }
    // Hand
    cel(ctx, (c) => c.ellipse(hx, hy, 9, 11, -a2, 0, Math.PI * 2), skinT, { split: hx + 2 });
    if (prisoner) {
      // Iron wrist shackle with broken chain links
      const [cx, cy] = limbEnd(ex, ey, a2, 42);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-a2);
      cel(ctx, (c) => c.roundRect(-13, -6, 26, 13, 3), tone('#5b6370', rim), { split: 2, lineWidth: 2 });
      ctx.strokeStyle = '#4a515c';
      ctx.lineWidth = 3;
      const sway = Math.sin(lf * 0.2 + (back ? 1 : 0)) * 0.4;
      ctx.rotate(sway);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 12 + i * 11, 4, 6.5, i % 2 ? 0 : Math.PI / 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    return [hx, hy] as [number, number];
  };

  // Back arm
  const backHand = drawArm(shBack, arms[0], arms[1], true);

  // Ponytail behind neck
  cel(
    ctx,
    (c) => {
      c.moveTo(-14, shY - 40);
      c.quadraticCurveTo(-30 - Math.sin(lf * 0.12) * 4, shY - 10, -22, shY + 22);
      c.quadraticCurveTo(-16, shY + 4, -4, shY - 34);
      c.closePath();
    },
    tone(hair, rim, -0.4),
    { split: -14 }
  );

  // Torso
  if (prisoner) {
    // Striped convict shirt
    cel(
      ctx,
      (c) => {
        c.moveTo(-34, shY);
        c.lineTo(34, shY);
        c.lineTo(30, 14);
        c.lineTo(-30, 14);
        c.closePath();
      },
      tone('#c9cdd4', rim, -0.3),
      { split: 6 }
    );
    ctx.save();
    ctx.beginPath();
    ctx.rect(-30, shY, 60, 132);
    ctx.clip();
    ctx.fillStyle = 'rgba(60,66,80,0.75)';
    for (let y = shY + 6; y < 14; y += 14) ctx.fillRect(-36, y, 72, 6);
    ctx.restore();
    // Copper wire coil around the waist
    ctx.strokeStyle = '#c87533';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -6 + i * 5, 32, 6, 0, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }
    ctx.strokeStyle = '#f2a65a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -6, 32, 6, 0, 0.3, 1.2);
    ctx.stroke();
    // Tattered long coat panels (open front)
    const flap = Math.sin(lf * 0.1) * 4 + (moving ? -cyc * 6 : 0);
    const coatT = tone(coat, rim);
    const tatter = (c: CanvasRenderingContext2D, x0: number, x1: number, hemX: number, dir: number) => {
      c.moveTo(x0, shY - 4);
      c.lineTo(x1, shY + 8);
      c.lineTo(x1 + dir * 4, 60);
      c.lineTo(hemX, 100 + flap);
      c.lineTo(hemX - dir * 10, 88 + flap);
      c.lineTo(hemX - dir * 20, 104 + flap);
      c.lineTo(hemX - dir * 32, 90 + flap);
      c.lineTo(x0 - dir * 12, 96 + flap);
      c.closePath();
    };
    cel(ctx, (c) => tatter(c, -38, -12, -14, 1), tone('#23262f', rim), { split: -20 });
    cel(ctx, (c) => tatter(c, 38, 12, 14, -1), coatT, { split: 24 });
    // Collar
    ctx.fillStyle = '#1a1c24';
    ctx.beginPath();
    ctx.moveTo(-26, shY - 6);
    ctx.lineTo(-10, shY + 22);
    ctx.lineTo(-4, shY - 4);
    ctx.moveTo(26, shY - 6);
    ctx.lineTo(10, shY + 22);
    ctx.lineTo(4, shY - 4);
    ctx.fill();
  } else {
    // White shirt + brown waistcoat + leather tool belt
    cel(
      ctx,
      (c) => {
        c.moveTo(-32, shY);
        c.lineTo(32, shY);
        c.lineTo(28, 14);
        c.lineTo(-28, 14);
        c.closePath();
      },
      tone('#ece7dd', rim, -0.25),
      { split: 6 }
    );
    cel(
      ctx,
      (c) => {
        c.moveTo(-28, shY + 8);
        c.lineTo(-8, shY + 8);
        c.lineTo(0, shY + 40);
        c.lineTo(8, shY + 8);
        c.lineTo(28, shY + 8);
        c.lineTo(26, 18);
        c.lineTo(-26, 18);
        c.closePath();
      },
      tone('#6b4a2e', rim),
      { split: 8 }
    );
    ctx.fillStyle = '#d4b46a';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(3, shY + 50 + i * 15, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    cel(ctx, (c) => c.roundRect(-30, 6, 60, 12, 3), tone('#3d2817', rim), { split: 6, lineWidth: 2 });
    // Hanging screwdriver & wrench on belt
    ctx.strokeStyle = '#9aa3b0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 18);
    ctx.lineTo(-20, 38);
    ctx.moveTo(18, 18);
    ctx.lineTo(22, 34);
    ctx.stroke();
  }

  // Head
  const headTilt = pose === 'lookUp' ? -0.28 : pose === 'bow' ? 0.2 : pose === 'chained' ? 0.22 : pose === 'electrocuted' ? Math.sin(lf * 1.7) * 0.15 : 0;
  ctx.save();
  ctx.translate(2, shY - 16);
  ctx.rotate(headTilt);
  cel(ctx, (c) => c.roundRect(-8, -8, 16, 18, 4), skinT, { split: 2 });
  ctx.translate(0, -28);
  // Hair back
  cel(
    ctx,
    (c) => {
      c.moveTo(-22, 8);
      c.quadraticCurveTo(-28, -28, 0, -30);
      c.quadraticCurveTo(26, -30, 24, 0);
      c.lineTo(20, 14);
      c.lineTo(-20, 18);
      c.closePath();
    },
    tone(hair, rim, -0.4),
    { split: 4 }
  );
  // Face (youthful, narrower jaw)
  cel(
    ctx,
    (c) => {
      c.moveTo(-16, -12);
      c.quadraticCurveTo(-18, 12, -2, 24);
      c.quadraticCurveTo(10, 26, 18, 12);
      c.quadraticCurveTo(22, -6, 16, -16);
      c.quadraticCurveTo(0, -22, -16, -12);
      c.closePath();
    },
    skinT,
    { split: 9 }
  );
  // Eyes (tired, intense)
  const wide = pose === 'electrocuted' || pose === 'accuse';
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-5, 0, 4.2, wide ? 3.6 : 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(11, 0, 4.2, wide ? 3.6 : 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a6b5c';
  ctx.beginPath();
  ctx.arc(-4, 0, 2.3, 0, Math.PI * 2);
  ctx.arc(12, 0, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0b0c10';
  ctx.beginPath();
  ctx.arc(-4, 0, 1.1, 0, Math.PI * 2);
  ctx.arc(12, 0, 1.1, 0, Math.PI * 2);
  ctx.fill();
  // Dark circles under eyes
  ctx.strokeStyle = 'rgba(90,70,90,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-5, 3, 4, 0.2, Math.PI - 0.2);
  ctx.arc(11, 3, 4, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Brows
  ctx.strokeStyle = '#3a2416';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (pose === 'accuse') {
    ctx.moveTo(-10, -8);
    ctx.lineTo(0, -4);
    ctx.moveTo(6, -4);
    ctx.lineTo(16, -8);
  } else {
    ctx.moveTo(-10, -6);
    ctx.lineTo(0, -7);
    ctx.moveTo(6, -7);
    ctx.lineTo(16, -5);
  }
  ctx.stroke();
  // Mouth
  ctx.strokeStyle = '#6b3a32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (pose === 'accuse' || pose === 'electrocuted') {
    ctx.ellipse(4, 14, 4, 3, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(0, 14);
    ctx.lineTo(8, 13);
  }
  ctx.stroke();
  // Asymmetrical bangs sweeping across one eye
  cel(
    ctx,
    (c) => {
      c.moveTo(-20, -6);
      c.quadraticCurveTo(-18, -26, 4, -26);
      c.quadraticCurveTo(24, -24, 22, -4);
      c.quadraticCurveTo(18, -12, 14, 4);
      c.quadraticCurveTo(10, -10, 4, -8);
      c.quadraticCurveTo(-4, -16, -10, -4);
      c.quadraticCurveTo(-14, -12, -20, -6);
      c.closePath();
    },
    tone(hair, rim, -0.35),
    { split: 6, lineWidth: 2 }
  );
  // Brass goggles (apprentice)
  if (!prisoner) {
    ctx.strokeStyle = '#3d2817';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.lineTo(24, -18);
    ctx.stroke();
    for (const gx of [-6, 12]) {
      cel(ctx, (c) => c.arc(gx, -20, 7, 0, Math.PI * 2), tone('#c9a24a', rim), { split: gx + 2, lineWidth: 2 });
      ctx.fillStyle = 'rgba(125, 211, 252, 0.6)';
      ctx.beginPath();
      ctx.arc(gx, -20, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Head bandage (injured)
  if (injured) {
    ctx.fillStyle = '#f1ede4';
    ctx.strokeStyle = '#07080d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.quadraticCurveTo(0, -22, 24, -12);
    ctx.lineTo(24, -4);
    ctx.quadraticCurveTo(0, -14, -22, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(14, -11, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Front arm
  const frontHand = drawArm(shFront, arms[2], arms[3], false);

  // Chain between wrists when chained
  if (pose === 'chained' && prisoner) {
    ctx.strokeStyle = '#5b6370';
    ctx.lineWidth = 3;
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = backHand[0] + (frontHand[0] - backHand[0]) * t;
      const y = backHand[1] + (frontHand[1] - backHand[1]) * t + Math.sin(t * Math.PI) * 18;
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 6, i % 2 ? 0 : Math.PI / 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Chalk in hand
  if (pose === 'drawChalk') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(frontHand[0] - 2, frontHand[1] - 12, 4, 12);
  }

  // Invitation letter
  if (pose === 'holdLetter') {
    ctx.save();
    ctx.translate(frontHand[0] + 4, frontHand[1] - 10);
    ctx.rotate(-0.2);
    cel(ctx, (c) => c.rect(-18, -14, 36, 24), tone('#e8dcc0', rim, -0.25), { split: 6, lineWidth: 2 });
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(0, -2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tinkering device (apprentice work pose): glowing vacuum bulb
  if (pose === 'work') {
    const dx = (backHand[0] + frontHand[0]) / 2;
    const dy = (backHand[1] + frontHand[1]) / 2 - 8;
    cel(ctx, (c) => c.roundRect(dx - 20, dy, 40, 16, 3), tone('#8a6a3a', rim), { split: dx + 4, lineWidth: 2 });
    const glow = 0.6 + Math.sin(lf * 0.4) * 0.3;
    const g = ctx.createRadialGradient(dx, dy - 12, 1, dx, dy - 12, 34);
    g.addColorStop(0, `rgba(253, 230, 138, ${glow})`);
    g.addColorStop(1, 'rgba(253, 230, 138, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, dy - 12, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#07080d';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.beginPath();
    ctx.arc(dx, dy - 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore(); // end lean

  // Electric sparks (injured / electrocuted)
  if (injured || pose === 'electrocuted') {
    const rng = mulberry32(900 + Math.floor(lf / 2));
    ctx.save();
    ctx.strokeStyle = '#bae6fd';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2;
    const count = pose === 'electrocuted' ? 7 : 2;
    for (let i = 0; i < count; i++) {
      const ang = rng() * Math.PI * 2;
      const r = 40 + rng() * 60;
      const cx = 0;
      const cy = pose === 'electrocuted' ? -80 : -165;
      ctx.beginPath();
      boltPath(ctx, cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 14, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 5, 14, rng);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}
