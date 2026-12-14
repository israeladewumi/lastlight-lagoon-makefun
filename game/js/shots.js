// shots.js - staged screenshot scenes for ?stage=1..4.
// Each stage is a rich late-game moment of the real game, held still:
// the same state, drawing and numbers a player would see on day 7.

import { KINDS, LEGENDS, kindById } from './species.js';
import { spawnSplash } from './art.js';

// A believable day-7 save: 17 caught today, 41 of 96 medals, gear bought,
// 19 of 24 kinds logged, 2 legends landed, returners growing offshore.
function lateGame(state) {
  state.day = 7;
  state.coins = 18420;
  state.catchesToday = 17;
  state.releasedToday = 4;
  state.streak = 6;
  state.rodIndex = 2;
  state.baitIndex = 5;
  state.lureIndex = 1;
  state.ownedRods = [true, true, true, false, false];
  state.ownedBaits = [true, true, true, true, false, true];
  state.ownedLures = [true, true, false, false];
  state.stats = {
    totalCatches: 87, totalReleased: 12, returnersLanded: 5, coinsEarned: 26000,
    perfectHooks: 14, legendsCaught: 2, kindsCaught: 19, biggestKg: 18.4,
    bestStreak: 6, spotsFished: 6, spotDays: 14, gearBought: 8, daysFished: 7,
  };
  state.log = {};
  KINDS.slice(0, 19).forEach((kind, index) => {
    state.log[kind.id] = {
      count: 2 + ((index * 7) % 9),
      bestKg: Math.round(kind.maxKg * (0.62 + (index % 4) * 0.09) * 100) / 100,
    };
  });
  state.legendLog = {
    'lantern-saint': { count: 1, bestKg: 8.64 },
    'sister-moon': { count: 1, bestKg: 13.2 },
  };
  state.returners = [
    {
      name: 'Old Ember', kindId: 'elder-ember-koi', legendId: null, fishName: 'Elder Ember Koi',
      releases: 2, sizeFactor: 1.96, kg: 4.62, pricePerKg: 2634,
      rememberedBait: 'crumb', homeSpot: 0,
    },
    {
      name: 'Auntie Moon', kindId: 'gilded-moon-carp', legendId: null, fishName: 'Gilded Moon Carp',
      releases: 1, sizeFactor: 1.4, kg: 5.88, pricePerKg: 1310,
      rememberedBait: 'rice', homeSpot: 4,
    },
    {
      name: 'Captain Bell', kindId: 'common-bell-catfish', legendId: null, fishName: 'Bell Catfish',
      releases: 3, sizeFactor: 2.74, kg: 8.4, pricePerKg: 1921,
      rememberedBait: 'shrimp', homeSpot: 5,
    },
  ];
  state.ledger = [
    { label: 'Elder Ember Koi 3.41 kg, PERFECT hook', coins: 6875 },
    { label: 'Gilded Lantern Perch 2.90 kg', coins: 1984 },
    { label: 'Reed Pike 4.72 kg, GOOD hook', coins: 1846 },
    { label: 'Pearl Trout 1.84 kg, PERFECT hook', coins: 2429 },
    { label: 'Old Pearl returner, released x1 bonus', coins: 3110 },
    { label: 'Mangrove Snapper 3.66 kg', coins: 2050 },
    { label: 'Glass Eel 1.22 kg, GOOD hook', coins: 856 },
    { label: 'Moon Carp 5.31 kg', coins: 2761 },
  ];
  state.coinsToday = state.ledger.reduce((sum, entry) => sum + entry.coins, 0);
  state.frozen = true;
}

function stageOneCover(state) {
  lateGame(state);
  state.screen = 'lagoon';
  state.phase = 'fight';
  state.spotIndex = 5; // The Deep Bell
  state.timeIndex = 2; // Dusk
  state.clockMinutes = 18 * 60 + 25;
  state.wind = 2.6;
  const bellmother = LEGENDS.find((legend) => legend.id === 'bellmother');
  state.hooked = {
    ...bellmother, kindId: null, legendId: 'bellmother', isLegend: true,
    kg: 18.4, releases: 0, hookQuality: 'perfect',
    hint: 'something enormous is moving below',
  };
  state.fight = {
    dist: 9.2, tension: 118, stamina: 0.34,
    surgeT: 9, surging: true, surgeLeft: 9, overTensionT: 0,
    leapT: 0.83, reelTickT: 0,
  };
  state.bobber = { x: 574, y: 470, dist: 24 };
  state.message = 'THE BELLMOTHER SURGES: GIVE LINE, THEN REEL!';
  state.scoreStrip = 'KEEP: 18.40 kg x 900c = 16,560c, PERFECT x1.5 = 24,840c'
    + ' | RELEASE: returns 25.76 kg (+40%), remembers King Shrimp';
  spawnSplash(state, 574, 500, 90, 1.5);
  spawnSplash(state, 500, 512, 40, 1.0);
}

function stageTwoBiteReading(state) {
  lateGame(state);
  state.screen = 'lagoon';
  state.phase = 'bite';
  state.spotIndex = 4; // Moonpool
  state.timeIndex = 3; // Night
  state.clockMinutes = 22 * 60 + 50;
  state.wind = -2.4;
  state.baitIndex = 4; // Moon Rice, owned for the night
  state.ownedBaits = [true, true, true, true, true, true];
  state.power = 0.68;
  state.showAimArc = true;
  state.bobber = { x: 856, y: 516, dist: 30 };
  const carp = kindById('elder-moon-carp');
  state.hooked = {
    ...carp, kindId: carp.id, legendId: null, isLegend: false,
    kg: 11.9, releases: 0, hint: 'a broad pale shadow, unhurried',
  };
  state.biteTimer = 0.16;
  state.biteWindow = 0.85 * 1.25; // Bell Lure hook window
  state.shadows = [
    { angle: 0.4, radius: 96, speed: 0.42, length: 210, isBiter: true, phase: 1, label: 'big + slow = Moon Carp?', labelDx: 86, labelDy: 18 },
    { angle: 2.9, radius: 180, speed: -0.8, length: 120, isBiter: false, phase: 2, label: 'fast dart = snapper', labelDx: -30, labelDy: -6 },
    { angle: 4.4, radius: 200, speed: 0.5, length: 150, isBiter: false, phase: 3, label: 'ribbon = glass eel', labelDx: -16, labelDy: 10 },
    { angle: -0.9, radius: 170, speed: -0.45, length: 96, isBiter: false, phase: 4, label: 'small flicker = perch', labelDx: 44, labelDy: 22 },
  ];
  state.message = 'MOONPOOL NIGHT: carp bite 2.1x on Moon Rice';
  state.scoreStrip = '30 m cast into 7 m water - wind in your face - fast hook = PERFECT x1.5';
}

function stageThreeAlmanacShop(state) {
  lateGame(state);
  state.screen = 'almanac';
  state.phase = 'aim';
  state.spotIndex = 1;
  state.timeIndex = 2;
  state.message = '';
}

function stageFourDayLedger(state) {
  lateGame(state);
  state.screen = 'ledger';
  state.phase = 'aim';
  state.spotIndex = 1; // Lantern Jetty at dawn
  state.timeIndex = 0;
  state.clockMinutes = 5 * 60 + 40;
  state.message = '';
}

export function applyStage(state, stage) {
  state.stage = stage;
  if (stage === 1) stageOneCover(state);
  else if (stage === 2) stageTwoBiteReading(state);
  else if (stage === 3) stageThreeAlmanacShop(state);
  else if (stage === 4) stageFourDayLedger(state);
  return state;
}

export function stageFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const stage = Number(params.get('stage'));
  return stage >= 1 && stage <= 4 ? stage : 0;
}
