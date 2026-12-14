// logbook.js - the catch card, the almanac and shop, and the day ledger:
// what you caught, what you let go, and what the day was worth.

import { panel, rr, txt, txtFit, txtShadow, drawFish } from './art.js';
import { KINDS, LEGENDS } from './species.js';
import { RODS, BAITS, LURES, nextGearGoal } from './gear.js';
import { MEDAL_CATEGORIES, MEDAL_TIERS, medalsEarned, medalPoints, tiersEarnedIn, nextMedalHint } from './medals.js';
import { valueBreakdown, formatCoins, returnerLine, returnerWorth } from './economy.js';
import { SPOTS, TIMES } from './spots.js';
import { ledgerTotal, modeOf } from './state.js';
import { almanacProgress, legendProgress, progressionLine, scoreBreakdownLine, swimmingLine, nextGoals } from './progression.js';

export function recordCatchInLog(state, fish) {
  if (fish.isLegend && fish.legendId) {
    const entry = state.legendLog[fish.legendId] || { count: 0, bestKg: 0 };
    entry.count += 1;
    entry.bestKg = Math.max(entry.bestKg, fish.kg);
    state.legendLog[fish.legendId] = entry;
    state.stats.legendsCaught += 1;
  } else if (fish.kindId) {
    const entry = state.log[fish.kindId] || { count: 0, bestKg: 0 };
    entry.count += 1;
    entry.bestKg = Math.max(entry.bestKg, fish.kg);
    state.log[fish.kindId] = entry;
    state.stats.kindsCaught = Object.keys(state.log).length;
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

function shopRows(ctx, state, title, items, owned, equipped, x, y, kind) {
  txt(ctx, title, x, y, 17, '#ffd97a', 'left', 900);
  y += 19;
  items.forEach((item, index) => {
    const isOwned = owned[index];
    const isEquipped = equipped === index;
    rr(ctx, x, y - 11, 432, 22, 7);
    ctx.fillStyle = isEquipped ? 'rgba(255,183,3,0.30)' : 'rgba(255,255,255,0.07)';
    ctx.fill();
    txt(ctx, (isEquipped ? 'EQUIPPED ' : isOwned ? 'owned ' : '') + item.name, x + 10, y + 1, 15.5, '#ffffff', 'left', 800);
    txtFit(ctx, isOwned ? item.note : formatCoins(item.price), x + 422, y + 1, 238, 13.5,
      isOwned ? '#9fe8b1' : '#ffd97a', 'right', 800, 10.5);
    state.clickZones.push({ x, y: y - 11, w: 432, h: 22, action: 'buy:' + kind + ':' + index });
    y += 24;
  });
  return y + 5;
}

export function drawAlmanacShop(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,30,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 18, 84, 1244, 564, 'rgba(24,34,48,0.96)');
  const medals = medalsEarned(state.stats);
  const kinds = almanacProgress(state);
  const legends = legendProgress(state);
  txt(ctx, 'ALMANAC ' + kinds.caught + '/24 KINDS + LEGENDS ' + legends.caught + '/6',
    42, 112, 24, '#ffd97a', 'left', 900);
  txt(ctx, 'MEDALS ' + medals + '/96 (' + medalPoints(state.stats).toLocaleString('en-GB') + ' pts)',
    792, 112, 20, '#ffffff', 'left', 900);
  txt(ctx, formatCoins(state.coins) + ' - S/ESC to fish', 1238, 112, 17, '#cfe8dd', 'right', 800);

  // medal wall: 12 categories as readable chips, 6 per row,
  // each naming the category and its earned tiers out of 8.
  MEDAL_CATEGORIES.forEach((category, index) => {
    const earned = tiersEarnedIn(category, state.stats);
    const cx = 42 + (index % 6) * 122;
    const cy = 126 + Math.floor(index / 6) * 24;
    rr(ctx, cx, cy, 118, 20, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    txtFit(ctx, category.name, cx + 7, cy + 10, 82, 12.5, '#cfe8dd', 'left', 800, 9.5);
    txt(ctx, earned + '/8', cx + 111, cy + 10, 13, '#ffb703', 'right', 900);
  });
  txtFit(ctx, 'Next medal: ' + nextMedalHint(state.stats), 1238, 144, 440, 15,
    '#ffe9b8', 'right', 800, 11.5);
  txt(ctx, 'click gear to buy / equip', 1238, 166, 14, '#9fc6bb', 'right', 700);

  // 24-kind grid: 6 across, 4 down
  const gridX = 42;
  const gridY = 176;
  const cellW = 118;
  const cellH = 84;
  KINDS.forEach((kind, index) => {
    const col = index % 6;
    const row = Math.floor(index / 6);
    const x = gridX + col * (cellW + 4);
    const y = gridY + row * (cellH + 4);
    const entry = state.log[kind.id];
    rr(ctx, x, y, cellW, cellH, 10);
    ctx.fillStyle = entry ? 'rgba(255,247,230,0.94)' : 'rgba(255,255,255,0.10)';
    ctx.fill();
    drawFish(ctx, kind, x + cellW / 2, y + 30, 84, 0, { t: state.t, phase: index, silhouette: !entry });
    const shortName = kind.name.replace('Mangrove ', 'Mang. ');
    // Auto-shrink so long names (Gilded Lantern Perch) stay inside the
    // cell with padding instead of touching its borders.
    txtFit(ctx, entry ? shortName : '???', x + cellW / 2, y + 58, cellW - 12, 13.5,
      entry ? '#243447' : '#8fa8b8', 'center', 900, 9);
    txtFit(ctx, entry ? 'x' + entry.count + ' best ' + entry.bestKg.toFixed(2) + ' kg' : kind.pricePerKg + 'c/kg',
      x + cellW / 2, y + 74, cellW - 10, 12.5, entry ? '#5a6b7a' : '#8fa8b8', 'center', 700, 9.5);
  });

  // legends row: silhouettes until caught, with where and when they live
  const legendY = gridY + 4 * (cellH + 4) + 8;
  LEGENDS.forEach((legend, index) => {
    const x = gridX + index * (cellW + 4);
    const entry = state.legendLog[legend.id];
    rr(ctx, x, legendY, cellW, 96, 10);
    ctx.fillStyle = entry ? 'rgba(255,224,150,0.96)' : 'rgba(20,28,44,0.9)';
    ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawFish(ctx, legend, x + cellW / 2, legendY + 32, 92, 0, { t: state.t, silhouette: !entry });
    txtFit(ctx, entry ? legend.name.replace('The ', '') : 'LEGEND ?', x + cellW / 2, legendY + 62,
      cellW - 12, 14, entry ? '#5a3a00' : '#ffd97a', 'center', 900, 9.5);
    txtFit(ctx, SPOTS[legend.spot].name.split(' ').pop() + ' - ' + legend.time.toUpperCase(),
      x + cellW / 2, legendY + 80, cellW - 10, 12.5, entry ? '#7a5a1a' : '#cfe8dd', 'center', 800, 9.5);
  });

  // shop column
  let sy = 176;
  sy = shopRows(ctx, state, 'RODS (5): cast + tension', RODS, state.ownedRods, state.rodIndex, 792, sy, 'rod');
  sy = shopRows(ctx, state, 'BAITS (6): pull species', BAITS, state.ownedBaits, state.baitIndex, 792, sy, 'bait');
  sy = shopRows(ctx, state, 'LURES (4): hook window', LURES, state.ownedLures, state.lureIndex, 792, sy, 'lure');
  // Panel bottom is y=648; keep both lines fully inside it with padding.
  txt(ctx, 'Released fish remember bait: same bait', 792, 612, 15, '#ffe9b8', 'left', 800);
  txt(ctx, 'bites 80% faster, other bait 45% slower.', 792, 634, 15, '#ffe9b8', 'left', 800);
}

export function drawDayLedger(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,30,0.38)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 352, 84, 904, 564, 'rgba(28,38,52,0.96)');
  txt(ctx, 'DAY ' + state.day + ' LEDGER: WHAT THE DAY WAS WORTH', 804, 118, 27, '#ffd97a', 'center', 900);
  txt(ctx, modeOf(state).name + ' - caught ' + state.catchesToday + ' - released ' + state.releasedToday
    + ' - medals ' + medalsEarned(state.stats) + '/96', 804, 148, 18, '#cfe8dd', 'center', 800);

  txt(ctx, 'SOLD TODAY', 388, 184, 19, '#9fe8b1', 'left', 900);
  let y = 214;
  const shown = state.ledger.slice(-11);
  if (shown.length === 0) {
    txt(ctx, 'Nothing sold yet. The lagoon is patient.', 388, y, 17, '#ffffff', 'left', 700);
    y += 30;
  }
  for (const entry of shown) {
    txt(ctx, entry.label, 388, y, 16.5, '#ffffff', 'left', 700);
    txt(ctx, formatCoins(entry.coins), 828, y, 16.5, '#ffd97a', 'right', 900);
    y += 29;
  }
  ctx.strokeStyle = 'rgba(255,214,140,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(388, y + 2); ctx.lineTo(828, y + 2); ctx.stroke();
  txt(ctx, 'DAY TOTAL', 388, y + 30, 21, '#ffffff', 'left', 900);
  txt(ctx, formatCoins(ledgerTotal(state)), 828, y + 30, 24, '#ffd97a', 'right', 900);
  txt(ctx, scoreBreakdownLine(state), 388, y + 62, 16.5, '#ffe9b8', 'left', 900);
  txt(ctx, progressionLine(state), 388, y + 90, 16, '#9fe8b1', 'left', 900);
  txt(ctx, 'KEEP pays now. RELEASE pays +40% later,', 388, y + 122, 15.5, '#ffb26b', 'left', 800);
  txt(ctx, 'and the fish remembers your bait.', 388, y + 146, 15.5, '#ffb26b', 'left', 800);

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
    txt(ctx, 'remembers: ' + returner.rememberedBait + ' bait - worth ' + formatCoins(returnerWorth(returner)),
      862, ry + 47, 14.5, '#cfe8dd', 'left', 700);
    ry += 76;
  }
  txtFit(ctx, swimmingLine(state) + ' if landed', 862, ry + 2, 372, 15.5, '#ffb26b', 'left', 900, 11.5);
  txt(ctx, 'NEXT GOALS', 862, ry + 34, 17, '#ffd97a', 'left', 900);
  let gy = ry + 60;
  for (const goal of nextGoals(state)) {
    txtFit(ctx, '- ' + goal, 862, gy, 372, 14.5, '#ffffff', 'left', 700, 11);
    gy += 24;
  }
  txtFit(ctx, '- ' + nextGearGoal(state), 862, gy, 372, 14.5, '#9fe8b1', 'left', 800, 11);
  txt(ctx, 'ENTER: next day - D or ESC: back to fishing', 804, 626, 16, '#9fc6bb', 'center', 800);
  txtShadow(ctx, 'dawn on the jetty', 168, 452, 17, '#ffffff', 'center', 800);
}

// The lagoon map: six spots, their depths, best times and legends.
// Click a spot to travel there. Returners are marked where they live.
export function drawSpotMap(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,30,0.5)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 84, 1100, 564, 'rgba(24,44,56,0.97)');
  txt(ctx, 'THE LAGOON: 6 SPOTS, 4 TIMES, 6 LEGENDS', 640, 120, 28, '#ffd97a', 'center', 900);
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
    const legend = LEGENDS[index];
    const legendCaught = Boolean(state.legendLog[legend.id]);
    ctx.fillStyle = isCurrent ? '#ffb703' : spot.accent;
    ctx.beginPath();
    ctx.arc(x, y, isCurrent ? 21 : 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    txt(ctx, String(index + 1), x, y + 1, 18, '#243447', 'center', 900);
    const labelY = y < 400 ? y - 58 : y + 62;
    rr(ctx, x - 104, labelY - 30, 208, 60, 10);
    ctx.fillStyle = 'rgba(20,28,42,0.92)';
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#ffb703' : 'rgba(255,214,140,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(ctx, spot.name, x, labelY - 14, 16.5, '#ffffff', 'center', 900);
    txt(ctx, spot.depth + ' m deep - best ' + TIMES[spot.bestTime].name, x, labelY + 7, 13.5, '#cfe8dd', 'center', 800);
    txt(ctx, (legendCaught ? 'landed: ' : 'legend: ') + spot.legend, x, labelY + 24, 12.5,
      legendCaught ? '#9fe8b1' : '#ffd97a', 'center', 800);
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
