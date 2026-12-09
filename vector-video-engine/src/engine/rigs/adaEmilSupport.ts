import type { RigContext } from './index';
import { flatGrad, rimSilhouette } from '../cel';
import { clamp } from '../math';

/**
 * High-detail Gothic T3 Villains, Monsters & Support Cast Silhouettes:
 * Layered aristocratic & nightmare silhouettes with razor glowing rims,
 * articulated anatomy, costume folds, weapons, and atmospheric mist wisps.
 */
export function drawAdaEmilSupport(rc: RigContext): void {
  const { ctx, actor, scene, frame, localFrame, progress } = rc;
  const variant = actor.variant ?? 'novelist';
  const rim = scene.theme.rimLight || '#d8e4f2';

  ctx.save();

  if (variant === 'critics') {
    // 4 detailed Victorian academic judges turning backs in disdain (top hats, robes, coats, monocle glint)
    for (let i = 0; i < 4; i++) {
      const ox = (i - 1.5) * 124;
      const sway = Math.sin(frame * 0.08 + i * 1.1) * 2.5;
      const tall = i % 2 === 0 ? 1.04 : 0.96;
      ctx.save();
      ctx.translate(ox, sway);
      ctx.scale(tall, tall);

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 38, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Layered Victorian tailcoat + shoulder capelet + top hat silhouette
      rimSilhouette(
        ctx,
        (c) => {
          // Tailcoat legs & flared hems
          c.moveTo(-26, -120);
          c.lineTo(-34, 0);
          c.lineTo(-8, 0);
          c.lineTo(-4, -85);
          c.lineTo(4, -85);
          c.lineTo(8, 0);
          c.lineTo(34, 0);
          c.lineTo(26, -120);
          // Shoulder capelet
          c.bezierCurveTo(44, -148, 42, -192, 24, -206);
          c.lineTo(-24, -206);
          c.bezierCurveTo(-42, -192, -44, -148, -26, -120);
          c.closePath();
        },
        'rgba(195, 148, 165, 0.58)',
        1.5,
        '#09070b'
      );
      // Head + Victorian top hat
      rimSilhouette(
        ctx,
        (c) => {
          c.arc(0, -228, 17, 0, Math.PI * 2);
          c.rect(-26, -242, 52, 5);
          c.moveTo(-17, -242);
          c.lineTo(-19, -276);
          c.lineTo(19, -276);
          c.lineTo(17, -242);
          c.closePath();
        },
        'rgba(195, 148, 165, 0.62)',
        1.5,
        '#09070b'
      );
      // Folded arms / walking cane detail
      ctx.strokeStyle = 'rgba(215, 175, 185, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(28, -145);
      ctx.lineTo(36, 0);
      ctx.stroke();
      ctx.restore();
    }
  } else if (variant === 'orderlies') {
    // Two looming White Sand Asylum orderlies in heavy coats & peaked caps dragging Emil
    for (const [idx, dx] of [-66, 66].entries()) {
      const walk = Math.sin(frame * 0.24 + idx * Math.PI) * 5;
      const side = idx === 0 ? 1 : -1;
      ctx.save();
      ctx.translate(dx, walk * 0.35);

      rimSilhouette(
        ctx,
        (c) => {
          // Boots & trousers
          c.moveTo(-22, -110);
          c.lineTo(-28 + walk * 0.6, 0);
          c.lineTo(-8 + walk * 0.6, 0);
          c.lineTo(0, -78);
          c.lineTo(8 - walk * 0.6, 0);
          c.lineTo(28 - walk * 0.6, 0);
          c.lineTo(22, -110);
          // Heavy belted asylum coat + wide stern shoulders
          c.lineTo(38, -118);
          c.bezierCurveTo(42, -165, 38, -208, 22, -218);
          c.lineTo(-22, -218);
          c.bezierCurveTo(-38, -208, -42, -165, -38, -118);
          c.closePath();
        },
        'rgba(165, 202, 232, 0.68)',
        1.6,
        '#070b12'
      );
      // Peaked asylum guard cap & grim jaw silhouette
      rimSilhouette(
        ctx,
        (c) => {
          c.arc(0, -242, 18, 0, Math.PI * 2);
          c.moveTo(-22, -252);
          c.lineTo(24, -252);
          c.lineTo(18, -268);
          c.lineTo(-18, -268);
          c.closePath();
        },
        'rgba(165, 202, 232, 0.72)',
        1.5,
        '#070b12'
      );
      // Gripping arm reaching inward toward Emil + swinging belt key ring
      rimSilhouette(
        ctx,
        (c) => {
          c.moveTo(side * 22, -196);
          c.lineTo(side * 66, -142);
          c.lineTo(side * 58, -130);
          c.lineTo(side * 16, -176);
          c.closePath();
        },
        'rgba(165, 202, 232, 0.68)',
        1.4,
        '#070b12'
      );
      ctx.strokeStyle = 'rgba(200, 224, 245, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-side * 24, -124, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (variant === 'novelist') {
    // Detailed Victorian Gentleman Orpheus (Novelist): layered trench coat, capelet, lapels, homburg hat, spectacles
    const reach = Math.sin(clamp(progress) * Math.PI * 0.8) * 14;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 48, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Long sculpted trench coat with split hem & lapels
    rimSilhouette(
      ctx,
      (c) => {
        c.moveTo(-28, -214);
        c.lineTo(28, -214);
        c.bezierCurveTo(44, -196, 46, -162, 34, -148); // shoulder capelet right
        c.lineTo(44, -18);
        c.lineTo(12, -12);
        c.lineTo(6, -86);
        c.lineTo(-6, -86);
        c.lineTo(-12, -12);
        c.lineTo(-42, -18);
        c.lineTo(-34, -148);
        c.bezierCurveTo(-46, -162, -44, -196, -28, -214);
        c.closePath();
      },
      'rgba(222, 180, 170, 0.74)',
      1.7,
      '#0b080d'
    );
    // Boots
    rimSilhouette(ctx, (c) => { c.rect(-24, -16, 15, 18); c.rect(9, -16, 15, 18); }, 'rgba(222,180,170,0.65)', 1.3, '#0b080d');
    // Subtle inner vest & upturned storm collar line
    ctx.strokeStyle = 'rgba(222, 180, 170, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, -214);
    ctx.lineTo(0, -168);
    ctx.lineTo(16, -214);
    ctx.moveTo(-34, -148);
    ctx.quadraticCurveTo(0, -138, 34, -148);
    ctx.stroke();

    // Head, parted Victorian hair silhouette & homburg hat
    rimSilhouette(
      ctx,
      (c) => {
        c.arc(0, -242, 19, 0, Math.PI * 2);
        c.moveTo(-32, -258);
        c.quadraticCurveTo(0, -254, 32, -258);
        c.lineTo(22, -264);
        c.lineTo(17, -290);
        c.quadraticCurveTo(0, -284, -17, -290);
        c.lineTo(-22, -264);
        c.closePath();
      },
      'rgba(222, 180, 170, 0.78)',
      1.6,
      '#0b080d'
    );
    // Extended gloved arm & articulated fingers requesting archive
    rimSilhouette(
      ctx,
      (c) => {
        c.moveTo(-28, -194);
        c.lineTo(-92 - reach, -172);
        c.lineTo(-108 - reach, -176); // fingers
        c.lineTo(-105 - reach, -162);
        c.lineTo(-88 - reach, -156);
        c.lineTo(-24, -174);
        c.closePath();
      },
      'rgba(222, 180, 170, 0.75)',
      1.5,
      '#0b080d'
    );
    // Gleaming wire-rim spectacles & subtle lens reflection
    ctx.strokeStyle = 'rgba(255, 232, 185, 0.88)';
    ctx.shadowColor = '#ffd875';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-9, -242, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else if (variant === 'broker') {
    // Mysterious hooded alley broker with layered draped cloak, cowl shadows & crooked brass cane
    const cloakSway = Math.sin(frame * 0.1) * 4;
    rimSilhouette(
      ctx,
      (c) => {
        c.moveTo(0, -286);
        c.bezierCurveTo(-30, -278, -42, -236, -34, -206);
        c.bezierCurveTo(-56, -175, -58, -80, -64 + cloakSway, 0);
        c.lineTo(58 + cloakSway * 0.5, 0);
        c.bezierCurveTo(54, -85, 50, -178, 34, -206);
        c.bezierCurveTo(42, -236, 30, -278, 0, -286);
        c.closePath();
      },
      'rgba(240, 112, 128, 0.78)',
      1.8,
      '#0a0407'
    );
    // Interior hood cowl shadow fold + layered mantle edge
    ctx.strokeStyle = 'rgba(240, 112, 128, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-28, -206);
    ctx.quadraticCurveTo(0, -175, 28, -206);
    ctx.moveTo(-14, -264);
    ctx.quadraticCurveTo(-24, -235, -14, -214);
    ctx.stroke();
    // Outstretched cloaked arm + slender pale-rimmed gloved hand
    rimSilhouette(
      ctx,
      (c) => {
        c.moveTo(-26, -188);
        c.lineTo(-96, -174);
        c.lineTo(-108, -178);
        c.lineTo(-106, -163);
        c.lineTo(-90, -158);
        c.lineTo(-22, -166);
        c.closePath();
      },
      'rgba(240, 112, 128, 0.78)',
      1.5,
      '#0a0407'
    );
    // Faint glowing crimson eyes inside hood
    ctx.fillStyle = '#ff3b4e';
    ctx.shadowColor = '#ff3b4e';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-10, -242, 2.4, 0, Math.PI * 2);
    ctx.arc(-2, -242, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (variant === 'hunter') {
    // HIGH-DETAIL MANOR NIGHTMARE HUNTER (Ripper / Gothic Predator Boss!)
    const slashT = clamp((localFrame - 12) / 22);
    const capeWave = Math.sin(frame * 0.16) * 14;
    const lunge = Math.sin(clamp(localFrame / 28) * Math.PI) * 18;

    ctx.save();
    ctx.translate(-lunge, 0);

    // Rising dark mist tendrils behind boss
    ctx.fillStyle = 'rgba(20, 8, 14, 0.45)';
    for (let m = 0; m < 4; m++) {
      const my = -80 - ((frame * 3 + m * 95) % 340);
      const mx = Math.sin(frame * 0.08 + m * 2) * 35;
      ctx.beginPath();
      ctx.arc(mx, my, 48 - m * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 1: Billowing tattered nightmare cape tails behind body
    rimSilhouette(
      ctx,
      (c) => {
        c.moveTo(-22, -310);
        c.lineTo(36, -300);
        c.bezierCurveTo(96, -240, 120 + capeWave, -110, 134 + capeWave * 1.2, -16);
        c.lineTo(86 + capeWave * 0.7, -42);
        c.lineTo(74 + capeWave * 0.5, 0);
        c.lineTo(38, -28);
        c.lineTo(-44, -20);
        c.closePath();
      },
      'rgba(255, 140, 140, 0.52)',
      1.6,
      '#0b0509'
    );

    // Layer 2: Towering gaunt Victorian predator torso, spiky high collar & clawed boots
    rimSilhouette(
      ctx,
      (c) => {
        // Tall slender legs
        c.moveTo(-36, -155);
        c.lineTo(-48, 0);
        c.lineTo(-18, 0);
        c.lineTo(-6, -110);
        c.lineTo(8, -110);
        c.lineTo(18, 0);
        c.lineTo(48, 0);
        c.lineTo(34, -155);
        // Narrow gothic waist flaring into jagged spiked shoulder mantle
        c.bezierCurveTo(42, -210, 68, -268, 76, -312);
        c.lineTo(44, -334); // right collar spike
        c.lineTo(24, -322);
        c.lineTo(-24, -322);
        c.lineTo(-46, -338); // left tall collar spike
        c.lineTo(-72, -306);
        c.bezierCurveTo(-64, -265, -44, -210, -36, -155);
        c.closePath();
      },
      'rgba(255, 198, 190, 0.82)',
      2.2,
      '#080408'
    );

    // Ornate ribcage-like coat lapels & tattered scarf sash
    ctx.strokeStyle = 'rgba(255, 165, 155, 0.42)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-26, -315);
    ctx.lineTo(-6, -220);
    ctx.lineTo(24, -315);
    for (let r = 0; r < 4; r++) {
      const ry = -282 + r * 20;
      ctx.moveTo(-18 + r * 2, ry);
      ctx.lineTo(18 - r * 2, ry);
    }
    ctx.stroke();

    // Layer 3: Sculpted battered Ripper top hat + sinister masked head / raven-beak brow
    rimSilhouette(
      ctx,
      (c) => {
        // Head & predatory jaw mask
        c.moveTo(-22, -356);
        c.quadraticCurveTo(0, -368, 22, -356);
        c.lineTo(18, -324);
        c.lineTo(-4, -314);
        c.lineTo(-24, -328);
        c.closePath();
      },
      'rgba(255, 208, 198, 0.88)',
      2.0,
      '#080408'
    );
    // Tall tilted battered top hat
    rimSilhouette(
      ctx,
      (c) => {
        c.moveTo(-46, -352);
        c.quadraticCurveTo(0, -346, 44, -356);
        c.lineTo(26, -362);
        c.lineTo(32, -412);
        c.quadraticCurveTo(0, -404, -26, -416);
        c.lineTo(-22, -360);
        c.closePath();
      },
      'rgba(255, 198, 190, 0.82)',
      1.9,
      '#080408'
    );
    // Crimson hatband
    ctx.fillStyle = '#b91c2c';
    ctx.fillRect(-23, -368, 49, 6);

    // Piercing glowing crimson eyes + sinister glowing eye trail
    ctx.fillStyle = '#ff2a3c';
    ctx.shadowColor = '#ff2a3c';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(-18, -342);
    ctx.lineTo(-6, -338);
    ctx.lineTo(-15, -334);
    ctx.closePath();
    ctx.moveTo(4, -342);
    ctx.lineTo(-3, -338);
    ctx.lineTo(2, -334);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Layer 4: Elongated Mechanical 4-Blade Ripper Claw Gauntlet slashing forward!
    const armAng = -0.3 + slashT * 0.95;
    ctx.save();
    ctx.translate(-48, -286);
    ctx.rotate(armAng);
    // Upper arm + spiky elbow guard + gauntlet
    rimSilhouette(
      ctx,
      (c) => {
        c.moveTo(0, -14);
        c.lineTo(-108, -10);
        c.lineTo(-116, 12);
        c.lineTo(0, 14);
        c.closePath();
      },
      'rgba(255, 198, 190, 0.85)',
      1.8,
      '#0b0509'
    );
    // Four gleaming metallic razor scythe blades extending from claw hand!
    for (let b = 0; b < 4; b++) {
      const spread = (b - 1.5) * 0.14;
      const bLen = 96 - Math.abs(b - 1.5) * 14;
      ctx.save();
      ctx.translate(-112, (b - 1.5) * 6);
      ctx.rotate(spread);
      flatGrad(
        ctx,
        (c) => {
          c.moveTo(0, -3.5);
          c.quadraticCurveTo(-bLen * 0.55, -8, -bLen, 4);
          c.quadraticCurveTo(-bLen * 0.55, 2, 0, 3.5);
          c.closePath();
        },
        '#ffffff',
        '#8c1d2c',
        -bLen,
        -8,
        0,
        6,
        { rim: '#ffffff', rimWidth: 1.4 }
      );
      ctx.restore();
    }
    ctx.restore();

    // Layer 5: Multi-layered crescent fog-blade slash arc & flying sparks!
    if (slashT > 0) {
      const a = Math.sin(slashT * Math.PI);
      ctx.save();
      ctx.globalAlpha = a;
      // Outer crimson fog slash glow
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
      ctx.shadowColor = '#ff3b4e';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(-40, -240, 225, Math.PI * 0.62, Math.PI * 1.24);
      ctx.stroke();

      // 4 razor white claw slash ribbons
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = '#fff1f2';
      ctx.shadowBlur = 16;
      for (let k = -1.5; k <= 1.5; k += 1) {
        ctx.lineWidth = Math.abs(k) < 1 ? 6 : 3;
        ctx.beginPath();
        ctx.arc(-40, -240, 222 + k * 15, Math.PI * 0.64, Math.PI * 1.22);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  } else {
    rimSilhouette(
      ctx,
      (c) => {
        c.arc(0, -220, 22, 0, Math.PI * 2);
        c.rect(-32, -192, 64, 192);
      },
      rim,
      1.5
    );
  }

  ctx.restore();
}
