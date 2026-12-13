// almanac.js - the catalog behind the almanac screen: the 60-kind matrix
// (12 families across, 5 grades down), the 12-legend roster and the
// 240-medal wall, all read straight from the live game data.

import { FAMILIES, GRADES, KINDS } from './species.js';
import { MEDAL_CATEGORIES, tiersEarnedIn } from './medals.js';

// One column per family, one row per grade, each cell the kind plus its
// log entry (or null when that kind has never been landed).
export function catalogMatrix(log) {
  return GRADES.map((grade) => ({
    grade,
    cells: FAMILIES.map((family) => {
      const kind = KINDS.find(
        (candidate) => candidate.family === family.id && candidate.grade === grade.id,
      );
      return { family, kind, entry: log[kind.id] || null };
    }),
  }));
}

export function kindsLoggedCount(log) {
  return KINDS.filter((kind) => log[kind.id]).length;
}

export function familiesLoggedCount(log) {
  const seen = new Set();
  for (const kind of KINDS) {
    if (log[kind.id]) seen.add(kind.family);
  }
  return seen.size;
}

// Medal wall rows: each of the 20 categories with how many of its
// 12 tiers are earned, for the pip wall on the almanac screen.
export function medalWallRows(stats) {
  return MEDAL_CATEGORIES.map((category) => ({
    category,
    earned: tiersEarnedIn(category, stats),
    tiers: category.thresholds.length,
  }));
}
