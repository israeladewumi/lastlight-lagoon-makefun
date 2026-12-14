// species.js - every fish that swims in Lastlight Lagoon.
// 8 families x 3 grades = 24 kinds, plus 6 named legends, one per spot.

export { LEGENDS, legendById } from './legends.js';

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

export const TEMPERAMENTS = {
  calm: { label: 'CALM', surge: 0.35, runSpeed: 0.7, advice: 'steady pressure wins' },
  runner: { label: 'RUNNER', surge: 0.8, runSpeed: 1.7, advice: 'give line when it bolts' },
  diver: { label: 'DIVER', surge: 0.65, runSpeed: 1.0, advice: 'it pulls down: ease off, then lift' },
  thrashing: { label: 'THRASHING', surge: 1.0, runSpeed: 1.15, advice: 'short bursts: reel between shakes' },
};
