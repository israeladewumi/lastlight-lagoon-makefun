// returners.js - the one rule, as a system.
// Release a fish and it grows +40% in size and value, takes a name,
// remembers your bait, and swims home to its spot as an investment.

import { formatCoins, RELEASE_GROWTH, RETURNER_BONUS_PER_RELEASE } from './economy.js';

export const RETURNER_TITLES = [
  'Old', 'Grandma', 'Grandpa', 'Auntie', 'Captain',
  'Widow', 'King', 'Sister', 'Uncle', 'Mother',
];

export function grownKg(kg, releases) {
  return Math.round(kg * Math.pow(RELEASE_GROWTH, releases) * 100) / 100;
}

export function sizeFactorFor(releases) {
  return Math.round(Math.pow(RELEASE_GROWTH, releases) * 100) / 100;
}

// Turn a released fish into a named returner that lives in the lagoon.
export function makeReturner(fish, baitId, spotIndex, serial) {
  const shortName = fish.name.replace(/^(Gilded|Elder) /, '').split(' ')[0];
  const title = RETURNER_TITLES[serial % RETURNER_TITLES.length];
  const releases = (fish.releases || 0) + 1;
  return {
    name: title + ' ' + shortName,
    kindId: fish.kindId || null,
    legendId: fish.legendId || null,
    fishName: fish.name,
    releases,
    sizeFactor: sizeFactorFor(releases),
    kg: grownKg(fish.kg, 1),
    pricePerKg: Math.round(fish.pricePerKg * RELEASE_GROWTH),
    rememberedBait: baitId,
    homeSpot: spotIndex,
  };
}

export function returnerWorth(returner) {
  return Math.round(returner.kg * returner.pricePerKg)
    + returner.releases * RETURNER_BONUS_PER_RELEASE;
}

export function returnerLine(returner) {
  return returner.name + ' released x' + returner.releases
    + ', now ' + returner.sizeFactor.toFixed(2) + 'x, '
    + returner.kg.toFixed(2) + ' kg, worth ' + formatCoins(returnerWorth(returner)) + ' if landed';
}

// A returner bites faster on the bait it remembers, slower on anything else.
export function baitMemoryMultiplier(returner, baitId) {
  if (!returner) return 1;
  return returner.rememberedBait === baitId ? 1.8 : 0.55;
}

export function swimmingWorth(returners) {
  return returners.reduce((sum, returner) => sum + returnerWorth(returner), 0);
}

export function returnersAtSpot(returners, spotIndex) {
  return returners.filter((returner) => returner.homeSpot === spotIndex);
}
