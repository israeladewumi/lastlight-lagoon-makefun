// medals.js - 96 medals: 12 categories, 8 tiers each, all earned in play.

export const MEDAL_TIERS = ['Bronze', 'Silver', 'Gold', 'Pearl', 'Opal', 'Ruby', 'Sapphire', 'Lastlight'];

export const MEDAL_CATEGORIES = [
  { id: 'catches', name: 'Net Full', metric: 'totalCatches', unit: 'fish landed', thresholds: [1, 10, 30, 60, 110, 180, 280, 420] },
  { id: 'releases', name: 'Kind Hands', metric: 'totalReleased', unit: 'fish released', thresholds: [1, 5, 15, 35, 70, 120, 200, 320] },
  { id: 'returners', name: 'Old Friends', metric: 'returnersLanded', unit: 'returners re-landed', thresholds: [1, 3, 7, 14, 24, 38, 56, 80] },
  { id: 'coins', name: 'Coin Counter', metric: 'coinsEarned', unit: 'coins earned', thresholds: [500, 3000, 10000, 30000, 70000, 140000, 250000, 420000] },
  { id: 'perfect', name: 'Perfect Hook', metric: 'perfectHooks', unit: 'perfect hooks', thresholds: [1, 6, 16, 34, 60, 100, 155, 230] },
  { id: 'legends', name: 'Legend Touched', metric: 'legendsCaught', unit: 'legend landings', thresholds: [1, 2, 3, 4, 6, 8, 11, 15] },
  { id: 'kinds', name: 'Almanac Ink', metric: 'kindsCaught', unit: 'kinds in the log', thresholds: [3, 6, 10, 14, 18, 21, 23, 24] },
  { id: 'biggest', name: 'Heavy Water', metric: 'biggestKg', unit: 'kg biggest fish', thresholds: [1.5, 3, 5, 8, 12, 16, 20, 26] },
  { id: 'streak', name: 'Hot Streak', metric: 'bestStreak', unit: 'catches in a row', thresholds: [3, 5, 8, 12, 17, 23, 30, 40] },
  { id: 'spots', name: 'Lagoon Walker', metric: 'spotDays', unit: 'spot-days fished', thresholds: [1, 3, 6, 10, 16, 24, 36, 54] },
  { id: 'gear', name: 'Well Equipped', metric: 'gearBought', unit: 'gear pieces bought', thresholds: [1, 2, 3, 5, 7, 9, 11, 12] },
  { id: 'days', name: 'Last Light Keeper', metric: 'daysFished', unit: 'days fished', thresholds: [1, 2, 4, 7, 11, 16, 23, 32] },
];

// The flat list of all 96 medals, in wall order.
export const MEDALS = MEDAL_CATEGORIES.flatMap((category) =>
  MEDAL_TIERS.map((tier, tierIndex) => ({
    id: category.id + '-' + tierIndex,
    category: category.id,
    name: category.name,
    tier,
    tierIndex,
    metric: category.metric,
    unit: category.unit,
    threshold: category.thresholds[tierIndex],
    points: (tierIndex + 1) * 25,
  })),
);

export function tiersEarnedIn(category, stats) {
  const value = stats[category.metric] || 0;
  let earned = 0;
  for (const threshold of category.thresholds) {
    if (value >= threshold) earned += 1;
  }
  return earned;
}

export function medalsEarned(stats) {
  return MEDAL_CATEGORIES.reduce((sum, category) => sum + tiersEarnedIn(category, stats), 0);
}

export function medalPoints(stats) {
  let points = 0;
  for (const category of MEDAL_CATEGORIES) {
    const earned = tiersEarnedIn(category, stats);
    for (let tier = 0; tier < earned; tier++) points += (tier + 1) * 25;
  }
  return points;
}

export function nextMedalHint(stats) {
  let best = null;
  for (const category of MEDAL_CATEGORIES) {
    const earned = tiersEarnedIn(category, stats);
    if (earned >= 8) continue;
    const threshold = category.thresholds[earned];
    const value = stats[category.metric] || 0;
    const gap = threshold - value;
    if (!best || gap < best.gap) {
      best = { gap, text: category.name + ' ' + MEDAL_TIERS[earned] + ': ' + value + ' / ' + threshold + ' ' + category.unit };
    }
  }
  return best ? best.text : 'All 96 medals earned. The lagoon is yours.';
}
