// legends.js - the twelve named legends and when each one will bite.
// Two legends live at every spot, one on the day side and one on the
// night side, so Legend Hunt always has a named target at any hour.

import { LEGENDS } from './species.js';

export function legendsAtSpot(spotIndex) {
  return LEGENDS.filter((legend) => legend.spot === spotIndex);
}

export function legendNamesAtSpot(spotIndex) {
  return legendsAtSpot(spotIndex)
    .map((legend) => legend.name + ' at ' + legend.time.toUpperCase())
    .join(', ');
}

// The legend that could bite this cast, or null. A legend only bites at
// its own spot at its own time, and deeper casts tempt it more.
export function legendForCast(spotIndex, timeId, depthBonus, random) {
  const rng = random || Math.random;
  const candidates = LEGENDS.filter(
    (legend) => legend.spot === spotIndex && legend.time === timeId,
  );
  if (candidates.length === 0) return null;
  if (rng() >= 0.05 + depthBonus * 0.09) return null;
  const legend = candidates[Math.floor(rng() * candidates.length)];
  const kg = legend.kg[0] + rng() * (legend.kg[1] - legend.kg[0]);
  return {
    ...legend, kindId: null, legendId: legend.id, isLegend: true,
    kg: Math.round(kg * 100) / 100, releases: 0,
    hint: 'something enormous is moving below',
  };
}

// Roster rows for the almanac: every legend with where and when it lives,
// and whether it has been landed yet.
export function legendRoster(legendLog) {
  return LEGENDS.map((legend) => ({
    legend,
    entry: legendLog[legend.id] || null,
    landed: Boolean(legendLog[legend.id]),
  }));
}

export function legendsLandedCount(legendLog) {
  return LEGENDS.filter((legend) => legendLog[legend.id]).length;
}
