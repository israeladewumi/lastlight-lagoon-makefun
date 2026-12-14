// modes.js - the 3 ways to fish Lastlight Lagoon.
// Day Trip races the clock, Legend Hunt names one target fish,
// Zen removes the clock and keeps the light.

export const MODES = [
  { id: 'day-trip', name: 'Day Trip', note: 'One day, 240 seconds, biggest ledger wins', daySeconds: 240 },
  { id: 'legend-hunt', name: 'Legend Hunt', note: 'Land the named legend of this spot', daySeconds: 300 },
  { id: 'zen', name: 'Zen', note: 'No clock. The lagoon, the line, the light', daySeconds: 0 },
];

export function modeOf(state) {
  return MODES[state.modeIndex];
}

export function nextModeIndex(state) {
  return (state.modeIndex + 1) % MODES.length;
}

export function modeHasClock(state) {
  return modeOf(state).daySeconds > 0;
}
