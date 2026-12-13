// spots.js - the six fishing spots, the four times of day, and the wind.
// Each spot favours three families and hosts two named legends.
// Spot and time together decide which fish are awake and how fast they bite.

export const TIMES = [
  { id: 'dawn',  name: 'DAWN',  bite: 1.15, clock: '05:40', note: 'surface feeders rise' },
  { id: 'noon',  name: 'NOON',  bite: 0.85, clock: '12:10', note: 'deep fish, slow shadows' },
  { id: 'dusk',  name: 'DUSK',  bite: 1.35, clock: '18:25', note: 'the lagoon wakes up' },
  { id: 'night', name: 'NIGHT', bite: 1.05, clock: '22:50', note: 'lantern fish and legends' },
];

export const SPOTS = [
  {
    id: 'reed-shallows', name: 'Reed Shallows', depth: 2, bestTime: 0, biteSpeed: 1.25,
    favoured: ['ember-koi', 'pearl-trout', 'coral-goby'], legend: 'The Reed Grandmother', legend2: 'The Reed Ferryman',
    mapX: 0.16, mapY: 0.62, accent: '#7fb069',
    blurb: 'Warm shallows. Small fish, fast bites, kind water.',
  },
  {
    id: 'lantern-jetty', name: 'Lantern Jetty', depth: 4, bestTime: 2, biteSpeed: 1.1,
    favoured: ['lantern-perch', 'ember-koi', 'jade-darter'], legend: 'The Lantern Saint', legend2: 'The Dawn Lamplighter',
    mapX: 0.34, mapY: 0.44, accent: '#f2b544',
    blurb: 'The village jetty. Lantern light pulls perch in at dusk.',
  },
  {
    id: 'sunken-chapel', name: 'Sunken Chapel', depth: 9, bestTime: 0, biteSpeed: 0.9,
    favoured: ['glass-eel', 'moon-carp', 'indigo-ling'], legend: 'The Chapel Widow', legend2: 'The Chapel Organist',
    mapX: 0.52, mapY: 0.66, accent: '#8ecae6',
    blurb: 'A drowned bell tower. Eels thread the broken arches.',
  },
  {
    id: 'mangrove-mouth', name: 'Mangrove Mouth', depth: 5, bestTime: 1, biteSpeed: 1.0,
    favoured: ['mangrove-snapper', 'reed-pike', 'coral-goby'], legend: 'The Mangrove King', legend2: 'The Root Duchess',
    mapX: 0.68, mapY: 0.4, accent: '#e76f51',
    blurb: 'Roots and current. Snappers ambush anything that drifts.',
  },
  {
    id: 'moonpool', name: 'Moonpool', depth: 7, bestTime: 3, biteSpeed: 0.95,
    favoured: ['moon-carp', 'pearl-trout', 'obsidian-tench'], legend: 'Sister Moon', legend2: 'Brother Dawn',
    mapX: 0.82, mapY: 0.6, accent: '#cdb4db',
    blurb: 'Still black water that holds the moon. Carp rise at night.',
  },
  {
    id: 'deep-bell', name: 'The Deep Bell', depth: 16, bestTime: 2, biteSpeed: 0.8,
    favoured: ['bell-catfish', 'glass-eel', 'indigo-ling', 'obsidian-tench'], legend: 'The Bellmother', legend2: 'The Night Bellringer',
    mapX: 0.93, mapY: 0.36, accent: '#ffb703',
    blurb: 'Sixteen metres down something rings, slowly, at dusk.',
  },
];

export function spotByIndex(index) {
  return SPOTS[((index % SPOTS.length) + SPOTS.length) % SPOTS.length];
}

export function timeByIndex(index) {
  return TIMES[((index % TIMES.length) + TIMES.length) % TIMES.length];
}

// How strongly a spot and time favour one fish family, as a weight multiplier.
export function spotTimeWeight(spot, time, family) {
  let weight = 1;
  if (spot.favoured.includes(family.id)) weight *= 3.2;
  if (family.favTimes.includes(time.id)) weight *= 2.1;
  if (spot.bestTime === TIMES.indexOf(time)) weight *= 1.45;
  if (family.deep && spot.depth >= 7) weight *= 1.8;
  if (family.deep && spot.depth <= 2) weight *= 0.25;
  if (family.shallow && spot.depth >= 9) weight *= 0.4;
  return weight;
}

export function biteSpeedFor(spot, time, bait, lure) {
  const spotTimeBonus = spot.bestTime === TIMES.indexOf(time) ? 1.3 : 1;
  return spot.biteSpeed * time.bite * spotTimeBonus * bait.biteSpeed * lure.biteSpeed;
}

export function describeSpotTime(spot, time) {
  const best = spot.bestTime === TIMES.indexOf(time);
  return {
    best,
    label: best ? 'BEST TIME: bites 30% faster' : 'best here at ' + TIMES[spot.bestTime].name,
    bitePercent: Math.round(spot.biteSpeed * time.bite * (best ? 1.3 : 1) * 100),
  };
}

// Wind is rolled per cast: -6..+6 km/h, positive pushes the bobber further out.
export function rollWind(random) {
  return Math.round((random() * 12 - 6) * 10) / 10;
}

export function windLabel(wind) {
  if (Math.abs(wind) < 0.6) return 'wind calm';
  return 'wind ' + Math.abs(wind).toFixed(1) + ' km/h ' + (wind > 0 ? 'out to sea' : 'into your face');
}
