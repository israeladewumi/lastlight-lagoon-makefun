// species.js - every fish that swims in Lastlight Lagoon.
// 12 families x 5 grades (Fry, Common, Gilded, Elder, Ancient) = 60 kinds,
// plus 12 named legends, two per spot at different times of day.

export const FAMILIES = [
  {
    id: 'ember-koi', name: 'Ember Koi', shape: 'koi', pattern: 'spots',
    body: '#f4842c', belly: '#ffe3b3', accent: '#b83a1e', fin: '#ffb26b',
    baseKg: [0.4, 1.8], pricePerKg: 4200, temperament: 'calm',
    favTimes: ['dawn', 'dusk'], bait: 'crumb', shallow: true, deep: false,
    hint: 'a slow orange shadow', note: 'Warm as a coal, gentle on the line.',
  },
  {
    id: 'glass-eel', name: 'Glass Eel', shape: 'eel', pattern: 'bands',
    body: '#57b8a2', belly: '#d9f4ec', accent: '#1d6f5f', fin: '#9fe0cf',
    baseKg: [0.3, 1.4], pricePerKg: 6100, temperament: 'diver',
    favTimes: ['night', 'dawn'], bait: 'worm', shallow: false, deep: true,
    hint: 'a thin ribbon, always sinking', note: 'You can nearly see through it. It dives for the arches.',
  },
  {
    id: 'lantern-perch', name: 'Lantern Perch', shape: 'perch', pattern: 'stripes',
    body: '#f2b544', belly: '#fff3cf', accent: '#8a5a12', fin: '#ffd97a',
    baseKg: [0.5, 2.4], pricePerKg: 3800, temperament: 'thrashing',
    favTimes: ['dusk', 'night'], bait: 'firefly', shallow: true, deep: false,
    hint: 'a flickering gold shadow', note: 'Its flank glows where the lantern light lands.',
  },
  {
    id: 'reed-pike', name: 'Reed Pike', shape: 'pike', pattern: 'chevrons',
    body: '#5d8a4a', belly: '#e6f0c8', accent: '#2e4d23', fin: '#93b874',
    baseKg: [1.2, 5.5], pricePerKg: 3400, temperament: 'runner',
    favTimes: ['noon', 'dawn'], bait: 'minnow', shallow: true, deep: false,
    hint: 'a long still shadow, then gone', note: 'An ambush with teeth. When it runs, give line.',
  },
  {
    id: 'moon-carp', name: 'Moon Carp', shape: 'carp', pattern: 'scales',
    body: '#7d9fc4', belly: '#eef4fb', accent: '#3d5a80', fin: '#b9d2ea',
    baseKg: [1.5, 7.0], pricePerKg: 5200, temperament: 'calm',
    favTimes: ['night'], bait: 'rice', shallow: false, deep: false,
    hint: 'a broad pale shadow, unhurried', note: 'Heavy, patient, worth the wait.',
  },
  {
    id: 'bell-catfish', name: 'Bell Catfish', shape: 'catfish', pattern: 'diamonds',
    body: '#6d597a', belly: '#e8dff2', accent: '#355070', fin: '#a58bb5',
    baseKg: [2.5, 11.0], pricePerKg: 7000, temperament: 'diver',
    favTimes: ['dusk', 'night'], bait: 'shrimp', shallow: false, deep: true,
    hint: 'a huge slow shadow near the bottom', note: 'Whiskers like bell ropes. It sounds the deep.',
  },
  {
    id: 'mangrove-snapper', name: 'Mangrove Snapper', shape: 'snapper', pattern: 'stripes',
    body: '#d1495b', belly: '#ffe0d6', accent: '#7f1d2d', fin: '#f28b82',
    baseKg: [0.8, 4.2], pricePerKg: 5600, temperament: 'runner',
    favTimes: ['noon', 'dusk'], bait: 'shrimp', shallow: false, deep: false,
    hint: 'a red shadow darting root to root', note: 'Fast, rude, and priced like it knows it.',
  },
  {
    id: 'pearl-trout', name: 'Pearl Trout', shape: 'trout', pattern: 'stars',
    body: '#e8e3d9', belly: '#ffffff', accent: '#c98a2d', fin: '#f4d8a0',
    baseKg: [0.6, 3.0], pricePerKg: 8800, temperament: 'thrashing',
    favTimes: ['dawn'], bait: 'firefly', shallow: true, deep: false,
    hint: 'a bright shadow that will not sit still', note: 'Speckled with gold. The dawn prize of the shallows.',
  },
  {
    id: 'coral-goby', name: 'Coral Goby', shape: 'perch', pattern: 'spots',
    body: '#ff8c69', belly: '#ffe8d6', accent: '#c1443c', fin: '#ffb59e',
    baseKg: [0.3, 1.2], pricePerKg: 5200, temperament: 'thrashing',
    favTimes: ['dawn', 'noon'], bait: 'crab', shallow: true, deep: false,
    hint: 'a coral-pink shadow hugging the roots', note: 'Small, furious, and priced like jewellery.',
  },
  {
    id: 'jade-darter', name: 'Jade Darter', shape: 'pike', pattern: 'chevrons',
    body: '#2ec4b6', belly: '#e0fbf7', accent: '#0b6e63', fin: '#8fe8dd',
    baseKg: [0.5, 2.2], pricePerKg: 5900, temperament: 'runner',
    favTimes: ['noon', 'dusk'], bait: 'dragonfly', shallow: true, deep: false,
    hint: 'a jade streak that never cruises, only darts', note: 'It sees the dragonfly before you do.',
  },
  {
    id: 'indigo-ling', name: 'Indigo Ling', shape: 'eel', pattern: 'bands',
    body: '#4361ee', belly: '#dbe4ff', accent: '#1d2a6e', fin: '#8ea6f5',
    baseKg: [0.8, 3.6], pricePerKg: 6800, temperament: 'diver',
    favTimes: ['night', 'dusk'], bait: 'squid', shallow: false, deep: true,
    hint: 'a blue ribbon sliding down into the dark', note: 'Deep water, deeper colour. It pulls straight down.',
  },
  {
    id: 'obsidian-tench', name: 'Obsidian Tench', shape: 'carp', pattern: 'diamonds',
    body: '#45456e', belly: '#cfcfe8', accent: '#17172e', fin: '#7d7da8',
    baseKg: [1.8, 8.5], pricePerKg: 7600, temperament: 'calm',
    favTimes: ['night', 'dawn'], bait: 'plum', shallow: false, deep: false,
    hint: 'a black-glass shadow, slow as a held breath', note: 'Heavy, patient, and fond of fermented plum.',
  },
];

export const GRADES = [
  { id: 'fry', prefix: 'Fry ', sizeMul: 0.55, priceMul: 0.7, rarity: 18 },
  { id: 'common', prefix: '', sizeMul: 1, priceMul: 1, rarity: 42 },
  { id: 'gilded', prefix: 'Gilded ', sizeMul: 1.5, priceMul: 1.8, rarity: 24 },
  { id: 'elder', prefix: 'Elder ', sizeMul: 2.2, priceMul: 3.2, rarity: 11 },
  { id: 'ancient', prefix: 'Ancient ', sizeMul: 3.1, priceMul: 5.0, rarity: 5 },
];

// The 60 kinds: every one of the 12 families in every one of the 5 grades.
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

// Twelve named legends: two per spot, each biting only at its own time,
// so every spot has a day legend and a night-side legend to hunt.
export const LEGENDS = [
  {
    id: 'reed-grandmother', name: 'The Reed Grandmother', spot: 0, time: 'dawn',
    shape: 'koi', pattern: 'spots', body: '#e85d04', belly: '#ffe8c2', accent: '#7f2704', fin: '#ffb26b',
    kg: [9, 13], pricePerKg: 7500, temperament: 'calm',
    note: 'Older than the jetty. The shallows bow when she passes.',
  },
  {
    id: 'lantern-saint', name: 'The Lantern Saint', spot: 1, time: 'dusk',
    shape: 'perch', pattern: 'stripes', body: '#ffc300', belly: '#fff8dc', accent: '#9a6a00', fin: '#ffe27a',
    kg: [7, 10], pricePerKg: 8200, temperament: 'thrashing',
    note: 'Every lantern on the jetty leans toward her light.',
  },
  {
    id: 'chapel-widow', name: 'The Chapel Widow', spot: 2, time: 'dawn',
    shape: 'eel', pattern: 'bands', body: '#4cc9f0', belly: '#eafcff', accent: '#1b4965', fin: '#a9e6f5',
    kg: [6, 9], pricePerKg: 9800, temperament: 'diver',
    note: 'She circles the drowned altar and never looks up.',
  },
  {
    id: 'mangrove-king', name: 'The Mangrove King', spot: 3, time: 'noon',
    shape: 'snapper', pattern: 'stripes', body: '#c1121f', belly: '#ffd6ba', accent: '#590d22', fin: '#f4845f',
    kg: [10, 15], pricePerKg: 8600, temperament: 'runner',
    note: 'The roots are his throne room. Bring a strong line.',
  },
  {
    id: 'sister-moon', name: 'Sister Moon', spot: 4, time: 'night',
    shape: 'carp', pattern: 'scales', body: '#cdb4db', belly: '#ffffff', accent: '#5a4a7a', fin: '#e6d7f2',
    kg: [11, 16], pricePerKg: 9400, temperament: 'calm',
    note: 'She rises only when the pool holds a whole moon.',
  },
  {
    id: 'bellmother', name: 'The Bellmother', spot: 5, time: 'dusk',
    shape: 'catfish', pattern: 'diamonds', body: '#7b5ea7', belly: '#f1e6ff', accent: '#2d1b4e', fin: '#c3a6e8',
    kg: [15, 21], pricePerKg: 9000, temperament: 'diver',
    note: 'When she moves, the sunken bell tolls once.',
  },
  {
    id: 'reed-ferryman', name: 'The Reed Ferryman', spot: 0, time: 'night',
    shape: 'pike', pattern: 'chevrons', body: '#2a9d8f', belly: '#d8f3ee', accent: '#0d4f47', fin: '#7fd1c4',
    kg: [8, 12], pricePerKg: 8200, temperament: 'runner',
    note: 'He ferries the shallows after dark and never docks.',
  },
  {
    id: 'dawn-lamplighter', name: 'The Dawn Lamplighter', spot: 1, time: 'dawn',
    shape: 'trout', pattern: 'stars', body: '#f4a261', belly: '#fff1e0', accent: '#9a4a12', fin: '#ffd6ae',
    kg: [6, 9], pricePerKg: 8600, temperament: 'thrashing',
    note: 'First light on the jetty is his lantern going out.',
  },
  {
    id: 'chapel-organist', name: 'The Chapel Organist', spot: 2, time: 'night',
    shape: 'catfish', pattern: 'bands', body: '#3a5a9c', belly: '#dde8fa', accent: '#16283f', fin: '#7d9cc9',
    kg: [9, 14], pricePerKg: 10200, temperament: 'diver',
    note: 'At night the drowned organ plays one low note: him.',
  },
  {
    id: 'root-duchess', name: 'The Root Duchess', spot: 3, time: 'dusk',
    shape: 'snapper', pattern: 'diamonds', body: '#b83a7a', belly: '#ffe0ee', accent: '#5e1440', fin: '#e88bb8',
    kg: [9, 13], pricePerKg: 9100, temperament: 'runner',
    note: 'The mangrove roots part for her at last light.',
  },
  {
    id: 'brother-dawn', name: 'Brother Dawn', spot: 4, time: 'dawn',
    shape: 'carp', pattern: 'scales', body: '#e8b48c', belly: '#fff6ec', accent: '#8a5a2e', fin: '#f7d9b8',
    kg: [10, 15], pricePerKg: 9700, temperament: 'calm',
    note: 'Sister Moon keeps the night; he takes the pool at dawn.',
  },
  {
    id: 'night-bellringer', name: 'The Night Bellringer', spot: 5, time: 'night',
    shape: 'eel', pattern: 'diamonds', body: '#5e4a9e', belly: '#e6defa', accent: '#241447', fin: '#a68fd9',
    kg: [14, 20], pricePerKg: 9800, temperament: 'diver',
    note: 'The Bellmother tolls at dusk. He answers at midnight.',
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
