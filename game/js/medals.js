// medals.js - 240 medals: 20 categories, 12 tiers each, all earned in play.
// Every metric is a real tracked stat: catches, releases, returners,
// perfect-hook streaks, distinct legends, families, night and dawn fish,
// deep casts and the rest all feed the medal wall.

export const MEDAL_TIERS = [
  'Bronze', 'Silver', 'Gold', 'Pearl', 'Opal', 'Ruby',
  'Sapphire', 'Amethyst', 'Jade', 'Coral', 'Obsidian', 'Lastlight',
];

export const MEDAL_CATEGORIES = [
  { id: 'catches', name: 'Net Full', metric: 'totalCatches', unit: 'fish landed', thresholds: [1, 10, 30, 60, 110, 180, 280, 420, 600, 850, 1200, 1700] },
  { id: 'releases', name: 'Kind Hands', metric: 'totalReleased', unit: 'fish released', thresholds: [1, 5, 15, 35, 70, 120, 200, 320, 470, 660, 900, 1200] },
  { id: 'returners', name: 'Old Friends', metric: 'returnersLanded', unit: 'returners re-landed', thresholds: [1, 3, 7, 14, 24, 38, 56, 80, 110, 150, 200, 270] },
  { id: 'coins', name: 'Coin Counter', metric: 'coinsEarned', unit: 'coins earned', thresholds: [5000, 30000, 100000, 300000, 700000, 1400000, 2500000, 4200000, 6500000, 9500000, 14000000, 20000000] },
  { id: 'perfect', name: 'Perfect Hook', metric: 'perfectHooks', unit: 'perfect hooks', thresholds: [1, 6, 16, 34, 60, 100, 155, 230, 330, 460, 630, 850] },
  { id: 'perfect-streak', name: 'Flawless Hands', metric: 'bestPerfectStreak', unit: 'perfect hooks in a row', thresholds: [2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22, 27] },
  { id: 'legends', name: 'Legend Touched', metric: 'legendsCaught', unit: 'legend landings', thresholds: [1, 2, 3, 4, 6, 8, 11, 15, 20, 27, 36, 48] },
  { id: 'legends-distinct', name: 'Legend Roster', metric: 'legendsDistinct', unit: 'different legends landed', thresholds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  { id: 'kinds', name: 'Almanac Ink', metric: 'kindsCaught', unit: 'kinds in the log', thresholds: [3, 6, 10, 15, 21, 28, 36, 44, 50, 55, 58, 60] },
  { id: 'families', name: 'Family Album', metric: 'familiesCaught', unit: 'families in the log', thresholds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  { id: 'biggest', name: 'Heavy Water', metric: 'biggestKg', unit: 'kg biggest fish', thresholds: [1.5, 3, 5, 8, 12, 16, 20, 24, 28, 32, 36, 42] },
  { id: 'returner-depth', name: 'Grown Old Together', metric: 'returnerDepth', unit: 'releases of one fish', thresholds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  { id: 'biggest-returner', name: 'The One That Grew', metric: 'biggestReturnerKg', unit: 'kg biggest returner', thresholds: [2, 4, 6, 9, 13, 18, 24, 31, 39, 48, 58, 70] },
  { id: 'streak', name: 'Hot Streak', metric: 'bestStreak', unit: 'catches in a row', thresholds: [3, 5, 8, 12, 17, 23, 30, 40, 52, 66, 84, 105] },
  { id: 'night', name: 'Night Fisher', metric: 'nightCatches', unit: 'fish landed at night', thresholds: [1, 5, 12, 25, 45, 75, 115, 170, 240, 330, 450, 600] },
  { id: 'dawn', name: 'Dawn Fisher', metric: 'dawnCatches', unit: 'fish landed at dawn', thresholds: [1, 5, 12, 25, 45, 75, 115, 170, 240, 330, 450, 600] },
  { id: 'deep-casts', name: 'Far Water', metric: 'deepCasts', unit: 'casts of 30 m or more', thresholds: [1, 8, 20, 40, 70, 115, 175, 260, 380, 540, 750, 1000] },
  { id: 'spots', name: 'Lagoon Walker', metric: 'spotDays', unit: 'spot-days fished', thresholds: [1, 3, 6, 10, 16, 24, 36, 54, 78, 110, 150, 200] },
  { id: 'gear', name: 'Well Equipped', metric: 'gearBought', unit: 'gear pieces bought', thresholds: [1, 2, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21] },
  { id: 'days', name: 'Last Light Keeper', metric: 'daysFished', unit: 'days fished', thresholds: [1, 2, 4, 7, 11, 16, 23, 32, 45, 62, 85, 115] },
];

// The flat list of all 240 medals, in wall order.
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
    points: (tierIndex + 1) * 250,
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
    for (let tier = 0; tier < earned; tier++) points += (tier + 1) * 250;
  }
  return points;
}

export function nextMedalHint(stats) {
  let best = null;
  for (const category of MEDAL_CATEGORIES) {
    const earned = tiersEarnedIn(category, stats);
    if (earned >= MEDAL_TIERS.length) continue;
    const threshold = category.thresholds[earned];
    const value = stats[category.metric] || 0;
    const gap = threshold - value;
    if (!best || gap < best.gap) {
      best = { gap, text: category.name + ' ' + MEDAL_TIERS[earned] + ': ' + value + ' / ' + threshold + ' ' + category.unit };
    }
  }
  return best ? best.text : 'All 240 medals earned. The lagoon is yours.';
}
