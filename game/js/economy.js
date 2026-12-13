// economy.js - the money math and the one rule of the lagoon.
// Keep a fish and it pays now. Release it and it grows +40% in size and
// value, remembers your bait, and may come back as a named returner.

export const RELEASE_GROWTH = 1.4; // +40% per release, exactly as the banner says
export const HOOK_MULTIPLIERS = { perfect: 1.5, good: 1.15, late: 1.0 };
export const RETURNER_BONUS_PER_RELEASE = 3000;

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

// Released fish themselves live in returners.js: naming, growth,
// bait memory and what a returner is worth when it comes back.

export function scoreTotal(state, medalPointsValue) {
  return state.coins + medalPointsValue;
}
