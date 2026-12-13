// art.js - all drawing: sky, water, hills, jetty, fisher and the fish.
// Warm paper-cut dusk. Interface lives at the edges; the water stays clear.

export const W = 1280;
export const H = 720;
export const WATER_Y = 408;

const PALETTES = [
  { skyTop: '#f7b267', skyMid: '#f4845f', skyLow: '#f2cc8f', sun: '#fff3b0', sunY: 300, hillFar: '#7a5c7e', hillNear: '#4a3f5c', waterTop: '#2a9d8f', waterLow: '#14555a', glow: '#ffd97a' },
  { skyTop: '#8ecae6', skyMid: '#bfe3f2', skyLow: '#fdf0d5', sun: '#fffbe6', sunY: 120, hillFar: '#6a9a8b', hillNear: '#38665a', waterTop: '#35b5a8', waterLow: '#16697a', glow: '#fff3b0' },
  { skyTop: '#5a4a7a', skyMid: '#c65d3b', skyLow: '#f2a541', sun: '#ffb703', sunY: 356, hillFar: '#4a3560', hillNear: '#2d2140', waterTop: '#1d7a78', waterLow: '#0d3b4c', glow: '#ffb703' },
  { skyTop: '#14213d', skyMid: '#274060', skyLow: '#3d5a80', sun: '#f4f1de', sunY: 118, hillFar: '#1d3557', hillNear: '#101d33', waterTop: '#14555a', waterLow: '#082f3a', glow: '#ffd97a' },
];

export function paletteFor(timeIndex) {
  return PALETTES[timeIndex];
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,10,0,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill || 'rgba(24,32,44,0.88)';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 14);
  ctx.strokeStyle = 'rgba(255,214,140,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function txt(ctx, text, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || '#fff7e6';
  ctx.fillText(text, x, y);
}

export function txtShadow(ctx, text, x, y, size, color, align, weight) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  txt(ctx, text, x, y, size, color, align, weight);
  ctx.restore();
}

// Like txt, but shrinks the font until the text fits maxWidth, so a long
// name can never spill past its cell or panel edge. Returns the size used.
export function txtFit(ctx, text, x, y, maxWidth, size, color, align, weight, minSize) {
  const floor = minSize || 9;
  let fitted = size;
  ctx.font = (weight || 700) + ' ' + fitted + 'px "Trebuchet MS", "Segoe UI", sans-serif';
  while (fitted > floor && ctx.measureText(text).width > maxWidth) {
    fitted = Math.max(floor, fitted - 0.5);
    ctx.font = (weight || 700) + ' ' + fitted + 'px "Trebuchet MS", "Segoe UI", sans-serif';
  }
  txt(ctx, text, x, y, fitted, color, align, weight);
  return fitted;
}

function hillLayer(ctx, baseY, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y + 4);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY + Math.sin(x * 0.004 + seed) * amp + Math.sin(x * 0.011 + seed * 2) * amp * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WATER_Y + 4);
  ctx.closePath();
  ctx.fill();
}

function reedClump(ctx, x, baseY, height, color, sway) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 7, baseY);
    ctx.quadraticCurveTo(x + i * 10, baseY - height * 0.6, x + i * 14 + sway, baseY - height);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(x + i * 14 + sway, baseY - height - 8, 4, 12, 0.2 * i, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lantern(ctx, x, y, glow, t, big) {
  const flicker = 0.85 + Math.sin(t * 7 + x) * 0.15;
  const radius = (big ? 86 : 58) * flicker;
  const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
  grad.addColorStop(0, 'rgba(255,205,100,0.75)');
  grad.addColorStop(0.4, 'rgba(255,170,60,0.28)');
  grad.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  rr(ctx, x - 11, y - 16, 22, 32, 7);
  ctx.fill();
  ctx.fillStyle = glow;
  rr(ctx, x - 7, y - 11, 14, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 3.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBackdrop(ctx, state) {
  const pal = paletteFor(state.timeIndex);
  const t = state.t;
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.55, pal.skyMid);
  sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  // sun or moon with halo
  const sunX = state.timeIndex === 3 ? 1030 : 900;
  const halo = ctx.createRadialGradient(sunX, pal.sunY, 8, sunX, pal.sunY, 190);
  halo.addColorStop(0, 'rgba(255,240,190,0.85)');
  halo.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, pal.sunY, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.sun;
  ctx.beginPath();
  ctx.arc(sunX, pal.sunY, state.timeIndex === 3 ? 42 : 56, 0, Math.PI * 2);
  ctx.fill();
  if (state.timeIndex === 3) {
    ctx.fillStyle = 'rgba(180,190,210,0.5)';
    ctx.beginPath(); ctx.arc(sunX - 14, pal.sunY - 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sunX + 12, pal.sunY + 14, 6, 0, Math.PI * 2); ctx.fill();
    // stars
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W;
      const sy = (i * 97) % 300;
      const tw = 1 + ((i * 31) % 3);
      ctx.fillRect(sx, sy, tw, tw);
    }
  }

  // clouds, paper-cut ellipses drifting slowly
  ctx.fillStyle = state.timeIndex === 3 ? 'rgba(60,80,120,0.55)' : 'rgba(255,240,220,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 320 + t * (4 + i)) % (W + 300)) - 150;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 92, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 8, 64, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 58, cy + 9, 56, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // birds at dawn and dusk
  if (state.timeIndex === 0 || state.timeIndex === 2) {
    ctx.strokeStyle = 'rgba(40,25,40,0.8)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const bx = 240 + i * 130 + Math.sin(t * 0.7 + i) * 12;
      const by = 110 + (i % 3) * 34 + Math.cos(t * 1.3 + i * 2) * 5;
      const flap = Math.sin(t * 6 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }

  hillLayer(ctx, 318, 42, pal.hillFar, 1.7);
  // chapel silhouette on the far shore
  ctx.fillStyle = pal.hillFar;
  ctx.fillRect(700, 268, 54, 96);
  ctx.beginPath();
  ctx.moveTo(692, 270); ctx.lineTo(727, 228); ctx.lineTo(762, 270); ctx.closePath(); ctx.fill();
  ctx.fillStyle = pal.glow;
  rr(ctx, 716, 292, 22, 34, 10); ctx.fill();
  // mangrove trees right
  ctx.strokeStyle = pal.hillFar;
  ctx.lineWidth = 9;
  for (const tx of [1080, 1160, 1230]) {
    ctx.beginPath();
    ctx.moveTo(tx, WATER_Y);
    ctx.quadraticCurveTo(tx - 8, 330, tx + 6, 292);
    ctx.stroke();
    ctx.fillStyle = pal.hillFar;
    ctx.beginPath();
    ctx.ellipse(tx + 4, 282, 58, 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  hillLayer(ctx, 372, 26, pal.hillNear, 4.2);

  // water
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, pal.waterTop);
  water.addColorStop(1, pal.waterLow);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // sun glitter path
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = pal.glow;
  for (let i = 0; i < 46; i++) {
    const gy = WATER_Y + 10 + i * 6.4;
    const spread = 26 + i * 3.4;
    const gx = sunX + Math.sin(i * 12.9 + t * 2.2) * spread;
    const gw = 16 + ((i * 37) % 42);
    rr(ctx, gx - gw / 2, gy, gw, 3.4, 2);
    ctx.fill();
  }
  ctx.restore();

  // drifting wave lines
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 7; row++) {
    const wy = WATER_Y + 26 + row * 40;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const yy = wy + Math.sin(x * 0.02 + t * 1.6 + row * 1.8) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // foreground reeds at both edges, framing the water
  const sway = Math.sin(t * 1.4) * 5;
  reedClump(ctx, 34, H - 6, 168, '#2e5d4b', sway);
  reedClump(ctx, 96, H - 2, 128, '#38665a', -sway);
  reedClump(ctx, 1246, H - 4, 176, '#2e5d4b', -sway);
  reedClump(ctx, 1188, H - 2, 118, '#38665a', sway);
}

export function drawJettyAndFisher(ctx, state, lean) {
  const pal = paletteFor(state.timeIndex);
  const t = state.t;
  // jetty planks from the left
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 512, 356, 20);
  ctx.fillStyle = '#7d5836';
  for (let x = 6; x < 350; x += 44) ctx.fillRect(x, 512, 38, 20);
  ctx.fillStyle = '#54381f';
  for (const px of [40, 150, 260, 336]) ctx.fillRect(px, 528, 16, 96);
  // reflection
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 626, 356, 12);
  ctx.restore();
  // crates, bucket, coiled rope
  ctx.fillStyle = '#8a6238';
  rr(ctx, 36, 466, 52, 46, 5); ctx.fill();
  ctx.strokeStyle = '#5d4023'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(36, 489); ctx.lineTo(88, 489); ctx.stroke();
  ctx.fillStyle = '#b8452e';
  ctx.beginPath();
  ctx.moveTo(292, 478); ctx.lineTo(330, 478); ctx.lineTo(324, 512); ctx.lineTo(298, 512); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9c39a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(140, 506, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(140, 500, 22, 7, 0, 0, Math.PI * 2); ctx.stroke();

  // lantern posts
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(112, 392, 8, 122);
  ctx.fillRect(112, 392, 44, 8);
  lantern(ctx, 152, 424, pal.glow, t, false);
  ctx.fillRect(330, 428, 8, 86);
  lantern(ctx, 334, 414, pal.glow, t + 2, false);

  // fisher: leaning figure with hat, scarf and rod
  const fx = 238;
  const fy = 512;
  const leanAngle = lean || 0; // negative leans back against a big fish
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(leanAngle);
  // legs and boots
  ctx.strokeStyle = '#31456b';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(-20, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(26, -6); ctx.stroke();
  ctx.fillStyle = '#2b2118';
  rr(ctx, -36, -12, 30, 12, 5); ctx.fill();
  rr(ctx, 14, -14, 30, 12, 5); ctx.fill();
  // coat
  ctx.fillStyle = '#c65d3b';
  ctx.beginPath();
  ctx.moveTo(-24, -64);
  ctx.quadraticCurveTo(-30, -128, -6, -142);
  ctx.quadraticCurveTo(24, -148, 30, -120);
  ctx.quadraticCurveTo(30, -84, 22, -62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34a2c';
  ctx.fillRect(-24, -80, 50, 9);
  // scarf flying
  ctx.fillStyle = '#f2b544';
  ctx.beginPath();
  const scarfWave = Math.sin(t * 5) * 6;
  ctx.moveTo(-8, -138);
  ctx.quadraticCurveTo(-52, -132 + scarfWave, -78, -112 + scarfWave);
  ctx.quadraticCurveTo(-50, -112, -14, -122);
  ctx.closePath();
  ctx.fill();
  // head and hat
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath(); ctx.arc(6, -160, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(6, -172, 34, 9, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -182, 19, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#264653';
  ctx.beginPath(); ctx.arc(15, -162, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(13, -152, 6, 0.15, 1.5); ctx.stroke();
  // arms to the rod grip
  ctx.strokeStyle = '#c65d3b';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(16, -128); ctx.quadraticCurveTo(48, -116, 66, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -112); ctx.quadraticCurveTo(40, -100, 56, -84); ctx.stroke();
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath(); ctx.arc(67, -95, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(57, -83, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // rod: from hands, bending with tension; returns the tip position
  const bend = state.fight ? Math.min(1, state.fight.tension / 120) : 0.12;
  const gripX = fx + 62 + Math.sin(leanAngle) * 90;
  const gripY = fy - 92;
  const rodAngle = state.phase === 'aim'
    ? -0.9 + state.power * 0.5
    : -0.72 - bend * 0.28;
  const rodLen = 300;
  const tipX = gripX + Math.cos(rodAngle) * rodLen;
  const tipY = gripY + Math.sin(rodAngle) * rodLen + bend * 66;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 18);
  ctx.quadraticCurveTo(
    gripX + Math.cos(rodAngle) * rodLen * 0.55,
    gripY + Math.sin(rodAngle) * rodLen * 0.55 - bend * 18,
    tipX, tipY,
  );
  ctx.stroke();
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 18);
  ctx.quadraticCurveTo(gripX + Math.cos(rodAngle) * rodLen * 0.55, gripY + Math.sin(rodAngle) * rodLen * 0.55 - bend * 18, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#264653';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 16, 5, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY, gripX, gripY };
}

const SHAPE_PROFILES = {
  koi: { depth: 0.42, tail: 0.34, nose: 0.5 },
  eel: { depth: 0.2, tail: 0.22, nose: 0.42 },
  perch: { depth: 0.52, tail: 0.3, nose: 0.46 },
  pike: { depth: 0.3, tail: 0.28, nose: 0.62 },
  carp: { depth: 0.48, tail: 0.32, nose: 0.48 },
  catfish: { depth: 0.46, tail: 0.3, nose: 0.55 },
  snapper: { depth: 0.5, tail: 0.3, nose: 0.44 },
  trout: { depth: 0.4, tail: 0.3, nose: 0.52 },
};

// Draw one fish centred at x,y, length px, facing right unless flipped.
export function drawFish(ctx, fish, x, y, length, angle, options) {
  const opts = options || {};
  const profile = SHAPE_PROFILES[fish.shape] || SHAPE_PROFILES.carp;
  const depth = length * profile.depth;
  const wag = Math.sin((opts.t || 0) * 9 + (opts.phase || 0)) * length * 0.045;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  if (opts.flip) ctx.scale(-1, 1);
  const body = opts.silhouette ? '#1d2733' : fish.body;
  const belly = opts.silhouette ? '#1d2733' : fish.belly;
  const accent = opts.silhouette ? '#1d2733' : fish.accent;
  const fin = opts.silhouette ? '#16202b' : fish.fin;

  // tail fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.34, 0);
  ctx.quadraticCurveTo(-length * (0.34 + profile.tail), -depth * 0.72 + wag, -length * (0.4 + profile.tail), -depth * 0.78 + wag);
  ctx.quadraticCurveTo(-length * 0.46, wag * 0.4, -length * (0.4 + profile.tail), depth * 0.78 + wag);
  ctx.quadraticCurveTo(-length * (0.34 + profile.tail), depth * 0.72 + wag, -length * 0.34, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-length * 0.18, -depth * 0.42);
  ctx.quadraticCurveTo(length * 0.02, -depth * 0.95, length * 0.24, -depth * 0.4);
  ctx.quadraticCurveTo(length * 0.02, -depth * 0.3, -length * 0.18, -depth * 0.42);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -depth / 2, 0, depth / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-length * 0.38, 0);
  ctx.quadraticCurveTo(-length * 0.1, -depth * 0.58, length * 0.22, -depth * 0.42);
  ctx.quadraticCurveTo(length * profile.nose, -depth * 0.18, length * profile.nose, 0);
  ctx.quadraticCurveTo(length * profile.nose, depth * 0.2, length * 0.2, depth * 0.44);
  ctx.quadraticCurveTo(-length * 0.12, depth * 0.58, -length * 0.38, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,10,0.35)';
  ctx.lineWidth = Math.max(1.6, length * 0.012);
  ctx.stroke();

  // pattern, clipped to the body
  if (!opts.silhouette) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = accent;
    ctx.strokeStyle = accent;
    const px = (i) => -length * 0.3 + i * length * 0.13;
    if (fish.pattern === 'spots') {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.ellipse(px(i), Math.sin(i * 2.4) * depth * 0.22, length * 0.055, depth * 0.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fish.pattern === 'stripes') {
      ctx.lineWidth = length * 0.045;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(px(i), -depth * 0.55);
        ctx.quadraticCurveTo(px(i) + length * 0.05, 0, px(i), depth * 0.55);
        ctx.stroke();
      }
    } else if (fish.pattern === 'bands') {
      ctx.lineWidth = length * 0.07;
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(px(i), -depth * 0.6);
        ctx.lineTo(px(i), depth * 0.6);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (fish.pattern === 'scales') {
      ctx.lineWidth = Math.max(1.4, length * 0.014);
      ctx.globalAlpha = 0.6;
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.arc(px(i) + (row % 2) * length * 0.05, -depth * 0.26 + row * depth * 0.26, length * 0.062, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    } else if (fish.pattern === 'chevrons') {
      ctx.lineWidth = length * 0.035;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(px(i) - length * 0.05, -depth * 0.34);
        ctx.lineTo(px(i) + length * 0.05, 0);
        ctx.lineTo(px(i) - length * 0.05, depth * 0.34);
        ctx.stroke();
      }
    } else if (fish.pattern === 'diamonds') {
      for (let i = 0; i < 5; i++) {
        const cx = px(i) + length * 0.04;
        ctx.beginPath();
        ctx.moveTo(cx, -depth * 0.3);
        ctx.lineTo(cx + length * 0.06, 0);
        ctx.lineTo(cx, depth * 0.3);
        ctx.lineTo(cx - length * 0.06, 0);
        ctx.closePath();
        ctx.fill();
      }
    } else if (fish.pattern === 'stars') {
      for (let i = 0; i < 16; i++) {
        const sx = -length * 0.32 + ((i * 53) % 70) / 100 * length;
        const sy = Math.sin(i * 3.1) * depth * 0.3;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(2, length * 0.018), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // gill curve
    ctx.strokeStyle = 'rgba(30,20,10,0.4)';
    ctx.lineWidth = Math.max(2, length * 0.016);
    ctx.beginPath();
    ctx.arc(length * 0.2, 0, depth * 0.4, -1.1, 1.1);
    ctx.stroke();
    ctx.restore();
  }

  // pectoral fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.ellipse(length * 0.12, depth * 0.3, length * 0.11, depth * 0.17, 0.7 + wag * 0.01, 0, Math.PI * 2);
  ctx.fill();

  // catfish whiskers
  if (fish.shape === 'catfish' && !opts.silhouette) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2, length * 0.016);
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(length * 0.46, dir * depth * 0.08);
      ctx.quadraticCurveTo(length * 0.66, dir * depth * 0.3, length * 0.78, dir * depth * 0.18 + wag * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(length * 0.44, dir * depth * 0.16);
      ctx.quadraticCurveTo(length * 0.6, dir * depth * 0.48, length * 0.7, dir * depth * 0.44);
      ctx.stroke();
    }
  }

  // eye and mouth: the face that sells the species
  if (!opts.silhouette) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(length * 0.34, -depth * 0.14, Math.max(3, length * 0.045), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d2733';
    ctx.beginPath(); ctx.arc(length * 0.355, -depth * 0.14, Math.max(1.8, length * 0.026), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(length * 0.365, -depth * 0.18, Math.max(1, length * 0.011), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,15,0.75)';
    ctx.lineWidth = Math.max(2, length * 0.014);
    ctx.beginPath();
    if (opts.openMouth) {
      ctx.fillStyle = '#7f1d2d';
      ctx.beginPath();
      ctx.ellipse(length * 0.47, depth * 0.05, length * 0.045, depth * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.arc(length * 0.44, depth * 0.04, length * 0.045, 0.4, 2.2);
      ctx.stroke();
    }
    // cheek blush for koi and carp
    if (fish.shape === 'koi' || fish.shape === 'carp') {
      ctx.fillStyle = 'rgba(244,114,182,0.45)';
      ctx.beginPath(); ctx.ellipse(length * 0.3, depth * 0.08, length * 0.05, depth * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawShadowFish(ctx, x, y, length, angle, t, phase) {
  ctx.save();
  ctx.globalAlpha = 0.34;
  drawFish(ctx, { shape: 'carp', pattern: 'scales', body: '#0b2e3a', belly: '#0b2e3a', accent: '#0b2e3a', fin: '#0b2e3a' },
    x, y, length, angle, { silhouette: true, t, phase });
  ctx.restore();
}

export function drawBobber(ctx, x, y, t, biting) {
  const bob = Math.sin(t * (biting ? 14 : 3)) * (biting ? 3 : 2.4);
  ctx.save();
  ctx.translate(x, y + bob + (biting ? 7 : 0));
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,10,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -24); ctx.stroke();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.arc(0, -27, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // ripple rings
  ctx.strokeStyle = biting ? 'rgba(255,183,3,0.9)' : 'rgba(255,255,255,0.45)';
  for (let i = 0; i < 3; i++) {
    const phase = ((t * (biting ? 1.6 : 0.55) + i / 3) % 1);
    ctx.lineWidth = 2.6 - phase * 1.4;
    ctx.globalAlpha = 1 - phase * 0.8;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 16 + phase * (biting ? 74 : 46), 5 + phase * (biting ? 20 : 13), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function spawnSplash(state, x, y, count, power) {
  for (let i = 0; i < count; i++) {
    state.splash.push({
      x: x + (Math.random() - 0.5) * 40,
      y,
      vx: (Math.random() - 0.5) * 260 * (power || 1),
      vy: -(120 + Math.random() * 300) * (power || 1),
      life: 0.55 + Math.random() * 0.5,
      size: 2.5 + Math.random() * 5,
    });
  }
}

export function updateAndDrawSplash(ctx, state, dt) {
  state.splash = state.splash.filter((drop) => drop.life > 0);
  ctx.fillStyle = 'rgba(235,250,255,0.92)';
  for (const drop of state.splash) {
    drop.life -= dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vy += 900 * dt;
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, drop.size, 0, Math.PI * 2);
    ctx.fill();
  }
}
