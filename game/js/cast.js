// cast.js - aiming, charging power, and the bobber's flight.
// Distance matters: deeper water holds bigger, rarer fish.

import { RODS } from './gear.js';
import { rollWind } from './spots.js';
import { say } from './state.js';
import { sounds } from './audio.js';
import { spawnSplash } from './art.js';

export const JETTY_X = 330;
export const WATER_LINE = 470;

export function castDistance(state) {
  const rod = RODS[state.rodIndex];
  return 6 + state.power * 26 + rod.castBonus + state.wind * 0.5;
}

// Map a cast distance in metres to a point on the water.
export function bobberPoint(dist) {
  const frac = Math.min(1, Math.max(0, (dist - 4) / 46));
  return {
    x: 470 + frac * 700,
    y: WATER_LINE - 26 + frac * 96,
  };
}

export function beginCharge(state) {
  if (state.phase !== 'aim') return;
  state.charging = true;
  state.power = 0;
}

export function updateCharge(state, dt) {
  if (!state.charging || state.phase !== 'aim') return;
  state.power = Math.min(1, state.power + dt * 0.85);
}

export function releaseCast(state) {
  if (state.phase !== 'aim' || !state.charging) return false;
  state.charging = false;
  const dist = castDistance(state);
  const target = bobberPoint(dist);
  state.bobber.dist = Math.round(dist * 10) / 10;
  state.castFrom = { x: 560, y: 268 };
  state.castTo = target;
  state.castT = 0;
  state.phase = 'casting';
  sounds.cast();
  return true;
}

export function updateCastFlight(state, dt) {
  if (state.phase !== 'casting') return;
  state.castT += dt * 1.5;
  const t = Math.min(1, state.castT);
  const from = state.castFrom;
  const to = state.castTo;
  state.bobber.x = from.x + (to.x - from.x) * t;
  const arc = Math.sin(t * Math.PI) * 190;
  state.bobber.y = from.y + (to.y - from.y) * t - arc;
  if (t >= 1) {
    state.bobber.x = to.x;
    state.bobber.y = to.y;
    state.phase = 'waiting';
    state.waitTimer = 0;
    spawnSplash(state, to.x, to.y + 4, 16, 0.55);
    sounds.splash();
    say(state, 'Cast ' + state.bobber.dist + ' m. Read the shadows circling your bobber.');
  }
}

export function resetToAim(state, message) {
  state.phase = 'aim';
  state.power = 0;
  state.charging = false;
  state.hooked = null;
  state.fight = null;
  state.shadows = [];
  state.wind = rollWind(Math.random);
  if (message) say(state, message);
}

// The dotted aim arc shown while charging.
export function drawAimArc(ctx, state) {
  if ((state.phase !== 'aim' && !state.showAimArc) || state.power <= 0.02) return;
  const dist = castDistance(state);
  const target = bobberPoint(dist);
  const from = { x: 560, y: 268 };
  ctx.save();
  ctx.fillStyle = 'rgba(255,247,230,0.95)';
  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    const x = from.x + (target.x - from.x) * t;
    const y = from.y + (target.y - from.y) * t - Math.sin(t * Math.PI) * 190;
    ctx.beginPath();
    ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(target.x, target.y + 6, 34, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '800 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 5;
  ctx.fillText(Math.round(dist) + ' m', target.x, target.y - 26);
  ctx.restore();
}
