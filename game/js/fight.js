// fight.js - the reel fight: tension, surges by temperament, stamina.
// Hold to reel and gain line; release to give line and shed tension.

import { TEMPERAMENTS } from './species.js';
import { RODS } from './gear.js';
import { say } from './state.js';
import { sounds } from './audio.js';
import { spawnSplash } from './art.js';

export function startFight(state, fish, hookQuality) {
  fish.hookQuality = hookQuality;
  state.hooked = fish;
  state.phase = 'fight';
  state.fight = {
    dist: Math.max(7, state.bobber.dist),
    tension: 34 + fish.kg * 2.2,
    stamina: 1,
    surgeT: 1.6 + Math.random() * 1.6,
    surging: false,
    surgeLeft: 0,
    overTensionT: 0,
    leapT: 0,
    reelTickT: 0,
  };
  sounds.hook();
  say(state, hookQuality.toUpperCase() + ' hook! ' + fish.name + ' is on. '
    + TEMPERAMENTS[fish.temperament].advice + '.');
}

// Returns 'landed', 'snapped', 'escaped' or null while the fight runs.
export function updateFight(state, dt, reeling) {
  const fight = state.fight;
  const fish = state.hooked;
  if (!fight || !fish) return null;
  const rod = RODS[state.rodIndex];
  const temperament = TEMPERAMENTS[fish.temperament];
  const weight = Math.min(2.4, 0.55 + fish.kg * 0.13);

  fight.surgeT -= dt;
  if (!fight.surging && fight.surgeT <= 0) {
    fight.surging = true;
    fight.surgeLeft = 0.9 + Math.random() * 0.9;
    sounds.surge();
    spawnSplash(state, fishScreenX(state), 486, 22, 1.1);
  }
  if (fight.surging) {
    fight.surgeLeft -= dt;
    if (fight.surgeLeft <= 0) {
      fight.surging = false;
      fight.surgeT = (2.4 + Math.random() * 2.2) / temperament.surge;
    }
  }

  const surgePull = fight.surging ? temperament.surge * weight : 0;
  if (reeling) {
    const gain = (2.5 * rod.reelSpeed) / weight * (fight.surging ? 0.32 : 1);
    fight.dist -= gain * dt;
    fight.tension += (26 * weight + surgePull * 58) * dt;
    fight.reelTickT -= dt;
    if (fight.reelTickT <= 0) {
      fight.reelTickT = 0.09;
      sounds.reelTick();
    }
  } else {
    fight.dist += (fight.surging ? temperament.runSpeed * weight * 1.5 : 0.35) * dt;
    fight.tension -= 46 * dt;
  }
  if (fight.surging && !reeling) fight.tension += surgePull * 12 * dt;
  fight.tension = Math.max(4, fight.tension);

  // Stamina drains fastest when tension sits in the sweet zone.
  const tensionFrac = fight.tension / rod.tensionLimit;
  const sweet = tensionFrac > 0.35 && tensionFrac < 0.85 ? 1 : 0.45;
  fight.stamina -= dt * 0.055 * sweet * (reeling ? 1.25 : 0.7) / weight;
  fight.stamina = Math.max(0, fight.stamina);

  if (fight.tension > rod.tensionLimit) {
    fight.overTensionT += dt;
    if (fight.overTensionT > 0.55) return 'snapped';
  } else {
    fight.overTensionT = Math.max(0, fight.overTensionT - dt * 2);
  }

  fight.leapT += dt;
  if (fight.dist <= 2.2 || (fight.stamina <= 0 && fight.dist <= 6)) return 'landed';
  if (fight.dist > 52) return 'escaped';
  return null;
}

// Where the fish is on screen, from its distance: near the jetty when close.
export function fishScreenX(state) {
  const fight = state.fight;
  if (!fight) return state.bobber.x;
  const frac = Math.min(1, Math.max(0, fight.dist / 46));
  return 430 + frac * 720;
}

export function fishScreenY(state) {
  const fight = state.fight;
  if (!fight) return 500;
  const leap = Math.max(0, Math.sin(fight.leapT * 1.9)) ** 3;
  const nearSurface = fight.stamina < 0.55 || fight.surging ? 1 : 0.35;
  return 512 - leap * 150 * nearSurface;
}

export function fishLeapAngle(state) {
  const fight = state.fight;
  if (!fight) return 0;
  return Math.cos(fight.leapT * 1.9) * -0.55;
}
