import type { RigContext } from './index';

function drawToolbox(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  // Handle
  ctx.strokeStyle = '#3d2817';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -14, 12, Math.PI, Math.PI * 2);
  ctx.stroke();
  // Wooden box
  ctx.fillStyle = '#7a4b2a';
  ctx.strokeStyle = '#24140a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-24, -12, 48, 32, 5);
  ctx.fill();
  ctx.stroke();
  // Metal clasp
  ctx.fillStyle = '#d4b46a';
  ctx.fillRect(-5, -2, 10, 10);
  ctx.restore();
}

export function drawEmma(rc: RigContext): void {
  const { ctx, actor, localFrame } = rc;
  const variant = actor.variant ?? 'gardener'; // 'child' | 'asylum' | 'gardener'
  const pose = actor.pose ?? 'idle';

  const isChild = variant === 'child';
  const isAsylum = variant === 'asylum';
  const bob =
    pose === 'run'
      ? Math.abs(Math.sin(localFrame * 0.35)) * -10
      : pose === 'electroshock'
        ? (Math.sin(localFrame * 1.9) * 5)
        : Math.sin(localFrame * 0.1) * 3;

  ctx.save();
  if (isChild) {
    ctx.scale(0.74, 0.74);
  }
  ctx.translate(0, bob);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 152, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs with gothic bandages
  ctx.fillStyle = isAsylum ? '#d9dce3' : '#e6ccb2';
  ctx.strokeStyle = '#1c1816';
  ctx.lineWidth = 3;
  const legSpread = pose === 'run' ? Math.sin(localFrame * 0.35) * 18 : 0;
  ctx.fillRect(-20 - legSpread * 0.4, 64, 15, 76);
  ctx.strokeRect(-20 - legSpread * 0.4, 64, 15, 76);
  ctx.fillRect(6 + legSpread * 0.4, 64, 15, 76);
  ctx.strokeRect(6 + legSpread * 0.4, 64, 15, 76);

  // Bandage wraps on legs (gardener iconic detail)
  if (!isChild) {
    ctx.strokeStyle = '#f2ede4';
    ctx.lineWidth = 3;
    for (let by = 78; by <= 122; by += 12) {
      ctx.beginPath();
      ctx.moveTo(-20, by);
      ctx.lineTo(-5, by + 4);
      ctx.moveTo(6, by);
      ctx.lineTo(21, by + 4);
      ctx.stroke();
    }
  }

  // Mary Jane shoes
  ctx.fillStyle = '#291c15';
  ctx.beginPath();
  ctx.roundRect(-24 - legSpread * 0.4, 134, 24, 16, 6);
  ctx.roundRect(2 + legSpread * 0.4, 134, 24, 16, 6);
  ctx.fill();

  // Dress / Asylum gown
  const dressColor = isChild ? '#e8c45f' : isAsylum ? '#c5cbd6' : '#3a4a3f';
  ctx.fillStyle = dressColor;
  ctx.strokeStyle = '#181514';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-26, -42);
  ctx.lineTo(26, -42);
  ctx.lineTo(48, 76);
  ctx.lineTo(-48, 76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gardening apron (iconic Emma detail)
  if (variant === 'gardener') {
    ctx.fillStyle = '#736854';
    ctx.beginPath();
    ctx.moveTo(-20, -18);
    ctx.lineTo(20, -18);
    ctx.lineTo(30, 68);
    ctx.lineTo(-30, 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Apron pocket
    ctx.fillStyle = '#5c5241';
    ctx.fillRect(-14, 18, 28, 22);
    ctx.strokeRect(-14, 18, 28, 22);
  }

  // Left arm (interactive reach/holdDad/touchFather)
  ctx.save();
  ctx.translate(-28, -32);
  const lRot =
    pose === 'crying'
      ? -2.2
      : pose === 'holdDad'
        ? -2.35 + Math.sin(localFrame * 0.2) * 0.15
        : pose === 'touchFather' || pose === 'faceFather'
          ? -1.35 + Math.sin(localFrame * 0.12) * 0.08
          : pose === 'hugScarecrow'
            ? -1.1
            : pose === 'run'
              ? 0.55
              : 0.25;
  ctx.rotate(lRot);
  ctx.fillStyle = isAsylum ? '#c5cbd6' : isChild ? '#e8c45f' : '#d9cfc1';
  ctx.beginPath();
  ctx.roundRect(-9, 0, 18, 66, 9);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Right arm (+ Toolbox for gardener; interactive holdDad/touchFather)
  ctx.save();
  ctx.translate(28, -32);
  const rRot =
    pose === 'crying'
      ? 2.2
      : pose === 'holdDad'
        ? 2.15 - Math.sin(localFrame * 0.2) * 0.15
        : pose === 'touchFather'
          ? 1.25 - Math.sin(localFrame * 0.12) * 0.08
          : pose === 'hugScarecrow'
            ? 1.1
            : pose === 'dismantle'
              ? -0.6 + Math.sin(localFrame * 0.3) * 0.2
              : pose === 'run'
                ? -0.55
                : -0.22;
  ctx.rotate(rRot);
  ctx.fillStyle = isAsylum ? '#c5cbd6' : isChild ? '#e8c45f' : '#d9cfc1';
  ctx.beginPath();
  ctx.roundRect(-9, 0, 18, 66, 9);
  ctx.fill();
  ctx.stroke();

  if (variant === 'gardener' && pose !== 'crying') {
    drawToolbox(ctx, 2, 74);
  }
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(0, -78);

  // Short brown hair back
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  ctx.arc(0, -4, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.fillStyle = isAsylum ? '#d8dce3' : '#f2d8c2';
  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bangs
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  ctx.arc(0, -10, 32, Math.PI, Math.PI * 2);
  ctx.fill();

  // Iconic Identity V Black Button Eyes (纽扣眼)
  const drawButtonEye = (ex: number, ey: number) => {
    ctx.fillStyle = '#141212';
    ctx.beginPath();
    ctx.arc(ex, ey, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9cbb8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ex - 3.5, ey - 3.5);
    ctx.lineTo(ex + 3.5, ey + 3.5);
    ctx.moveTo(ex + 3.5, ey - 3.5);
    ctx.lineTo(ex - 3.5, ey + 3.5);
    ctx.stroke();
  };
  drawButtonEye(-12, 2);
  drawButtonEye(12, 2);

  // Tears when crying or asylum
  if (pose === 'crying' || isAsylum) {
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.ellipse(-12, 14, 2.5, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(12, 14, 2.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic Straw Hat (草帽) for gardener
  if (variant === 'gardener') {
    ctx.save();
    ctx.translate(0, -24);
    ctx.rotate(-0.08);
    // Hat brim
    ctx.fillStyle = '#d9b566';
    ctx.strokeStyle = '#4a3514';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 4, 58, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hat crown
    ctx.beginPath();
    ctx.arc(0, 2, 30, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Green ribbon
    ctx.fillStyle = '#386641';
    ctx.fillRect(-30, -4, 60, 8);
    ctx.restore();
  }

  // Electroshock headset in asylum
  if (isAsylum && pose === 'electroshock') {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -4, 36, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-34, -2, 6, 0, Math.PI * 2);
    ctx.arc(34, -2, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end head
  ctx.restore();
}
