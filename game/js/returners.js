// returners.js - the one rule made flesh: every fish you release grows
// +40% in size and value, takes a name, and remembers your bait.
// Release the same fish three times and it is 2.74x the fish you caught,
// biting the bait it remembers 80% faster and anything else 45% slower.

import { RELEASE_GROWTH, RETURNER_BONUS_PER_RELEASE, formatCoins } from './economy.js';

const RETURNER_TITLES = [
  'Old', 'Grandma', 'Grandpa', 'Auntie', 'Captain',
  'Widow', 'King', 'Sister', 'Uncle', 'Mother', 'Cousin', 'Brother',
];

// Turn a released fish into a named returner that lives in the lagoon.
export function makeReturner(fish, baitId, spotIndex, serial) {
  const shortName = fish.name
    .replace(/^(Fry|Gilded|Elder|Ancient) /, '')
    .replace(/^The /, '')
    .split(' ')[0];
  const title = RETURNER_TITLES[serial % RETURNER_TITLES.length];
  const releases = (fish.releases || 0) + 1;
  const sizeFactor = Math.round(Math.pow(RELEASE_GROWTH, releases) * 100) / 100;
  return {
    name: title + ' ' + shortName,
    kindId: fish.kindId || null,
    legendId: fish.legendId || null,
    fishName: fish.name,
    releases,
    sizeFactor,
    kg: Math.round(fish.kg * RELEASE_GROWTH * 100) / 100,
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

// Returners waiting at one spot, biggest first, for the map and ledger.
export function returnersAtSpot(returners, spotIndex) {
  return returners
    .filter((returner) => returner.homeSpot === spotIndex)
    .sort((a, b) => b.kg - a.kg);
}
