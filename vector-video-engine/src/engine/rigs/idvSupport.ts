import type { RigContext } from './index';

export function drawIdvSupport(rc: RigContext): void {
  const { ctx, actor, localFrame } = rc;
  const variant = actor.variant ?? 'scarecrow'; // 'lawyer' | 'doctor' | 'scarecrow' | 'puppet'
  const bob = Math.sin(localFrame * 0.08) * 3;

  ctx.save();
  ctx.translate(0, bob);

  if (variant === 'scarecrow') {
    // Wooden post
    ctx.fillStyle = '#4a3525';
    ctx.strokeStyle = '#1c120b';
    ctx.lineWidth = 3;
    ctx.fillRect(-8, -90, 16, 240);
    ctx.fillRect(-85, -38, 170, 14);
    // Tattered coat
    ctx.fillStyle = '#5c4b37';
    ctx.beginPath();
    ctx.moveTo(-48, -40);
    ctx.lineTo(48, -40);
    ctx.lineTo(64, 72);
    ctx.lineTo(-64, 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Burlap head
    ctx.fillStyle = '#b59461';
    ctx.beginPath();
    ctx.arc(0, -76, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Stitched smile & button eyes
    ctx.fillStyle = '#1a1410';
    ctx.beginPath();
    ctx.arc(-10, -80, 5, 0, Math.PI * 2);
    ctx.arc(10, -80, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, -64);
    ctx.lineTo(14, -64);
    ctx.stroke();
    // Straw hat
    ctx.fillStyle = '#c9a255';
    ctx.beginPath();
    ctx.ellipse(0, -98, 46, 11, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (variant === 'puppet') {
    // Hell Ember's stitched ember puppet (怨恨玩偶)
    ctx.fillStyle = '#524438';
    ctx.strokeStyle = '#1a120e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-28, -32, 56, 86, 16);
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.fillStyle = '#8c7561';
    ctx.beginPath();
    ctx.arc(0, -64, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glowing red button eyes
    ctx.save();
    ctx.shadowColor = '#ff2a2a';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ff3b3b';
    ctx.beginPath();
    ctx.arc(-10, -66, 5.5, 0, Math.PI * 2);
    ctx.arc(10, -66, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (variant === 'lawyer') {
    // Freddy Riley (第五人格律师): dark grey-brown vintage suit, slicked side-part hair,
    // round gold glasses, black button eyes, iconic buck teeth (兔牙), folded map in hand
    const walk = Math.sin(localFrame * 0.16) * 8;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 158, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trousers & leather shoes
    ctx.fillStyle = '#25262b';
    ctx.strokeStyle = '#0f1014';
    ctx.lineWidth = 3;
    ctx.fillRect(-24 - walk * 0.3, 68, 20, 74);
    ctx.strokeRect(-24 - walk * 0.3, 68, 20, 74);
    ctx.fillRect(4 + walk * 0.3, 68, 20, 74);
    ctx.strokeRect(4 + walk * 0.3, 68, 20, 74);

    ctx.fillStyle = '#141210';
    ctx.beginPath();
    ctx.roundRect(-28 - walk * 0.3, 136, 28, 18, 6);
    ctx.roundRect(2 + walk * 0.3, 136, 28, 18, 6);
    ctx.fill();

    // Vintage dark charcoal-brown suit jacket
    ctx.fillStyle = '#33343b';
    ctx.strokeStyle = '#121318';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-36, -54);
    ctx.lineTo(36, -54);
    ctx.lineTo(42, 74);
    ctx.lineTo(-42, 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White shirt V-neck & vest
    ctx.fillStyle = '#e8e4dc';
    ctx.beginPath();
    ctx.moveTo(-14, -54);
    ctx.lineTo(14, -54);
    ctx.lineTo(0, -10);
    ctx.closePath();
    ctx.fill();

    // Suit lapels
    ctx.fillStyle = '#24252b';
    ctx.beginPath();
    ctx.moveTo(-22, -54);
    ctx.lineTo(-6, -12);
    ctx.lineTo(-16, -8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(22, -54);
    ctx.lineTo(6, -12);
    ctx.lineTo(16, -8);
    ctx.closePath();
    ctx.fill();

    // Crimson tie
    ctx.fillStyle = '#8f1d24';
    ctx.beginPath();
    ctx.moveTo(-4, -46);
    ctx.lineTo(4, -46);
    ctx.lineTo(6, -6);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fill();

    // Left arm (bent holding the iconic Map)
    ctx.save();
    ctx.translate(-34, -42);
    ctx.rotate(0.45 + Math.sin(localFrame * 0.1) * 0.06);
    ctx.fillStyle = '#33343b';
    ctx.beginPath();
    ctx.roundRect(-10, 0, 20, 74, 9);
    ctx.fill();
    ctx.stroke();
    // Hand + Iconic Hand-Drawn Map (手绘地图)
    ctx.fillStyle = '#e8cbb0';
    ctx.beginPath();
    ctx.arc(0, 78, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(-8, 66);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#e5d3a6';
    ctx.strokeStyle = '#5c4728';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-26, -20, 44, 34);
    ctx.strokeRect(-26, -20, 44, 34);
    // Map red/brown markings
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.lineTo(-4, 4);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Right arm
    ctx.save();
    ctx.translate(34, -42);
    ctx.rotate(-0.18 - Math.sin(localFrame * 0.1) * 0.05);
    ctx.fillStyle = '#33343b';
    ctx.beginPath();
    ctx.roundRect(-10, 0, 20, 74, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8cbb0';
    ctx.beginPath();
    ctx.arc(0, 78, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Head
    ctx.save();
    ctx.translate(0, -86);
    ctx.fillStyle = '#e8cbb0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 27, 31, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Slicked side-part dark brown hair (偏分短发)
    ctx.fillStyle = '#3d281a';
    ctx.beginPath();
    ctx.arc(0, -10, 29, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(24, -12);
    ctx.quadraticCurveTo(6, -26, -24, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Black button eyes (纽扣眼)
    ctx.fillStyle = '#141212';
    ctx.beginPath();
    ctx.arc(-10, -4, 5.5, 0, Math.PI * 2);
    ctx.arc(10, -4, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9cbb8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-12.5, -6.5);
    ctx.lineTo(-7.5, -1.5);
    ctx.moveTo(-7.5, -6.5);
    ctx.lineTo(-12.5, -1.5);
    ctx.moveTo(7.5, -6.5);
    ctx.lineTo(12.5, -1.5);
    ctx.moveTo(12.5, -6.5);
    ctx.lineTo(7.5, -1.5);
    ctx.stroke();

    // Iconic round gold-rimmed glasses (圆形金边眼镜)
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-10, -4, 9.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -4, 9.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, -4);
    ctx.lineTo(1, -4);
    ctx.stroke();

    // Iconic buck teeth (兔牙) & sly grin
    ctx.strokeStyle = '#291a12';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, 13);
    ctx.quadraticCurveTo(0, 17, 11, 13);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#291a12';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-5, 14, 4.5, 6.5);
    ctx.strokeRect(-5, 14, 4.5, 6.5);
    ctx.fillRect(0.5, 14, 4.5, 6.5);
    ctx.strokeRect(0.5, 14, 4.5, 6.5);

    ctx.restore(); // end head
  } else if (variant === 'doctor') {
    // Emily Dyer (医生): nurse dress & cap
    ctx.fillStyle = '#d1d5db';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -50);
    ctx.lineTo(26, -50);
    ctx.lineTo(44, 82);
    ctx.lineTo(-44, 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.fillStyle = '#edd2bc';
    ctx.beginPath();
    ctx.arc(0, -82, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Nurse cap
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-20, -118, 40, 14);
    ctx.strokeRect(-20, -118, 40, 14);
    // Cross
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-3, -116, 6, 10);
    ctx.fillRect(-5, -114, 10, 6);
  }

  ctx.restore();
}
