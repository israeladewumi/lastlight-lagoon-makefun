// state.js - one state object for the whole game, and the three modes.

export const MODES = [
  { id: 'day-trip', name: 'Day Trip', note: 'One day, 240 seconds, biggest ledger wins', daySeconds: 240 },
  { id: 'legend-hunt', name: 'Legend Hunt', note: 'Land the named legend of this spot', daySeconds: 300 },
  { id: 'zen', name: 'Zen', note: 'No clock. The lagoon, the line, the light', daySeconds: 0 },
];

export const RULE_TEXT = 'RELEASE IT AND IT COMES BACK BIGGER: EVERY FISH YOU LET GO GROWS +40% AND REMEMBERS YOUR BAIT';
export const TITLE_TEXT = 'LASTLIGHT LAGOON: 60 FISH KINDS, 12 LEGENDS, 240 MEDALS, 1 RULE';

export function freshStats() {
  return {
    totalCatches: 0, totalReleased: 0, returnersLanded: 0, coinsEarned: 0,
    perfectHooks: 0, perfectStreak: 0, bestPerfectStreak: 0,
    legendsCaught: 0, legendsDistinct: 0, kindsCaught: 0, familiesCaught: 0,
    biggestKg: 0, returnerDepth: 0, biggestReturnerKg: 0,
    bestStreak: 0, nightCatches: 0, dawnCatches: 0, deepCasts: 0,
    spotsFished: 1, spotDays: 1, gearBought: 0, daysFished: 1,
  };
}

export function createState() {
  return {
    screen: 'lagoon', // lagoon | almanac | ledger
    phase: 'aim', // aim | casting | waiting | bite | fight | catch | escaped
    modeIndex: 0,
    day: 1,
    timeIndex: 2, // start at dusk, the best light
    spotIndex: 1, // Lantern Jetty
    spotsVisited: [1],
    coins: 3500,
    catchesToday: 0,
    releasedToday: 0,
    coinsToday: 0,
    streak: 0,
    dayTimer: MODES[0].daySeconds,
    clockMinutes: 18 * 60 + 25,
    wind: 1.8,
    rodIndex: 0, baitIndex: 0, lureIndex: 0,
    ownedRods: [true, false, false, false, false, false, false, false],
    ownedBaits: [true, false, false, false, false, false, false, false, false, false],
    ownedLures: [true, false, false, false, false, false],
    log: {}, // kindId -> { count, bestKg }
    legendLog: {}, // legendId -> { count, bestKg }
    returners: [],
    returnerSerial: 0,
    ledger: [], // { label, coins } for today
    stats: freshStats(),
    message: 'Hold SPACE or mouse to charge your cast. Release to throw.',
    messageTimer: 0,
    aimAngle: -0.62,
    power: 0,
    charging: false,
    castT: 0,
    bobber: { x: 760, y: 470, dist: 18 },
    shadows: [],
    waitTimer: 0,
    biteTimer: 0,
    biteWindow: 0.9,
    hooked: null, // the fish on the line
    fight: null, // { dist, tension, stamina, surgeT, surge, lean }
    catchCard: null,
    splash: [],
    ripples: [],
    clickZones: [],
    keys: {},
    mouse: { x: 640, y: 360, down: false },
    muted: false,
    stage: 0,
    frozen: false,
    t: 0,
  };
}

export function modeOf(state) {
  return MODES[state.modeIndex];
}

export function say(state, text) {
  state.message = text;
  state.messageTimer = 6;
}

export function recordLedger(state, label, coins) {
  state.ledger.push({ label, coins });
}

export function ledgerTotal(state) {
  return state.ledger.reduce((sum, entry) => sum + entry.coins, 0);
}
