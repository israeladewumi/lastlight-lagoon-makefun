// gear.js - rods, baits and lures: the shop, and what each piece changes.
// 8 rods change cast distance and tension limit. 10 baits pull species.
// 6 lures widen the hook window and speed the bite.

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Pole', price: 0, castBonus: 0, tensionLimit: 100, reelSpeed: 1.0, note: 'Grandfather\u2019s pole. Honest.' },
  { id: 'reedflex', name: 'Reedflex Rod', price: 9000, castBonus: 4, tensionLimit: 118, reelSpeed: 1.1, note: '+4 m cast, kinder tension.' },
  { id: 'jetty-pro', name: 'Jetty Pro', price: 26000, castBonus: 8, tensionLimit: 138, reelSpeed: 1.22, note: '+8 m cast, stronger line.' },
  { id: 'coralglass', name: 'Coralglass Rod', price: 42000, castBonus: 10, tensionLimit: 150, reelSpeed: 1.28, note: '+10 m cast, coral-smooth guides.' },
  { id: 'bellglass', name: 'Bellglass Rod', price: 65000, castBonus: 13, tensionLimit: 162, reelSpeed: 1.35, note: '+13 m cast, deep-water line.' },
  { id: 'moonpool-master', name: 'Moonpool Master', price: 98000, castBonus: 16, tensionLimit: 176, reelSpeed: 1.42, note: '+16 m cast. Built for Sister Moon.' },
  { id: 'lastlight', name: 'Lastlight Rod', price: 150000, castBonus: 19, tensionLimit: 190, reelSpeed: 1.5, note: '+19 m cast. Built for legends.' },
  { id: 'ancient-bell', name: 'Ancient Bell Rod', price: 240000, castBonus: 24, tensionLimit: 215, reelSpeed: 1.62, note: '+24 m cast. The deep bell fears it.' },
];

export const BAITS = [
  { id: 'crumb', name: 'Bread Crumb', price: 0, biteSpeed: 1.0, attracts: 'ember-koi', note: 'Koi cannot resist it.' },
  { id: 'worm', name: 'Lagoon Worm', price: 2500, biteSpeed: 1.12, attracts: 'glass-eel', note: 'Eels smell it through stone.' },
  { id: 'crab', name: 'Coral Crab', price: 4500, biteSpeed: 1.1, attracts: 'coral-goby', note: 'Gobies fight over the shell.' },
  { id: 'firefly', name: 'Firefly Jar', price: 6000, biteSpeed: 1.08, attracts: 'lantern-perch', note: 'A living lantern on the hook.' },
  { id: 'minnow', name: 'Silver Minnow', price: 9000, biteSpeed: 1.05, attracts: 'reed-pike', note: 'Pike see the flash and commit.' },
  { id: 'dragonfly', name: 'Dragonfly Nymph', price: 11000, biteSpeed: 1.14, attracts: 'jade-darter', note: 'Darters cannot let it pass.' },
  { id: 'rice', name: 'Moon Rice', price: 14000, biteSpeed: 1.1, attracts: 'moon-carp', note: 'Carp rise for it at night.' },
  { id: 'squid', name: 'Night Squid', price: 18000, biteSpeed: 1.16, attracts: 'indigo-ling', note: 'The deep blue smells it first.' },
  { id: 'shrimp', name: 'King Shrimp', price: 22000, biteSpeed: 1.15, attracts: 'bell-catfish', note: 'The deep smells dinner.' },
  { id: 'plum', name: 'Fermented Plum', price: 30000, biteSpeed: 1.18, attracts: 'obsidian-tench', note: 'Tench rise drunk on the scent.' },
];

export const LURES = [
  { id: 'cork', name: 'Plain Cork', price: 0, biteSpeed: 1.0, hookWindow: 1.0, note: 'The classic bobber.' },
  { id: 'bell-lure', name: 'Bell Lure', price: 8000, biteSpeed: 1.1, hookWindow: 1.25, note: 'Rings softly. +25% hook window.' },
  { id: 'coral-chime', name: 'Coral Chime', price: 13000, biteSpeed: 1.14, hookWindow: 1.35, note: 'Chimes on the ripple. +35% window.' },
  { id: 'mirror-lure', name: 'Mirror Lure', price: 20000, biteSpeed: 1.18, hookWindow: 1.45, note: 'Flashes like a fleeing fry.' },
  { id: 'moon-lure', name: 'Moon Lure', price: 48000, biteSpeed: 1.3, hookWindow: 1.7, note: 'Glows. Fish forgive your timing.' },
  { id: 'ancient-bell-lure', name: 'Ancient Bell Lure', price: 85000, biteSpeed: 1.42, hookWindow: 1.95, note: 'Tolls under water. +95% window.' },
];

export function rodByIndex(index) { return RODS[index]; }
export function baitByIndex(index) { return BAITS[index]; }
export function lureByIndex(index) { return LURES[index]; }

export function baitById(id) { return BAITS.find((bait) => bait.id === id); }

// Buying: returns a message, mutates coins and ownership only on success.
export function buyGear(state, kind, index) {
  const list = kind === 'rod' ? RODS : kind === 'bait' ? BAITS : LURES;
  const owned = kind === 'rod' ? state.ownedRods : kind === 'bait' ? state.ownedBaits : state.ownedLures;
  const item = list[index];
  if (!item) return 'Nothing there.';
  if (owned[index]) {
    if (kind === 'rod') state.rodIndex = index;
    if (kind === 'bait') state.baitIndex = index;
    if (kind === 'lure') state.lureIndex = index;
    return item.name + ' equipped.';
  }
  if (state.coins < item.price) return 'Need ' + item.price.toLocaleString('en-GB') + 'c for ' + item.name + '.';
  state.coins -= item.price;
  owned[index] = true;
  if (kind === 'rod') state.rodIndex = index;
  if (kind === 'bait') state.baitIndex = index;
  if (kind === 'lure') state.lureIndex = index;
  state.stats.gearBought += 1;
  return 'Bought and equipped: ' + item.name + ' for ' + item.price.toLocaleString('en-GB') + 'c.';
}

export function nextGearGoal(state) {
  for (let i = 0; i < RODS.length; i++) {
    if (!state.ownedRods[i]) return 'Next goal: ' + RODS[i].name + ' at ' + RODS[i].price.toLocaleString('en-GB') + 'c';
  }
  for (let i = 0; i < BAITS.length; i++) {
    if (!state.ownedBaits[i]) return 'Next goal: ' + BAITS[i].name + ' at ' + BAITS[i].price.toLocaleString('en-GB') + 'c';
  }
  for (let i = 0; i < LURES.length; i++) {
    if (!state.ownedLures[i]) return 'Next goal: ' + LURES[i].name + ' at ' + LURES[i].price.toLocaleString('en-GB') + 'c';
  }
  return 'Next goal: land all 12 legends';
}
