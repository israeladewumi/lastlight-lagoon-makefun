// hud.js - counters, meters, the rule banner and the gear panel.
// Everything sits at the edges so the water in the middle stays clear.

import { W, H, panel, rr, txt, txtFit, txtShadow } from './art.js';
import { RULE_TEXT, TITLE_TEXT, modeOf } from './state.js';
import { SPOTS, TIMES, describeSpotTime, windLabel } from './spots.js';
import { RODS, BAITS, LURES } from './gear.js';
import { medalsEarned, medalPoints, nextMedalHint } from './medals.js';
import { formatCoins, scoreTotal } from './economy.js';

export function drawRuleBanner(ctx) {
  ctx.fillStyle = 'rgba(13,43,54,0.94)';
  ctx.fillRect(0, H - 42, W, 42);
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(0, H - 44, W, 2);
  txt(ctx, RULE_TEXT, W / 2, H - 21, 19, '#ffd97a', 'center', 800);
}

export function drawTopBar(ctx, state) {
  const spot = SPOTS[state.spotIndex];
  const time = TIMES[state.timeIndex];
  panel(ctx, 14, 12, 1252, 64, 'rgba(20,28,42,0.90)');
  txt(ctx, 'LASTLIGHT LAGOON', 34, 34, 25, '#ffd97a', 'left', 900);
  txt(ctx, '60 kinds - 12 legends - 240 medals - 1 rule', 34, 59, 15, '#cfe8dd', 'left', 700);
  txt(ctx, spot.name.toUpperCase() + ' - ' + time.name, 372, 34, 24, '#ffffff', 'left', 900);
  const clock = String(Math.floor(state.clockMinutes / 60) % 24).padStart(2, '0')
    + ':' + String(state.clockMinutes % 60).padStart(2, '0');
  txt(ctx, 'Day ' + state.day + '  ' + clock + '  ' + modeOf(state).name, 372, 59, 16, '#cfe8dd', 'left', 700);
  const medals = medalsEarned(state.stats);
  txt(ctx, 'CAUGHT ' + state.catchesToday, 692, 34, 23, '#ffffff', 'left', 900);
  txt(ctx, 'streak x' + state.streak + '  released ' + state.releasedToday, 692, 59, 15, '#cfe8dd', 'left', 700);
  txt(ctx, formatCoins(state.coins), 862, 34, 25, '#ffd97a', 'left', 900);
  txt(ctx, 'MEDALS ' + medals + '/240', 862, 59, 16, '#ffffff', 'left', 800);
  txt(ctx, 'SCORE ' + scoreTotal(state, medalPoints(state.stats)).toLocaleString('en-GB'), 1250, 34, 20, '#ffffff', 'right', 900);
  txt(ctx, state.muted ? 'muted (M)' : 'sound on (M)', 1250, 59, 14, '#cfe8dd', 'right', 700);
}

export function drawGearPanel(ctx, state) {
  const spot = SPOTS[state.spotIndex];
  const time = TIMES[state.timeIndex];
  const info = describeSpotTime(spot, time);
  panel(ctx, 14, 88, 300, 196);
  txt(ctx, 'SPOT ' + (state.spotIndex + 1) + '/6: ' + spot.name, 30, 110, 19, '#ffd97a', 'left', 900);
  // Panel is 300 wide (x=14..314); fit the depth line inside it so the
  // green best-time text cannot overflow the right edge.
  txtFit(ctx, 'depth ' + spot.depth + ' m - ' + info.label, 30, 136, 268, 15,
    info.best ? '#9fe8b1' : '#cfe8dd', 'left', 700, 11);
  txt(ctx, 'bite speed here: ' + info.bitePercent + '%', 30, 158, 16, '#ffffff', 'left', 800);
  txt(ctx, windLabel(state.wind), 30, 182, 16, '#a9e6f5', 'left', 800);
  txt(ctx, 'ROD  ' + RODS[state.rodIndex].name, 30, 210, 16, '#ffffff', 'left', 800);
  txt(ctx, 'BAIT  ' + BAITS[state.baitIndex].name, 30, 234, 16, '#ffffff', 'left', 800);
  txt(ctx, 'LURE  ' + LURES[state.lureIndex].name, 30, 258, 16, '#ffffff', 'left', 800);
  txt(ctx, '1-6 spot - T time - B bait - L lure', 164, 292, 13.5, '#9fc6bb', 'center', 700);
}

export function drawControlsHint(ctx, state) {
  panel(ctx, 14, 560, 430, 106);
  txt(ctx, 'HOW TO FISH', 30, 582, 17, '#ffd97a', 'left', 900);
  const lines = {
    aim: ['Hold SPACE / mouse: charge the cast', 'Release to throw. Aim with the mouse.'],
    casting: ['The bobber flies...', 'Watch the shadows circle it.'],
    waiting: ['Read the shadows: big and slow = heavy.', 'Wait for the dip, the ring and the !'],
    bite: ['NOW! Press SPACE / click to hook!', 'Fast = PERFECT hook, worth x1.5'],
    fight: ['HOLD to reel. RELEASE to give line.', 'Red tension snaps the line.'],
    catch: ['K keeps and sells. R releases to grow +40%.', 'Released fish remember your bait.'],
    escaped: ['It got away. Cast again.', ''],
  };
  const pair = lines[state.phase] || lines.aim;
  txt(ctx, pair[0], 30, 610, 16.5, '#ffffff', 'left', 700);
  txt(ctx, pair[1], 30, 636, 16.5, '#cfe8dd', 'left', 700);
  txt(ctx, 'G lagoon map - S shop/almanac - D ledger - N mode', 30, 658, 14, '#9fc6bb', 'left', 700);
}

export function drawMessage(ctx, state) {
  if (!state.message) return;
  ctx.save();
  const width = Math.min(860, 40 + state.message.length * 10.5);
  panel(ctx, W / 2 - width / 2, 88, width, 46, 'rgba(24,32,44,0.92)');
  txt(ctx, state.message, W / 2, 111, 19, '#fff7e6', 'center', 800);
  ctx.restore();
}

export function meter(ctx, x, y, w, label, fraction, color, valueText) {
  txt(ctx, label, x, y - 14, 16, '#ffffff', 'left', 900);
  if (valueText) txt(ctx, valueText, x + w, y - 14, 16, '#ffd97a', 'right', 900);
  rr(ctx, x, y, w, 20, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  const fillW = Math.max(0, Math.min(1, fraction)) * w;
  if (fillW > 4) {
    rr(ctx, x, y, fillW, 20, 9);
    ctx.fillStyle = color;
    ctx.fill();
  }
  rr(ctx, x, y, w, 20, 9);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawPowerMeter(ctx, state) {
  if (state.phase !== 'aim') return;
  const x = 470;
  const y = 606;
  const w = 420;
  panel(ctx, x - 18, y - 44, w + 36, 96);
  const rod = RODS[state.rodIndex];
  const dist = Math.round(6 + state.power * 26 + rod.castBonus + state.wind * 0.5);
  meter(ctx, x, y, w, 'CAST POWER', state.power, state.power > 0.85 ? '#e63946' : '#ffb703',
    state.charging ? dist + ' m' : 'hold to charge');
  // sweet-spot ticks: deeper water holds bigger fish
  ctx.fillStyle = 'rgba(159,232,177,0.9)';
  ctx.fillRect(x + w * 0.55, y + 22, w * 0.3, 5);
  txt(ctx, 'deep water: bigger fish', x + w * 0.7, y + 40, 14, '#9fe8b1', 'center', 700);
}

export function drawFightPanel(ctx, state) {
  const fight = state.fight;
  const fish = state.hooked;
  if (!fight || !fish) return;
  const rod = RODS[state.rodIndex];
  panel(ctx, 928, 88, 338, 238);
  txt(ctx, fish.isLegend ? 'LEGEND ON THE LINE!' : 'ON THE LINE', 948, 112, 20, fish.isLegend ? '#ffd97a' : '#ffffff', 'left', 900);
  txt(ctx, fish.name, 948, 140, 21, '#ffffff', 'left', 900);
  txt(ctx, fish.kg.toFixed(2) + ' kg - ' + fish.temperament.toUpperCase(), 948, 166, 16, '#cfe8dd', 'left', 800);
  const tensionFrac = fight.tension / rod.tensionLimit;
  meter(ctx, 948, 202, 298, 'LINE TENSION', tensionFrac,
    tensionFrac > 0.82 ? '#e63946' : tensionFrac > 0.6 ? '#f4842c' : '#2a9d8f',
    Math.round(fight.tension) + ' / ' + rod.tensionLimit);
  meter(ctx, 948, 256, 298, 'FISH STAMINA', fight.stamina, '#7fb069',
    Math.round(fight.stamina * 100) + '%');
  txt(ctx, 'distance ' + fight.dist.toFixed(1) + ' m', 948, 298, 18, '#ffffff', 'left', 900);
  txt(ctx, fight.surging ? 'IT SURGES: GIVE LINE!' : 'hold to reel, release to ease', 1246, 298, 15,
    fight.surging ? '#ff8fa3' : '#cfe8dd', 'right', 800);
}

export function drawScoreStrip(ctx, text) {
  panel(ctx, 458, 612, 800, 52, 'rgba(20,28,42,0.92)');
  txtFit(ctx, text, 858, 638, 768, 19, '#ffd97a', 'center', 900, 14);
}

// Explainer panels down the left edge during the fight and the bite:
// the one rule and the risk math, readable in a single glance.
export function drawExplainerPanels(ctx, state) {
  if (state.phase !== 'fight' && state.phase !== 'bite') return;
  panel(ctx, 14, 296, 300, 118, 'rgba(20,28,42,0.88)');
  txt(ctx, 'ONE RULE', 30, 320, 17, '#ffd97a', 'left', 900);
  txt(ctx, 'Release it: +40% size and value,', 30, 346, 15.5, '#ffffff', 'left', 700);
  txt(ctx, 'and it remembers your bait.', 30, 368, 15.5, '#ffffff', 'left', 700);
  txt(ctx, 'Released x3 = a 2.74x fish.', 30, 392, 15.5, '#9fe8b1', 'left', 800);
  panel(ctx, 14, 424, 300, 118, 'rgba(20,28,42,0.88)');
  txt(ctx, state.phase === 'fight' ? 'RISK PAYS' : 'READ THE SHADOW', 30, 448, 17, '#ffd97a', 'left', 900);
  if (state.phase === 'fight') {
    txt(ctx, 'Keep = coins now. Release = a', 30, 474, 15.5, '#ffffff', 'left', 700);
    txt(ctx, 'bigger payday, +3,000c per', 30, 496, 15.5, '#ffffff', 'left', 700);
    txt(ctx, 'release when it is re-landed.', 30, 520, 15.5, '#ffffff', 'left', 700);
  } else {
    txt(ctx, 'Big and slow = heavy. Fast dart', 30, 474, 15.5, '#ffffff', 'left', 700);
    txt(ctx, '= snapper. Ribbon = eel. The', 30, 496, 15.5, '#ffffff', 'left', 700);
    txt(ctx, 'shadow tells you what bites.', 30, 520, 15.5, '#ffffff', 'left', 700);
  }
}

export function drawMedalToast(ctx, state) {
  txtShadow(ctx, 'Next medal: ' + nextMedalHint(state.stats), 1266, 656, 15, '#ffe9b8', 'right', 800);
}

export function drawTitleCard(ctx) {
  txtShadow(ctx, TITLE_TEXT, W / 2, 44, 30, '#ffffff', 'center', 900);
}
