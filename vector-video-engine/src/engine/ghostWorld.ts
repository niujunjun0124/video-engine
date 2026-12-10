import type { SceneSpec } from '../types/storyboard';
import {
  INK_ESPRESSO,
  drawBrickWallVaried,
  drawCandleLightPool,
  softPaintedCell,
} from './cel';
import { mulberry32 } from './math';

const GHOST_ENVS = new Set([
  'manchesterRainStreet',
  'manchesterBedroom',
  'sasCoastDawn',
  'mexicoDesertHeli',
  'cartelTortureCell',
  'buriedCoffin',
  'burningEstate',
  'tf141SnowRidge',
  'georgiaSafehouse',
  'extractionBetrayal',
  'ashesMaskFinale',
]);

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  h: number,
  col: string
): void {
  ctx.fillStyle = col;
  for (let tier = 0; tier < 3; tier++) {
    const ty = baseY - h * (0.28 + tier * 0.25);
    const tw = h * (0.34 - tier * 0.08);
    const th = h * 0.42;
    ctx.beginPath();
    ctx.moveTo(x, ty - th);
    ctx.lineTo(x + tw, ty);
    ctx.lineTo(x - tw, ty);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHelicopterSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  lf: number,
  rim: string
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(lf * 0.14) * 4);
  ctx.scale(scale, scale);

  // Spinning rotor blur disc
  const rotorW = 240 + Math.sin(lf * 1.3) * 18;
  ctx.fillStyle = 'rgba(20, 22, 26, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, -56, rotorW, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fuselage silhouette
  ctx.fillStyle = '#0c0e12';
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-120, -10);
  ctx.quadraticCurveTo(-80, -48, 30, -42);
  ctx.lineTo(140, -18);
  ctx.lineTo(240, -28);
  ctx.lineTo(255, -56);
  ctx.lineTo(268, -56);
  ctx.lineTo(255, -10);
  ctx.lineTo(130, 8);
  ctx.quadraticCurveTo(40, 32, -85, 24);
  ctx.quadraticCurveTo(-132, 18, -120, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cockpit warm amber glint
  ctx.fillStyle = 'rgba(255, 190, 110, 0.32)';
  ctx.beginPath();
  ctx.moveTo(-105, -8);
  ctx.quadraticCurveTo(-72, -32, -32, -28);
  ctx.lineTo(-32, 4);
  ctx.lineTo(-102, 4);
  ctx.closePath();
  ctx.fill();

  // Landing skids
  ctx.strokeStyle = '#0c0e12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-68, 24);
  ctx.lineTo(-68, 44);
  ctx.moveTo(48, 24);
  ctx.lineTo(48, 44);
  ctx.moveTo(-98, 44);
  ctx.lineTo(84, 44);
  ctx.stroke();

  ctx.restore();
}

export function drawGhostEnvironment(
  ctx: CanvasRenderingContext2D,
  scene: SceneSpec,
  width: number,
  height: number,
  localFrame: number
): boolean {
  if (!GHOST_ENVS.has(scene.environment)) {
    return false;
  }

  const env = scene.environment;
  const rim = scene.theme.rimLight;

  if (env === 'manchesterRainStreet') {
    // Distant misty Manchester brick rowhouses (lineless far plane)
    ctx.fillStyle = '#182232';
    for (let i = 0; i < 8; i++) {
      const bx = i * 260 - 40;
      const bh = 380 + (i % 3) * 55;
      ctx.fillRect(bx, height - 220 - bh, 240, bh);
      // Chimneys
      ctx.fillRect(bx + 36, height - 220 - bh - 46, 26, 46);
      ctx.fillRect(bx + 170, height - 220 - bh - 38, 22, 38);
    }

    // Hero brick rowhouse with single lonely warm attic window
    drawBrickWallVaried(ctx, 180, 260, 620, 620, {
      brickW: 54,
      brickH: 24,
      palette: ['#2c2529', '#342b30', '#251f23', '#3b3035'],
      mortarColor: '#131012',
      seed: 1985,
    });
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(180, 260, 620, 620);

    // Pitched slate roof
    ctx.fillStyle = '#141922';
    ctx.beginPath();
    ctx.moveTo(150, 265);
    ctx.lineTo(490, 120);
    ctx.lineTo(830, 265);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lonely glowing attic window
    drawCandleLightPool(ctx, 490, 390, 220, { frame: localFrame, seed: 3, intensity: 0.85 });
    ctx.fillStyle = '#f2c166';
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 3;
    ctx.fillRect(442, 338, 96, 112);
    ctx.strokeRect(442, 338, 96, 112);
    ctx.beginPath();
    ctx.moveTo(490, 338);
    ctx.lineTo(490, 450);
    ctx.moveTo(442, 394);
    ctx.lineTo(538, 394);
    ctx.stroke();

    // Wet cobblestone street + puddle reflection
    const road = ctx.createLinearGradient(0, height - 220, 0, height);
    road.addColorStop(0, '#121822');
    road.addColorStop(1, '#080b10');
    ctx.fillStyle = road;
    ctx.fillRect(0, height - 220, width, 220);

    ctx.fillStyle = 'rgba(242, 193, 102, 0.14)';
    ctx.beginPath();
    ctx.ellipse(490, height - 110, 130, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    return true;
  }

  if (env === 'manchesterBedroom') {
    // Dark wooden paneled childhood bedroom
    ctx.fillStyle = '#1b1d26';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let x = 0; x < width; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height - 210);
      ctx.stroke();
    }
    // Night window with rain moonlight
    ctx.fillStyle = '#0e192e';
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 4;
    ctx.fillRect(width * 0.5 - 110, 120, 220, 280);
    ctx.strokeRect(width * 0.5 - 110, 120, 220, 280);

    // Dim bedside lamp warm pool
    drawCandleLightPool(ctx, 290, 560, 380, { frame: localFrame, seed: 11, intensity: 0.72 });

    // Wooden floor
    ctx.fillStyle = '#1c1512';
    ctx.fillRect(0, height - 210, width, 210);
    return true;
  }

  if (env === 'sasCoastDawn') {
    // Golden sunrise ocean horizon + distant Royal Navy warship silhouette
    const sunY = height * 0.54;
    drawCandleLightPool(ctx, width * 0.65, sunY, 520, {
      coreColor: 'rgba(255, 244, 210, 0.85)',
      midColor: 'rgba(244, 186, 98, 0.45)',
      washColor: 'rgba(218, 128, 62, 0.18)',
      frame: localFrame,
    });

    // Distant warship silhouette
    ctx.fillStyle = '#1b2430';
    ctx.beginPath();
    ctx.moveTo(1180, sunY);
    ctx.lineTo(1210, sunY - 22);
    ctx.lineTo(1310, sunY - 22);
    ctx.lineTo(1330, sunY - 58);
    ctx.lineTo(1365, sunY - 58);
    ctx.lineTo(1380, sunY - 22);
    ctx.lineTo(1465, sunY - 18);
    ctx.lineTo(1485, sunY);
    ctx.closePath();
    ctx.fill();

    // Shimmering golden-slate sea
    const sea = ctx.createLinearGradient(0, sunY, 0, height);
    sea.addColorStop(0, '#2a3748');
    sea.addColorStop(1, '#121822');
    ctx.fillStyle = sea;
    ctx.fillRect(0, sunY, width, height - sunY);

    ctx.strokeStyle = 'rgba(255, 216, 146, 0.35)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 18; i++) {
      const wy = sunY + 18 + i * 20;
      const ww = 160 - i * 4;
      ctx.beginPath();
      ctx.moveTo(width * 0.65 - ww + Math.sin(localFrame * 0.06 + i) * 14, wy);
      ctx.lineTo(width * 0.65 + ww + Math.sin(localFrame * 0.06 + i) * 14, wy);
      ctx.stroke();
    }

    // Foreground concrete coastal cliff parapet
    ctx.fillStyle = '#151920';
    ctx.fillRect(0, height - 210, width, 210);
    return true;
  }

  if (env === 'mexicoDesertHeli') {
    // Scorching orange Mexican desert mesas + military helicopter silhouette
    drawCandleLightPool(ctx, width * 0.72, height * 0.42, 480, {
      coreColor: 'rgba(255, 236, 178, 0.88)',
      midColor: 'rgba(242, 132, 46, 0.48)',
      washColor: 'rgba(176, 62, 24, 0.22)',
      frame: localFrame,
    });

    // Distant desert mesas (lineless atmospheric perspective)
    ctx.fillStyle = '#4a2416';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.74);
    ctx.lineTo(260, height * 0.56);
    ctx.lineTo(540, height * 0.56);
    ctx.lineTo(660, height * 0.74);
    ctx.lineTo(1180, height * 0.6);
    ctx.lineTo(1560, height * 0.6);
    ctx.lineTo(1720, height * 0.74);
    ctx.lineTo(width, height * 0.74);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    drawHelicopterSilhouette(ctx, width * 0.56, height * 0.36, 1.35, localFrame, rim);
    return true;
  }

  if (env === 'cartelTortureCell') {
    // Varied damp stone brick prison cell + stark overhead interrogation spotlight cone
    drawBrickWallVaried(ctx, 0, 0, width, height - 180, {
      brickW: 84,
      brickH: 38,
      palette: ['#2e2420', '#382c27', '#261e1a', '#3f312b', '#221a17'],
      mortarColor: '#120d0b',
      seed: 6601,
    });

    // Concrete floor
    ctx.fillStyle = '#191412';
    ctx.fillRect(0, height - 180, width, 180);

    // Overhead stark interrogation light cone
    const cone = ctx.createLinearGradient(width * 0.5, 0, width * 0.5, height);
    cone.addColorStop(0, 'rgba(255, 212, 138, 0.34)');
    cone.addColorStop(0.75, 'rgba(255, 190, 108, 0.08)');
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(width * 0.5 - 70, 0);
    ctx.lineTo(width * 0.5 + 70, 0);
    ctx.lineTo(width * 0.5 + 480, height);
    ctx.lineTo(width * 0.5 - 480, height);
    ctx.closePath();
    ctx.fill();
    return true;
  }

  if (env === 'buriedCoffin') {
    // Claustrophobic dark wooden coffin planks + narrow vertical crack of light & falling dirt
    ctx.fillStyle = '#110b08';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#241710';
    ctx.lineWidth = 4;
    for (let x = 140; x < width; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    // Narrow sliver of rescue light piercing from above
    const slit = ctx.createLinearGradient(width * 0.5, 0, width * 0.5, height);
    slit.addColorStop(0, 'rgba(255, 224, 168, 0.52)');
    slit.addColorStop(0.6, 'rgba(240, 152, 74, 0.16)');
    slit.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = slit;
    ctx.beginPath();
    ctx.moveTo(width * 0.5 - 18, 0);
    ctx.lineTo(width * 0.5 + 18, 0);
    ctx.lineTo(width * 0.5 + 210, height);
    ctx.lineTo(width * 0.5 - 210, height);
    ctx.closePath();
    ctx.fill();
    return true;
  }

  if (env === 'burningEstate') {
    // Roaring fiery backdrop + silhouetted cartel manor burning in ruins
    drawCandleLightPool(ctx, width * 0.5, height * 0.62, 680, {
      coreColor: 'rgba(255, 226, 132, 0.9)',
      midColor: 'rgba(255, 118, 28, 0.58)',
      washColor: 'rgba(180, 36, 12, 0.25)',
      frame: localFrame,
    });

    // Silhouetted burning hacienda walls & arches
    ctx.fillStyle = '#0d0706';
    ctx.fillRect(220, 420, 1480, 420);
    ctx.fillRect(360, 260, 320, 160);
    ctx.fillRect(1240, 290, 280, 130);

    // Glowing fiery arched windows
    ctx.fillStyle = '#ff9c2a';
    for (const wx of [440, 560, 820, 960, 1100, 1340]) {
      ctx.beginPath();
      ctx.roundRect(wx - 28, 490, 56, 110, [28, 28, 0, 0]);
      ctx.fill();
    }

    // Scorched foreground ground
    ctx.fillStyle = '#090505';
    ctx.fillRect(0, height - 230, width, 230);
    return true;
  }

  if (env === 'tf141SnowRidge') {
    // 4-layer atmospheric snow mountain peaks (Masyaf-inspired lineless far ridges)
    ctx.fillStyle = '#182b44';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 480);
    ctx.lineTo(380, 220);
    ctx.lineTo(740, 460);
    ctx.lineTo(1180, 170);
    ctx.lineTo(1560, 420);
    ctx.lineTo(width, 260);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Closer snow-capped ridge
    ctx.fillStyle = '#101d2e';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 620);
    ctx.lineTo(520, 440);
    ctx.lineTo(980, 640);
    ctx.lineTo(1480, 420);
    ctx.lineTo(width, 580);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Crisp snow ground plane
    const snowG = ctx.createLinearGradient(0, height - 240, 0, height);
    snowG.addColorStop(0, '#c8d8e8');
    snowG.addColorStop(1, '#7c94ad');
    ctx.fillStyle = snowG;
    ctx.fillRect(0, height - 240, width, 240);
    return true;
  }

  if (env === 'georgiaSafehouse') {
    // Misty Georgian pine forest + Makarov's timber safehouse glowing with gunfire
    const rng = mulberry32(2016);
    for (let i = 0; i < 16; i++) {
      const tx = i * 130 + (rng() - 0.5) * 40;
      const th = 280 + rng() * 160;
      drawPineTree(ctx, tx, height - 200, th, '#121e28');
    }

    // Timber safehouse cabin
    softPaintedCell(
      ctx,
      (c) => {
        c.rect(580, 440, 760, 420);
      },
      {
        baseTop: '#4a382b',
        baseBottom: '#261c15',
        outline: INK_ESPRESSO,
        lineWidth: 3.5,
      }
    );
    // Steep cabin roof
    ctx.fillStyle = '#181a1f';
    ctx.strokeStyle = INK_ESPRESSO;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(520, 450);
    ctx.lineTo(960, 260);
    ctx.lineTo(1400, 450);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm interior tactical windows
    ctx.fillStyle = '#f2a84b';
    for (const wx of [700, 960, 1220]) {
      ctx.fillRect(wx - 44, 520, 88, 96);
      ctx.strokeRect(wx - 44, 520, 88, 96);
    }

    // Foreground pine silhouettes & forest floor
    for (const fx of [90, 240, 1680, 1840]) {
      drawPineTree(ctx, fx, height, 420, '#0a1016');
    }
    ctx.fillStyle = '#11161b';
    ctx.fillRect(0, height - 200, width, 200);
    return true;
  }

  if (env === 'extractionBetrayal') {
    // Georgian hilltop LZ + waiting Shadow Company helicopter + engulfing betrayal fire glow
    drawCandleLightPool(ctx, width * 0.5, height * 0.58, 620, {
      coreColor: 'rgba(255, 206, 112, 0.85)',
      midColor: 'rgba(242, 92, 24, 0.52)',
      washColor: 'rgba(138, 22, 10, 0.24)',
      frame: localFrame,
    });

    drawHelicopterSilhouette(ctx, width * 0.72, height * 0.44, 1.5, localFrame, rim);

    // Dark hillside & pit foreground
    ctx.fillStyle = '#0e0a09';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.74);
    ctx.quadraticCurveTo(width * 0.5, height * 0.68, width, height * 0.76);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
    return true;
  }

  // 'ashesMaskFinale': Poetic off-screen restraint — charred half-buried Ghost skull mask in ashes
  const ashBg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.58,
    40,
    width * 0.5,
    height * 0.58,
    width * 0.62
  );
  ashBg.addColorStop(0, '#2a2b30');
  ashBg.addColorStop(0.55, '#16171b');
  ashBg.addColorStop(1, '#090a0d');
  ctx.fillStyle = ashBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle glowing ember bed under ashes
  drawCandleLightPool(ctx, width * 0.5, height * 0.62, 260, {
    coreColor: 'rgba(255, 130, 48, 0.42)',
    midColor: 'rgba(196, 62, 18, 0.22)',
    washColor: 'rgba(0,0,0,0)',
    frame: localFrame,
    seed: 99,
  });

  // Charred half-buried skull balaclava resting quietly in center frame
  ctx.save();
  ctx.translate(width * 0.5, height * 0.62);
  ctx.rotate(-0.22);
  softPaintedCell(
    ctx,
    (c) => {
      c.ellipse(0, 0, 128, 86, 0, 0, Math.PI * 2);
    },
    {
      baseTop: '#24262b',
      baseBottom: '#101215',
      outline: INK_ESPRESSO,
      lineWidth: 3.4,
    }
  );
  // Scorched white skull teeth & nasal print
  ctx.fillStyle = '#d6d2c8';
  ctx.beginPath();
  ctx.moveTo(-64, -18);
  ctx.quadraticCurveTo(0, -34, 64, -18);
  ctx.quadraticCurveTo(46, 46, 0, 52);
  ctx.quadraticCurveTo(-46, 46, -64, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14161a';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(12, 8);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#14161a';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-36, 28);
  ctx.quadraticCurveTo(0, 34, 36, 28);
  for (const tx of [-24, -12, 0, 12, 24]) {
    ctx.moveTo(tx, 18);
    ctx.lineTo(tx, 38);
  }
  ctx.stroke();
  ctx.restore();
  return true;
}
