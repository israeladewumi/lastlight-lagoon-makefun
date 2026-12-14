// legends.js - the 6 named legends of Lastlight Lagoon.
// One legend per spot, each biting only at its favoured time of day.
// Legends are the long game: silhouettes in the almanac until landed,
// then named, weighed and remembered like every returner.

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

export function legendAtSpot(spotIndex) {
  return LEGENDS.find((legend) => legend.spot === spotIndex);
}

export function legendsLanded(legendLog) {
  return LEGENDS.filter((legend) => legendLog[legend.id]).length;
}

export function nextLegendTarget(legendLog) {
  return LEGENDS.find((legend) => !legendLog[legend.id]) || null;
}
