// economy.js - the money math and the one rule of the lagoon.
// Keep a fish and it pays now. Release it and it grows +40% in size and
// value, remembers your bait, and may come back as a named returner.

export const RELEASE_GROWTH = 1.4; // +40% per release, exactly as the banner says
export const HOOK_MULTIPLIERS = { perfect: 1.5, good: 1.15, late: 1.0 };
export const RETURNER_BONUS_PER_RELEASE = 300;

export function formatCoins(amount) {
  return Math.round(amount).toLocaleString('en-GB') + 'c';
}

// Full itemised value of a landed fish. Every line is shown on the catch card.
export function valueBreakdown(fish) {
  const base = Math.round(fish.kg * fish.pricePerKg);
  const hookMul = HOOK_MULTIPLIERS[fish.hookQuality] || 1;
  const afterHook = Math.round(base * hookMul);
  const returnerBonus = fish.releases ? fish.releases * RETURNER_BONUS_PER_RELEASE : 0;
  const total = afterHook + returnerBonus;
  const lines = [
    fish.kg.toFixed(2) + ' kg x ' + fish.pricePerKg + 'c/kg = ' + formatCoins(base),
  ];
  if (hookMul > 1) {
    lines.push(fish.hookQuality.toUpperCase() + ' hook x' + hookMul + ' = ' + formatCoins(afterHook));
  }
  if (returnerBonus > 0) {
    lines.push('returner bonus +' + formatCoins(returnerBonus) + ' (released x' + fish.releases + ')');
  }
  lines.push('TOTAL ' + formatCoins(total));
  return { base, hookMul, afterHook, returnerBonus, total, lines };
}

const RETURNER_TITLES = ['Old', 'Grandma', 'Grandpa', 'Auntie', 'Captain', 'Widow', 'King', 'Sister', 'Uncle', 'Mother'];

// Turn a released fish into a named returner that lives in the lagoon.
export function makeReturner(fish, baitId, spotIndex, serial) {
  const shortName = fish.name.replace(/^(Gilded|Elder) /, '').split(' ')[0];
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

export function scoreTotal(state, medalPointsValue) {
  return state.coins + medalPointsValue;
}
