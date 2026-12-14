// progression.js - what the player has earned and what is next.
// Almanac kinds, landed legends, medals, swimming returners and the
// score math, all read from the same state the game actually tracks.

import { KINDS } from './species.js';
import { LEGENDS, legendsLanded, nextLegendTarget } from './legends.js';
import { medalsEarned, medalPoints, nextMedalHint } from './medals.js';
import { formatCoins } from './economy.js';
import { swimmingWorth } from './returners.js';
import { SPOTS } from './spots.js';

export function almanacProgress(state) {
  return { caught: Object.keys(state.log).length, total: KINDS.length };
}

export function legendProgress(state) {
  return { caught: legendsLanded(state.legendLog), total: LEGENDS.length };
}

export function medalProgress(state) {
  return { earned: medalsEarned(state.stats), total: 96, points: medalPoints(state.stats) };
}

export function progressionLine(state) {
  const kinds = almanacProgress(state);
  const legends = legendProgress(state);
  const medals = medalProgress(state);
  return 'ALMANAC ' + kinds.caught + '/' + kinds.total
    + ' - LEGENDS ' + legends.caught + '/' + legends.total
    + ' - MEDALS ' + medals.earned + '/' + medals.total;
}

export function scoreBreakdownLine(state) {
  const medals = medalProgress(state);
  const total = state.coins + medals.points;
  return 'SCORE = purse ' + formatCoins(state.coins)
    + ' + medal points ' + medals.points.toLocaleString('en-GB')
    + ' = ' + total.toLocaleString('en-GB');
}

export function swimmingLine(state) {
  if (!state.returners.length) return 'No returners swimming yet.';
  return 'RETURNERS ' + state.returners.length + ' swimming - worth '
    + formatCoins(swimmingWorth(state.returners));
}

export function nextGoals(state) {
  const goals = [];
  const legend = nextLegendTarget(state.legendLog);
  if (legend) {
    goals.push('Land ' + legend.name + ': '
      + SPOTS[legend.spot].name + ' at ' + legend.time);
  }
  const kinds = almanacProgress(state);
  if (kinds.caught < kinds.total) {
    goals.push('Almanac: ' + (kinds.total - kinds.caught) + ' kinds still missing');
  }
  goals.push('Next medal: ' + nextMedalHint(state.stats));
  return goals;
}
