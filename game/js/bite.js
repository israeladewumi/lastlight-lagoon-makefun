// bite.js - who is down there, the shadows that hint at it, the bite
// telegraph, and the hook timing window. Reading beats mashing.

import { FAMILIES, KINDS, familyById } from './species.js';
import { legendForCast } from './legends.js';
import { SPOTS, TIMES, spotTimeWeight, biteSpeedFor } from './spots.js';
import { BAITS, LURES } from './gear.js';
import { baitMemoryMultiplier } from './returners.js';
import { say } from './state.js';
import { sounds } from './audio.js';
import { drawShadowFish, txtShadow } from './art.js';

// Deep casts reach the old fish: Elder and Ancient grades wake up with
// depth, while Fry stay in the warm shallows near the jetty.
function gradeDepthWeight(grade, depthBonus) {
  if (grade === 'ancient') return 0.35 + depthBonus * 2.2;
  if (grade === 'elder') return 0.5 + depthBonus * 1.6;
  if (grade === 'fry') return 1.25 - depthBonus * 0.55;
  return 1;
}

function weightedPick(entries, random) {
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = random() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry.value;
  }
  return entries[entries.length - 1].value;
}

// Decide which fish will bite this cast, honouring spot, time, bait,
// lure, cast depth, returner memory and the legend rules.
export function pickBitingFish(state, random) {
  const rng = random || Math.random;
  const spot = SPOTS[state.spotIndex];
  const time = TIMES[state.timeIndex];
  const bait = BAITS[state.baitIndex];
  const depthBonus = Math.min(1, state.bobber.dist / 40);

  // A returner that remembers this bait may come back for it.
  const homeReturners = state.returners.filter((r) => r.homeSpot === state.spotIndex);
  for (const returner of homeReturners) {
    const chance = 0.16 * baitMemoryMultiplier(returner, bait.id);
    if (rng() < chance) {
      const kind = KINDS.find((k) => k.id === returner.kindId) || KINDS[0];
      return {
        ...kind, kindId: kind.id, name: returner.name + ' (' + returner.fishName + ')',
        kg: returner.kg, pricePerKg: returner.pricePerKg,
        releases: returner.releases, returnerName: returner.name,
        isLegend: false, hint: 'a shadow you know by heart',
      };
    }
  }

  // Legends: two live at every spot, each only at its own time of day,
  // and deeper casts tempt whichever legend is awake.
  const legend = legendForCast(state.spotIndex, time.id, depthBonus, rng);
  if (legend) return legend;

  const familyEntries = FAMILIES.map((family) => {
    let weight = spotTimeWeight(spot, time, family);
    if (bait.attracts === family.id) weight *= 2.6;
    if (family.deep) weight *= 0.55 + depthBonus * 1.5;
    return { value: family, weight };
  });
  const family = weightedPick(familyEntries, rng);
  const gradeEntries = KINDS.filter((k) => k.family === family.id)
    .map((kind) => ({
      value: kind,
      weight: kind.rarity * gradeDepthWeight(kind.grade, depthBonus),
    }));
  const kind = weightedPick(gradeEntries, rng);
  const kg = kind.minKg + rng() * (kind.maxKg - kind.minKg);
  return {
    ...kind, kindId: kind.id, legendId: null, isLegend: false,
    kg: Math.round(kg * 100) / 100, releases: 0, hint: family.hint,
  };
}

export function secondsUntilBite(state, fish, random) {
  const rng = random || Math.random;
  const spot = SPOTS[state.spotIndex];
  const time = TIMES[state.timeIndex];
  const bait = BAITS[state.baitIndex];
  const lure = LURES[state.lureIndex];
  let speed = biteSpeedFor(spot, time, bait, lure);
  if (fish.returnerName) {
    const returner = state.returners.find((r) => r.name === fish.returnerName);
    speed *= baitMemoryMultiplier(returner, bait.id);
  }
  if (familyById(fish.family) && bait.attracts === fish.family) speed *= 1.25;
  return Math.max(1.1, (2.6 + rng() * 3.4) / speed);
}

// Shadows circle the bobber while waiting: size and speed hint the species.
export function spawnShadows(state, fish) {
  const count = 3 + Math.floor(Math.random() * 3);
  state.shadows = [];
  for (let i = 0; i < count; i++) {
    const isBiter = i === 0;
    state.shadows.push({
      angle: Math.random() * Math.PI * 2,
      radius: 90 + Math.random() * 150,
      speed: (fish.temperament === 'runner' || fish.temperament === 'thrashing' ? 0.85 : 0.42)
        * (0.8 + Math.random() * 0.5) * (i % 2 ? 1 : -1),
      length: isBiter ? 90 + fish.kg * 16 : 70 + Math.random() * 90,
      isBiter,
      phase: Math.random() * 6,
    });
  }
}

export function updateWaiting(state, dt) {
  if (state.phase !== 'waiting') return;
  state.waitTimer -= dt;
  for (const shadow of state.shadows) {
    shadow.angle += shadow.speed * dt;
    if (shadow.isBiter) shadow.radius = Math.max(38, shadow.radius - dt * 26);
  }
  if (Math.random() < dt * 0.5) sounds.plip();
  if (state.waitTimer <= 0) {
    state.phase = 'bite';
    state.biteTimer = 0;
    const lure = LURES[state.lureIndex];
    state.biteWindow = 0.85 * lure.hookWindow;
    sounds.bite();
    say(state, 'BITE! Hook it now: fast is PERFECT and worth x1.5.');
  }
}

export function hookAttempt(state) {
  if (state.phase !== 'bite') return null;
  const frac = state.biteTimer / state.biteWindow;
  if (frac <= 0.38) return 'perfect';
  if (frac <= 0.75) return 'good';
  return 'late';
}

export function updateBite(state, dt) {
  if (state.phase !== 'bite') return false;
  state.biteTimer += dt;
  return state.biteTimer > state.biteWindow; // true when the fish spits the hook
}

export function drawShadowsAndHints(ctx, state, showHints) {
  const bob = state.bobber;
  for (const shadow of state.shadows) {
    const x = bob.x + Math.cos(shadow.angle) * shadow.radius;
    const y = bob.y + 34 + Math.sin(shadow.angle) * shadow.radius * 0.32;
    const heading = shadow.angle + (shadow.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
    drawShadowFish(ctx, x, y, shadow.length, heading * 0.28, state.t, shadow.phase);
    if (!showHints) continue;
    const label = shadow.label
      || (shadow.isBiter && state.hooked ? 'shadow hint: ' + state.hooked.hint : null);
    if (!label) continue;
    // Labels normally sit under their shadow, but the bottom info strip
    // (score strip from y=612, controls panel, rule banner) is drawn over
    // the water, so a low shadow's label would be hidden behind it.
    // Flip those labels above their shadow and clamp them clear of the
    // strip, and keep the whole label on screen horizontally.
    let labelY = y + 52;
    if (labelY > 598) labelY = Math.min(y - 46, 548);
    if (shadow.labelY) labelY = shadow.labelY;
    ctx.font = '800 16px "Trebuchet MS", "Segoe UI", sans-serif';
    const halfWidth = ctx.measureText(label).width / 2;
    const labelX = Math.max(halfWidth + 10,
      Math.min(1270 - halfWidth, shadow.labelX || x));
    txtShadow(ctx, label, labelX, labelY, 16, '#ffe9b8', 'center', 800);
  }
}

export function drawBiteTelegraph(ctx, state) {
  if (state.phase !== 'bite') return;
  const bob = state.bobber;
  const pulse = 1 + Math.sin(state.t * 18) * 0.16;
  ctx.save();
  ctx.translate(bob.x + 44, bob.y - 86);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  txtShadow(ctx, '!', 0, 2, 40, '#ffffff', 'center', 900);
  ctx.restore();
  // hook window bar draining above the bobber
  const frac = Math.max(0, 1 - state.biteTimer / state.biteWindow);
  ctx.fillStyle = 'rgba(20,28,42,0.85)';
  ctx.fillRect(bob.x - 70, bob.y - 128, 140, 16);
  ctx.fillStyle = frac > 0.62 ? '#9fe8b1' : frac > 0.25 ? '#ffb703' : '#e63946';
  ctx.fillRect(bob.x - 67, bob.y - 125, 134 * frac, 10);
  txtShadow(ctx, 'HOOK NOW', bob.x, bob.y - 146, 19, '#ffffff', 'center', 900);
}
