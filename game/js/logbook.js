// logbook.js - the catch card, the almanac and shop, and the day ledger:
// what you caught, what you let go, and what the day was worth.

import { panel, rr, txt, txtFit, txtShadow, drawFish } from './art.js';
import { FAMILIES, LEGENDS } from './species.js';
import { legendRoster } from './legends.js';
import { catalogMatrix, medalWallRows, familiesLoggedCount } from './almanac.js';
import { RODS, BAITS, LURES, nextGearGoal } from './gear.js';
import { medalsEarned, medalPoints, nextMedalHint } from './medals.js';
import { valueBreakdown, formatCoins } from './economy.js';
import { returnerLine } from './returners.js';
import { SPOTS, TIMES } from './spots.js';
import { ledgerTotal, modeOf } from './state.js';

export function recordCatchInLog(state, fish) {
  if (fish.isLegend && fish.legendId) {
    const entry = state.legendLog[fish.legendId] || { count: 0, bestKg: 0 };
    entry.count += 1;
    entry.bestKg = Math.max(entry.bestKg, fish.kg);
    state.legendLog[fish.legendId] = entry;
    state.stats.legendsCaught += 1;
    state.stats.legendsDistinct = Object.keys(state.legendLog).length;
  } else if (fish.kindId) {
    const entry = state.log[fish.kindId] || { count: 0, bestKg: 0 };
    entry.count += 1;
    entry.bestKg = Math.max(entry.bestKg, fish.kg);
    state.log[fish.kindId] = entry;
    state.stats.kindsCaught = Object.keys(state.log).length;
    state.stats.familiesCaught = familiesLoggedCount(state.log);
  }
  state.stats.biggestKg = Math.max(state.stats.biggestKg, fish.kg);
}

function button(ctx, state, x, y, w, h, label, sub, action, fill) {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(ctx, label, x + w / 2, y + h / 2 - 13, 21, '#ffffff', 'center', 900);
  txt(ctx, sub, x + w / 2, y + h / 2 + 16, 15, 'rgba(255,255,255,0.92)', 'center', 700);
  state.clickZones.push({ x, y, w, h, action });
}

export function drawCatchCard(ctx, state) {
  const fish = state.catchCard;
  if (!fish) return;
  const value = valueBreakdown(fish);
  ctx.fillStyle = 'rgba(10,20,30,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 322, 96, 636, 528, 'rgba(26,36,50,0.96)');
  txt(ctx, fish.isLegend ? 'LEGEND LANDED!' : 'CAUGHT!', 640, 128, 30, '#ffd97a', 'center', 900);
  txt(ctx, fish.name, 640, 164, 27, '#ffffff', 'center', 900);
  drawFish(ctx, fish, 640, 248, Math.min(360, 150 + fish.kg * 22), -0.06,
    { t: state.t, openMouth: true });
  txt(ctx, fish.kg.toFixed(2) + ' kg - ' + fish.temperament.toUpperCase()
    + ' - ' + (fish.hookQuality || 'good').toUpperCase() + ' hook', 640, 332, 19, '#cfe8dd', 'center', 800);
  let y = 368;
  for (const line of value.lines) {
    const isTotal = line.startsWith('TOTAL');
    txt(ctx, line, 640, y, isTotal ? 25 : 19, isTotal ? '#ffd97a' : '#ffffff', 'center', 900);
    y += isTotal ? 34 : 27;
  }
  const grownKg = (fish.kg * 1.4).toFixed(2);
  button(ctx, state, 356, 528, 272, 72, 'KEEP + SELL', 'bank ' + formatCoins(value.total) + ' now (K)', 'keep', '#1d7a5f');
  button(ctx, state, 652, 528, 272, 72, 'RELEASE +40%', 'returns at ' + grownKg + ' kg, remembers bait (R)', 'release', '#b85c1e');
}

function shopRows(ctx, state, title, items, owned, equipped, x, y, kind, width) {
  txt(ctx, title, x, y, 15.5, '#ffd97a', 'left', 900);
  y += 16;
  items.forEach((item, index) => {
    const isOwned = owned[index];
    const isEquipped = equipped === index;
    rr(ctx, x, y - 8, width, 16, 6);
    ctx.fillStyle = isEquipped ? 'rgba(255,183,3,0.30)' : 'rgba(255,255,255,0.07)';
    ctx.fill();
    txtFit(ctx, (isEquipped ? 'EQUIPPED ' : isOwned ? 'owned ' : '') + item.name,
      x + 9, y + 1, width - 118, 13.5, '#ffffff', 'left', 800, 11);
    txt(ctx, isOwned ? 'click to equip' : formatCoins(item.price), x + width - 9, y + 1, 13.5,
      isOwned ? '#9fe8b1' : '#ffd97a', 'right', 900);
    state.clickZones.push({ x, y: y - 8, w: width, h: 16, action: 'buy:' + kind + ':' + index });
    y += 17.5;
  });
  return y + 4;
}

export function drawAlmanacShop(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,30,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 18, 84, 1244, 564, 'rgba(24,34,48,0.96)');
  const medals = medalsEarned(state.stats);
  txt(ctx, 'ALMANAC: 60 KINDS + 12 LEGENDS', 42, 110, 25, '#ffd97a', 'left', 900);
  txt(ctx, 'MEDALS ' + medals + '/240', 512, 110, 23, '#ffffff', 'left', 900);
  txt(ctx, medalPoints(state.stats).toLocaleString('en-GB') + ' pts', 716, 110, 16, '#cfe8dd', 'left', 800);
  txt(ctx, 'coins ' + formatCoins(state.coins) + ' - click gear to buy/equip', 1238, 110, 16, '#cfe8dd', 'right', 800);
  txt(ctx, '12 families x 5 grades: Fry, Common, Gilded, Elder, Ancient', 42, 136, 15.5, '#ffe9b8', 'left', 800);
  txtFit(ctx, 'Next medal: ' + nextMedalHint(state.stats), 1238, 136, 430, 14.5,
    '#ffe9b8', 'right', 700, 11.5);

  // medal wall: 20 categories, 12 tier pips each, over the catalog
  let mx = 42;
  for (const row of medalWallRows(state.stats)) {
    txt(ctx, row.category.name.split(' ')[0].slice(0, 6), mx + 18, 156, 10, '#9fc6bb', 'center', 800);
    for (let tier = 0; tier < row.tiers; tier++) {
      ctx.fillStyle = tier < row.earned ? '#ffb703' : 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(mx + 2 + tier * 3.1, 170, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    mx += 38.5;
  }

  // 60-kind matrix: 12 family columns, 5 grade rows. Family names head
  // each column, grade names head each row, so every cell reads as
  // e.g. Ancient (row) x Bell Catfish (column) at a glance.
  const gridX = 100;
  const gridY = 222;
  const cellW = 56;
  const cellH = 46;
  FAMILIES.forEach((family, col) => {
    const x = gridX + col * (cellW + 3) + cellW / 2;
    const words = family.name.split(' ');
    txtFit(ctx, words[0], x, 190, cellW + 2, 11.5, '#ffffff', 'center', 900, 9);
    txtFit(ctx, words.slice(1).join(' '), x, 205, cellW + 2, 11.5, '#ffffff', 'center', 900, 9);
  });
  catalogMatrix(state.log).forEach((rowData, row) => {
    const y = gridY + row * (cellH + 4);
    txtFit(ctx, rowData.grade.id.toUpperCase(), 70, y + 16, 54, 12, '#ffd97a', 'center', 900, 9.5);
    txt(ctx, rowData.grade.rarity + '%', 70, y + 33, 11, '#9fc6bb', 'center', 700);
    rowData.cells.forEach((cell, col) => {
      const x = gridX + col * (cellW + 3);
      rr(ctx, x, y, cellW, cellH, 8);
      ctx.fillStyle = cell.entry ? 'rgba(255,247,230,0.94)' : 'rgba(255,255,255,0.10)';
      ctx.fill();
      drawFish(ctx, cell.kind, x + cellW / 2, y + 17, 44, 0,
        { t: state.t, phase: col + row * 3, silhouette: !cell.entry });
      txtFit(ctx, cell.entry
        ? 'x' + cell.entry.count + ' ' + cell.entry.bestKg.toFixed(1) + 'kg'
        : formatCoins(cell.kind.pricePerKg) + '/kg',
      x + cellW / 2, y + 38, cellW - 6, 11.5,
      cell.entry ? '#243447' : '#8fa8b8', 'center', 800, 8.5);
    });
  });

  // 12-legend roster: two rows of six, silhouettes until landed,
  // each with the spot and time where it can be hunted.
  txt(ctx, '12 LEGENDS: two per spot, one by day, one by night', 42, 488, 16, '#ffd97a', 'left', 900);
  legendRoster(state.legendLog).forEach((rowData, index) => {
    const legend = rowData.legend;
    const x = 42 + (index % 6) * 128;
    const y = 500 + Math.floor(index / 6) * 66;
    rr(ctx, x, y, 124, 62, 10);
    ctx.fillStyle = rowData.landed ? 'rgba(255,224,150,0.96)' : 'rgba(20,28,44,0.9)';
    ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawFish(ctx, legend, x + 62, y + 19, 58, 0, { t: state.t, silhouette: !rowData.landed });
    txtFit(ctx, rowData.landed ? legend.name.replace('The ', '') : 'LEGEND ?',
      x + 62, y + 41, 114, 12.5, rowData.landed ? '#5a3a00' : '#ffd97a', 'center', 900, 9.5);
    txtFit(ctx, SPOTS[legend.spot].name.split(' ').pop() + ' - ' + legend.time.toUpperCase(),
      x + 62, y + 55, 114, 11.5, rowData.landed ? '#7a5a1a' : '#cfe8dd', 'center', 800, 9);
  });

  // shop column: all 8 rods, 10 baits and 6 lures, click to buy/equip
  let sy = 158;
  sy = shopRows(ctx, state, 'RODS (8): cast + tension', RODS, state.ownedRods, state.rodIndex, 824, sy, 'rod', 414);
  sy = shopRows(ctx, state, 'BAITS (10): pull species', BAITS, state.ownedBaits, state.baitIndex, 824, sy, 'bait', 414);
  shopRows(ctx, state, 'LURES (6): hook window', LURES, state.ownedLures, state.lureIndex, 824, sy, 'lure', 414);
}

export function drawDayLedger(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,30,0.38)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 352, 84, 904, 564, 'rgba(28,38,52,0.96)');
  txt(ctx, 'DAY ' + state.day + ' LEDGER: WHAT THE DAY WAS WORTH', 804, 118, 27, '#ffd97a', 'center', 900);
  txt(ctx, modeOf(state).name + ' - caught ' + state.catchesToday + ' - released ' + state.releasedToday
    + ' - medals ' + medalsEarned(state.stats) + '/240', 804, 148, 18, '#cfe8dd', 'center', 800);

  txt(ctx, 'SOLD TODAY', 388, 180, 19, '#9fe8b1', 'left', 900);
  let y = 206;
  const shown = state.ledger.slice(-14);
  if (shown.length === 0) {
    txt(ctx, 'Nothing sold yet. The lagoon is patient.', 388, y, 17, '#ffffff', 'left', 700);
    y += 30;
  }
  for (const entry of shown) {
    txtFit(ctx, entry.label, 388, y, 320, 15.5, '#ffffff', 'left', 700, 12);
    txt(ctx, formatCoins(entry.coins), 828, y, 15.5, '#ffd97a', 'right', 900);
    y += 25;
  }
  ctx.strokeStyle = 'rgba(255,214,140,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(388, y + 2); ctx.lineTo(828, y + 2); ctx.stroke();
  txt(ctx, 'DAY TOTAL', 388, y + 30, 21, '#ffffff', 'left', 900);
  txt(ctx, formatCoins(ledgerTotal(state)), 828, y + 30, 24, '#ffd97a', 'right', 900);
  txt(ctx, 'purse now ' + formatCoins(state.coins) + ' - score '
    + (state.coins + medalPoints(state.stats)).toLocaleString('en-GB'), 388, y + 62, 16, '#cfe8dd', 'left', 800);

  // Two lines so the heading fits inside the panel (right edge x=1256)
  // at a readable size instead of clipping past it on one line.
  txtFit(ctx, 'SWIMMING INVESTMENTS', 862, 174, 370, 18, '#ffb26b', 'left', 900, 13);
  txtFit(ctx, '(released, growing +40%)', 862, 197, 370, 14.5, '#ffb26b', 'left', 800, 11.5);
  let ry = 216;
  if (state.returners.length === 0) {
    txt(ctx, 'Release a fish and it grows', 862, ry, 16, '#ffffff', 'left', 700);
    txt(ctx, 'and remembers your bait.', 862, ry + 26, 16, '#ffffff', 'left', 700);
    ry += 60;
  }
  for (const returner of state.returners.slice(0, 6)) {
    const words = returnerLine(returner).split(', ');
    txt(ctx, words[0] + ', ' + (words[1] || ''), 862, ry, 16.5, '#ffffff', 'left', 900);
    txt(ctx, (words[2] || '') + ', ' + (words[3] || ''), 862, ry + 24, 15.5, '#ffd97a', 'left', 800);
    txt(ctx, 'remembers: ' + returner.rememberedBait + ' bait - home: ' + SPOTS[returner.homeSpot].name,
      862, ry + 47, 14.5, '#cfe8dd', 'left', 700);
    ry += 76;
  }
  txt(ctx, nextGearGoal(state), 862, 596, 16, '#9fe8b1', 'left', 900);
  txt(ctx, 'ENTER: next day - D or ESC: back to fishing', 1020, 630, 15, '#9fc6bb', 'center', 800);
  txtShadow(ctx, 'dawn on the jetty', 168, 452, 17, '#ffffff', 'center', 800);
}

// The lagoon map: six spots, their depths, best times and both legends.
// Click a spot to travel there. Returners are marked where they live.
export function drawSpotMap(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,30,0.5)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 84, 1100, 564, 'rgba(24,44,56,0.97)');
  txt(ctx, 'THE LAGOON: 6 SPOTS, 4 TIMES, 12 LEGENDS', 640, 120, 28, '#ffd97a', 'center', 900);
  txt(ctx, 'click a spot to fish there - G or ESC to return', 640, 150, 17, '#cfe8dd', 'center', 800);

  // the lagoon itself, a paper-cut blob of water
  ctx.fillStyle = '#1d7a78';
  ctx.beginPath();
  ctx.ellipse(640, 410, 470, 190, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.ellipse(610, 392, 420, 162, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    ctx.ellipse(640, 410, 120 + row * 78, 44 + row * 32, -0.04, 0.3, Math.PI - 0.4);
    ctx.stroke();
  }
  // river in, river out
  ctx.strokeStyle = '#2a9d8f';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(150, 300); ctx.quadraticCurveTo(260, 350, 330, 400); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1010, 470); ctx.quadraticCurveTo(1100, 520, 1150, 600); ctx.stroke();
  txt(ctx, 'river in', 190, 282, 15, '#a9e6f5', 'center', 800);
  txt(ctx, 'to the sea', 1110, 560, 15, '#a9e6f5', 'center', 800);

  SPOTS.forEach((spot, index) => {
    const x = 190 + spot.mapX * 900;
    const y = 210 + spot.mapY * 380;
    const isCurrent = index === state.spotIndex;
    const spotLegends = LEGENDS.filter((candidate) => candidate.spot === index);
    const legendCaught = spotLegends.some((candidate) => state.legendLog[candidate.id]);
    ctx.fillStyle = isCurrent ? '#ffb703' : spot.accent;
    ctx.beginPath();
    ctx.arc(x, y, isCurrent ? 21 : 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    txt(ctx, String(index + 1), x, y + 1, 18, '#243447', 'center', 900);
    const labelY = y < 400 ? y - 66 : y + 70;
    rr(ctx, x - 104, labelY - 38, 208, 76, 10);
    ctx.fillStyle = 'rgba(20,28,42,0.92)';
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#ffb703' : 'rgba(255,214,140,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(ctx, spot.name, x, labelY - 24, 16.5, '#ffffff', 'center', 900);
    txt(ctx, spot.depth + ' m deep - best ' + TIMES[spot.bestTime].name, x, labelY - 4, 13.5, '#cfe8dd', 'center', 800);
    spotLegends.forEach((legend, legendIndex) => {
      const landed = Boolean(state.legendLog[legend.id]);
      txtFit(ctx, (landed ? 'landed: ' : '') + legend.name + ' ' + legend.time.toUpperCase(),
        x, labelY + 13 + legendIndex * 16, 198, 12,
        landed ? '#9fe8b1' : '#ffd97a', 'center', 800, 9.5);
    });
    state.clickZones.push({ x: x - 104, y: Math.min(y - 24, labelY - 30), w: 208, h: 110, action: 'spot:' + index });
  });

  // returners waiting at their home spots
  for (const returner of state.returners) {
    const spot = SPOTS[returner.homeSpot];
    const x = 190 + spot.mapX * 900 + 34;
    const y = 210 + spot.mapY * 380 + 30;
    txtShadow(ctx, returner.name + ' ' + returner.sizeFactor.toFixed(2) + 'x', x, y, 14, '#ffb26b', 'left', 900);
  }
  txt(ctx, 'Orange names are your released returners, growing +40% per release and remembering your bait.',
    640, 622, 16, '#ffe9b8', 'center', 800);
}
