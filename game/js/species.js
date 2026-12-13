// species.js - every fish that swims in Lastlight Lagoon.
// 8 families x 3 grades = 24 kinds, plus 6 named legends, one per spot.

export const FAMILIES = [
  {
    id: 'ember-koi', name: 'Ember Koi', shape: 'koi', pattern: 'spots',
    body: '#f4842c', belly: '#ffe3b3', accent: '#b83a1e', fin: '#ffb26b',
    baseKg: [0.4, 1.8], pricePerKg: 420, temperament: 'calm',
    favTimes: ['dawn', 'dusk'], bait: 'crumb', shallow: true, deep: false,
    hint: 'a slow orange shadow', note: 'Warm as a coal, gentle on the line.',
  },
  {
    id: 'glass-eel', name: 'Glass Eel', shape: 'eel', pattern: 'bands',
    body: '#57b8a2', belly: '#d9f4ec', accent: '#1d6f5f', fin: '#9fe0cf',
    baseKg: [0.3, 1.4], pricePerKg: 610, temperament: 'diver',
    favTimes: ['night', 'dawn'], bait: 'worm', shallow: false, deep: true,
    hint: 'a thin ribbon, always sinking', note: 'You can nearly see through it. It dives for the arches.',
  },
  {
    id: 'lantern-perch', name: 'Lantern Perch', shape: 'perch', pattern: 'stripes',
    body: '#f2b544', belly: '#fff3cf', accent: '#8a5a12', fin: '#ffd97a',
    baseKg: [0.5, 2.4], pricePerKg: 380, temperament: 'thrashing',
    favTimes: ['dusk', 'night'], bait: 'firefly', shallow: true, deep: false,
    hint: 'a flickering gold shadow', note: 'Its flank glows where the lantern light lands.',
  },
  {
    id: 'reed-pike', name: 'Reed Pike', shape: 'pike', pattern: 'chevrons',
    body: '#5d8a4a', belly: '#e6f0c8', accent: '#2e4d23', fin: '#93b874',
    baseKg: [1.2, 5.5], pricePerKg: 340, temperament: 'runner',
    favTimes: ['noon', 'dawn'], bait: 'minnow', shallow: true, deep: false,
    hint: 'a long still shadow, then gone', note: 'An ambush with teeth. When it runs, give line.',
  },
  {
    id: 'moon-carp', name: 'Moon Carp', shape: 'carp', pattern: 'scales',
    body: '#7d9fc4', belly: '#eef4fb', accent: '#3d5a80', fin: '#b9d2ea',
    baseKg: [1.5, 7.0], pricePerKg: 520, temperament: 'calm',
    favTimes: ['night'], bait: 'rice', shallow: false, deep: false,
    hint: 'a broad pale shadow, unhurried', note: 'Heavy, patient, worth the wait.',
  },
  {
    id: 'bell-catfish', name: 'Bell Catfish', shape: 'catfish', pattern: 'diamonds',
    body: '#6d597a', belly: '#e8dff2', accent: '#355070', fin: '#a58bb5',
    baseKg: [2.5, 11.0], pricePerKg: 700, temperament: 'diver',
    favTimes: ['dusk', 'night'], bait: 'shrimp', shallow: false, deep: true,
    hint: 'a huge slow shadow near the bottom', note: 'Whiskers like bell ropes. It sounds the deep.',
  },
  {
    id: 'mangrove-snapper', name: 'Mangrove Snapper', shape: 'snapper', pattern: 'stripes',
    body: '#d1495b', belly: '#ffe0d6', accent: '#7f1d2d', fin: '#f28b82',
    baseKg: [0.8, 4.2], pricePerKg: 560, temperament: 'runner',
    favTimes: ['noon', 'dusk'], bait: 'shrimp', shallow: false, deep: false,
    hint: 'a red shadow darting root to root', note: 'Fast, rude, and priced like it knows it.',
  },
  {
    id: 'pearl-trout', name: 'Pearl Trout', shape: 'trout', pattern: 'stars',
    body: '#e8e3d9', belly: '#ffffff', accent: '#c98a2d', fin: '#f4d8a0',
    baseKg: [0.6, 3.0], pricePerKg: 880, temperament: 'thrashing',
    favTimes: ['dawn'], bait: 'firefly', shallow: true, deep: false,
    hint: 'a bright shadow that will not sit still', note: 'Speckled with gold. The dawn prize of the shallows.',
  },
];

export const GRADES = [
  { id: 'common', prefix: '', sizeMul: 1, priceMul: 1, rarity: 62 },
  { id: 'gilded', prefix: 'Gilded ', sizeMul: 1.5, priceMul: 1.8, rarity: 28 },
  { id: 'elder', prefix: 'Elder ', sizeMul: 2.2, priceMul: 3.2, rarity: 10 },
];

// The 24 kinds: every family in every grade, in almanac order.
export const KINDS = FAMILIES.flatMap((family) =>
  GRADES.map((grade) => ({
    id: grade.id + '-' + family.id,
    name: grade.prefix + family.name,
    family: family.id,
    grade: grade.id,
    shape: family.shape,
    pattern: family.pattern,
    body: family.body,
    belly: family.belly,
    accent: family.accent,
    fin: family.fin,
    minKg: Math.round(family.baseKg[0] * grade.sizeMul * 100) / 100,
    maxKg: Math.round(family.baseKg[1] * grade.sizeMul * 100) / 100,
    pricePerKg: Math.round(family.pricePerKg * grade.priceMul),
    temperament: family.temperament,
    rarity: grade.rarity,
    hint: family.hint,
    note: family.note,
  })),
);

export function familyById(id) {
  return FAMILIES.find((family) => family.id === id);
}

export function kindById(id) {
  return KINDS.find((kind) => kind.id === id);
}

// Six named legends. Each lives at one spot and only bites at its favoured time.
export const LEGENDS = [
  {
    id: 'reed-grandmother', name: 'The Reed Grandmother', spot: 0, time: 'dawn',
    shape: 'koi', pattern: 'spots', body: '#e85d04', belly: '#ffe8c2', accent: '#7f2704', fin: '#ffb26b',
    kg: [9, 13], pricePerKg: 750, temperament: 'calm',
    note: 'Older than the jetty. The shallows bow when she passes.',
  },
  {
    id: 'lantern-saint', name: 'The Lantern Saint', spot: 1, time: 'dusk',
    shape: 'perch', pattern: 'stripes', body: '#ffc300', belly: '#fff8dc', accent: '#9a6a00', fin: '#ffe27a',
    kg: [7, 10], pricePerKg: 820, temperament: 'thrashing',
    note: 'Every lantern on the jetty leans toward her light.',
  },
  {
    id: 'chapel-widow', name: 'The Chapel Widow', spot: 2, time: 'dawn',
    shape: 'eel', pattern: 'bands', body: '#4cc9f0', belly: '#eafcff', accent: '#1b4965', fin: '#a9e6f5',
    kg: [6, 9], pricePerKg: 980, temperament: 'diver',
    note: 'She circles the drowned altar and never looks up.',
  },
  {
    id: 'mangrove-king', name: 'The Mangrove King', spot: 3, time: 'noon',
    shape: 'snapper', pattern: 'stripes', body: '#c1121f', belly: '#ffd6ba', accent: '#590d22', fin: '#f4845f',
    kg: [10, 15], pricePerKg: 860, temperament: 'runner',
    note: 'The roots are his throne room. Bring a strong line.',
  },
  {
    id: 'sister-moon', name: 'Sister Moon', spot: 4, time: 'night',
    shape: 'carp', pattern: 'scales', body: '#cdb4db', belly: '#ffffff', accent: '#5a4a7a', fin: '#e6d7f2',
    kg: [11, 16], pricePerKg: 940, temperament: 'calm',
    note: 'She rises only when the pool holds a whole moon.',
  },
  {
    id: 'bellmother', name: 'The Bellmother', spot: 5, time: 'dusk',
    shape: 'catfish', pattern: 'diamonds', body: '#7b5ea7', belly: '#f1e6ff', accent: '#2d1b4e', fin: '#c3a6e8',
    kg: [15, 21], pricePerKg: 900, temperament: 'diver',
    note: 'When she moves, the sunken bell tolls once.',
  },
];

export function legendById(id) {
  return LEGENDS.find((legend) => legend.id === id);
}

export const TEMPERAMENTS = {
  calm: { label: 'CALM', surge: 0.35, runSpeed: 0.7, advice: 'steady pressure wins' },
  runner: { label: 'RUNNER', surge: 0.8, runSpeed: 1.7, advice: 'give line when it bolts' },
  diver: { label: 'DIVER', surge: 0.65, runSpeed: 1.0, advice: 'it pulls down: ease off, then lift' },
  thrashing: { label: 'THRASHING', surge: 1.0, runSpeed: 1.15, advice: 'short bursts: reel between shakes' },
};
