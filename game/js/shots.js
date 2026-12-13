// shots.js - staged screenshot scenes for ?stage=1..4.
// Each stage is a rich late-game moment of the real game, held still:
// the same state, drawing and numbers a player would see on day 14.

import { KINDS, LEGENDS, kindById } from './species.js';
import { spawnSplash } from './art.js';

// A believable day-14 save: 21 caught today, 140 of 240 medals, 52 of 60
// kinds logged, 6 of 12 legends landed, four returners growing offshore,
// and a purse past 860,000c after two weeks of releasing and re-landing.
const UNLOGGED_KINDS = new Set([
  'ancient-bell-catfish', 'ancient-mangrove-snapper', 'ancient-pearl-trout',
  'ancient-coral-goby', 'ancient-jade-darter', 'ancient-indigo-ling',
  'elder-obsidian-tench', 'ancient-obsidian-tench',
]);

function lateGame(state) {
  state.day = 14;
  state.coins = 864200;
  state.catchesToday = 21;
  state.releasedToday = 7;
  state.streak = 9;
  state.rodIndex = 5; // Moonpool Master
  state.baitIndex = 8; // King Shrimp
  state.lureIndex = 2; // Coral Chime
  state.ownedRods = [true, true, true, true, true, true, false, false];
  state.ownedBaits = [true, true, true, true, true, true, true, true, true, false];
  state.ownedLures = [true, true, true, true, false, false];
  state.stats = {
    totalCatches: 468, totalReleased: 138, returnersLanded: 42,
    coinsEarned: 4600000, perfectHooks: 112, perfectStreak: 3,
    bestPerfectStreak: 8, legendsCaught: 9, legendsDistinct: 6,
    kindsCaught: 52, familiesCaught: 12, biggestKg: 24.6,
    returnerDepth: 4, biggestReturnerKg: 19.8, bestStreak: 13,
    nightCatches: 128, dawnCatches: 118, deepCasts: 286,
    spotsFished: 6, spotDays: 82, gearBought: 16, daysFished: 14,
  };
  state.log = {};
  KINDS.forEach((kind, index) => {
    if (UNLOGGED_KINDS.has(kind.id)) return;
    state.log[kind.id] = {
      count: 2 + ((index * 7) % 11),
      bestKg: Math.round(kind.maxKg * (0.62 + (index % 4) * 0.09) * 100) / 100,
    };
  });
  state.legendLog = {
    'reed-grandmother': { count: 2, bestKg: 11.24 },
    'lantern-saint': { count: 1, bestKg: 8.64 },
    'dawn-lamplighter': { count: 1, bestKg: 7.86 },
    'mangrove-king': { count: 2, bestKg: 13.42 },
    'sister-moon': { count: 1, bestKg: 13.2 },
    'bellmother': { count: 2, bestKg: 20.8 },
  };
  state.returners = [
    {
      name: 'Old Ember', kindId: 'elder-ember-koi', legendId: null, fishName: 'Elder Ember Koi',
      releases: 2, sizeFactor: 1.96, kg: 4.62, pricePerKg: 26342,
      rememberedBait: 'crumb', homeSpot: 0,
    },
    {
      name: 'Auntie Moon', kindId: 'gilded-moon-carp', legendId: null, fishName: 'Gilded Moon Carp',
      releases: 1, sizeFactor: 1.4, kg: 5.88, pricePerKg: 13104,
      rememberedBait: 'rice', homeSpot: 4,
    },
    {
      name: 'Captain Bell', kindId: 'common-bell-catfish', legendId: null, fishName: 'Bell Catfish',
      releases: 3, sizeFactor: 2.74, kg: 8.4, pricePerKg: 19208,
      rememberedBait: 'shrimp', homeSpot: 5,
    },
    {
      name: 'Cousin Coral', kindId: 'fry-coral-goby', legendId: null, fishName: 'Fry Coral Goby',
      releases: 1, sizeFactor: 1.4, kg: 0.84, pricePerKg: 5096,
      rememberedBait: 'crab', homeSpot: 3,
    },
  ];
  // Fourteen sales, each priced from the real kg x price-per-kg math:
  // 21 caught today = 14 sold + 7 released to grow.
  state.ledger = [
    { label: 'Elder Ember Koi 3.41 kg, PERFECT hook', coins: 68745 },
    { label: 'Gilded Lantern Perch 2.90 kg', coins: 19836 },
    { label: 'Reed Pike 4.72 kg, GOOD hook', coins: 18455 },
    { label: 'Pearl Trout 1.84 kg, PERFECT hook', coins: 24288 },
    { label: 'Old Pearl returner, released x1 bonus', coins: 34786 },
    { label: 'Mangrove Snapper 3.66 kg', coins: 20496 },
    { label: 'Glass Eel 1.22 kg, GOOD hook', coins: 8558 },
    { label: 'Moon Carp 5.31 kg', coins: 27612 },
    { label: 'Gilded Coral Goby 1.58 kg', coins: 14789 },
    { label: 'Indigo Ling 3.12 kg', coins: 21216 },
    { label: 'Obsidian Tench 6.84 kg', coins: 51984 },
    { label: 'Fry Pearl Trout 0.92 kg', coins: 5667 },
    { label: 'Elder Glass Eel 2.66 kg', coins: 51923 },
    { label: 'Gilded Moon Carp 7.86 kg', coins: 73570 },
  ];
  state.coinsToday = state.ledger.reduce((sum, entry) => sum + entry.coins, 0);
  state.frozen = true;
}

function stageOneCover(state) {
  lateGame(state);
  state.screen = 'lagoon';
  state.phase = 'fight';
  state.spotIndex = 5; // The Deep Bell
  state.timeIndex = 2; // Dusk, when the Bellmother bites
  state.clockMinutes = 18 * 60 + 25;
  state.wind = 2.6;
  const bellmother = LEGENDS.find((legend) => legend.id === 'bellmother');
  state.hooked = {
    ...bellmother, kindId: null, legendId: 'bellmother', isLegend: true,
    kg: 18.4, releases: 0, hookQuality: 'perfect',
    hint: 'something enormous is moving below',
  };
  state.fight = {
    dist: 9.2, tension: 154, stamina: 0.34,
    surgeT: 9, surging: true, surgeLeft: 9, overTensionT: 0,
    leapT: 0.83, reelTickT: 0,
  };
  state.bobber = { x: 574, y: 470, dist: 24 };
  state.message = 'THE BELLMOTHER SURGES: GIVE LINE, THEN REEL!';
  state.scoreStrip = 'IF LANDED: 18.40 kg x 9,000c = 165,600c, PERFECT hook x1.5 = 248,400c';
  spawnSplash(state, 574, 500, 90, 1.5);
  spawnSplash(state, 500, 512, 40, 1.0);
}

function stageTwoBiteReading(state) {
  lateGame(state);
  state.screen = 'lagoon';
  state.phase = 'bite';
  state.spotIndex = 4; // Moonpool
  state.timeIndex = 3; // Night, Sister Moon's hour
  state.clockMinutes = 22 * 60 + 50;
  state.wind = -2.4;
  state.baitIndex = 6; // Moon Rice
  state.power = 0.36; // 6 + 0.36x26 + 16 rod bonus - 1.2 wind = 30 m cast
  state.showAimArc = true;
  state.bobber = { x: 856, y: 516, dist: 30 };
  const carp = kindById('elder-moon-carp');
  state.hooked = {
    ...carp, kindId: carp.id, legendId: null, isLegend: false,
    kg: 11.9, releases: 0, hint: 'a broad pale shadow, unhurried',
  };
  state.biteTimer = 0.16;
  state.biteWindow = 0.85 * 1.35; // Coral Chime hook window
  state.shadows = [
    { angle: 0.4, radius: 96, speed: 0.42, length: 210, isBiter: true, phase: 1, label: 'big + slow = Moon Carp?', labelX: 1010, labelY: 478 },
    { angle: 2.9, radius: 180, speed: -0.8, length: 120, isBiter: false, phase: 2, label: 'fast dart = snapper', labelX: 628, labelY: 540 },
    { angle: 4.4, radius: 200, speed: 0.5, length: 150, isBiter: false, phase: 3, label: 'ribbon = glass eel', labelX: 730, labelY: 592 },
    { angle: -0.9, radius: 170, speed: -0.45, length: 96, isBiter: false, phase: 4, label: 'small flicker = perch', labelX: 1046, labelY: 592 },
  ];
  state.message = 'MOONPOOL NIGHT: carp bite 2.1x on Moon Rice';
  state.scoreStrip = 'Elder Moon Carp 11.90 kg x 16,640c = 198,016c if landed - Sister Moon hunts here at night';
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
