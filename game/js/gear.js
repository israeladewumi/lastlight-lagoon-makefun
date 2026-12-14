// gear.js - rods, baits and lures: the shop, and what each piece changes.
// 5 rods change cast distance and tension limit. 6 baits pull species.
// 4 lures widen the hook window and speed the bite.

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Pole', price: 0, castBonus: 0, tensionLimit: 100, reelSpeed: 1.0, note: 'Grandfather\u2019s pole. Honest.' },
  { id: 'reedflex', name: 'Reedflex Rod', price: 900, castBonus: 4, tensionLimit: 118, reelSpeed: 1.1, note: '+4 m cast, kinder tension.' },
  { id: 'jetty-pro', name: 'Jetty Pro', price: 2600, castBonus: 8, tensionLimit: 138, reelSpeed: 1.22, note: '+8 m cast, stronger line.' },
  { id: 'bellglass', name: 'Bellglass Rod', price: 6500, castBonus: 13, tensionLimit: 162, reelSpeed: 1.35, note: '+13 m cast, deep-water line.' },
  { id: 'lastlight', name: 'Lastlight Rod', price: 15000, castBonus: 19, tensionLimit: 190, reelSpeed: 1.5, note: '+19 m cast. Built for legends.' },
];

export const BAITS = [
  { id: 'crumb', name: 'Bread Crumb', price: 0, biteSpeed: 1.0, attracts: 'ember-koi', note: 'Koi cannot resist it.' },
  { id: 'worm', name: 'Lagoon Worm', price: 250, biteSpeed: 1.12, attracts: 'glass-eel', note: 'Eels smell it through stone.' },
  { id: 'firefly', name: 'Firefly Jar', price: 600, biteSpeed: 1.08, attracts: 'lantern-perch', note: 'A living lantern on the hook.' },
  { id: 'minnow', name: 'Silver Minnow', price: 900, biteSpeed: 1.05, attracts: 'reed-pike', note: 'Pike see the flash and commit.' },
  { id: 'rice', name: 'Moon Rice', price: 1400, biteSpeed: 1.1, attracts: 'moon-carp', note: 'Carp rise for it at night.' },
  { id: 'shrimp', name: 'King Shrimp', price: 2200, biteSpeed: 1.15, attracts: 'bell-catfish', note: 'The deep smells dinner.' },
];

export const LURES = [
  { id: 'cork', name: 'Plain Cork', price: 0, biteSpeed: 1.0, hookWindow: 1.0, note: 'The classic bobber.' },
  { id: 'bell-lure', name: 'Bell Lure', price: 800, biteSpeed: 1.1, hookWindow: 1.25, note: 'Rings softly. +25% hook window.' },
  { id: 'mirror-lure', name: 'Mirror Lure', price: 2000, biteSpeed: 1.18, hookWindow: 1.45, note: 'Flashes like a fleeing fry.' },
  { id: 'moon-lure', name: 'Moon Lure', price: 4800, biteSpeed: 1.3, hookWindow: 1.7, note: 'Glows. Fish forgive your timing.' },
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
  const lists = [
    { items: RODS, owned: state.ownedRods },
    { items: LURES, owned: state.ownedLures },
    { items: BAITS, owned: state.ownedBaits },
  ];
  for (const { items, owned } of lists) {
    for (let i = 0; i < items.length; i++) {
      if (owned[i]) continue;
      const price = items[i].price.toLocaleString('en-GB') + 'c';
      return state.coins >= items[i].price
        ? 'Ready to buy: ' + items[i].name + ' for ' + price
        : 'Save for: ' + items[i].name + ' at ' + price;
    }
  }
  return 'All gear owned: land all 6 legends';
}
