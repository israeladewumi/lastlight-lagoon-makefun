// main.js - boot, the game loop, scene rendering and player actions.
// LASTLIGHT LAGOON: 60 fish kinds, 12 legends, 240 medals, 1 rule.

import { createState, say, recordLedger, MODES, modeOf } from './state.js';
import { SPOTS, TIMES } from './spots.js';
import { RODS, BAITS, LURES, buyGear } from './gear.js';
import { valueBreakdown, formatCoins } from './economy.js';
import { makeReturner } from './returners.js';
import { legendNamesAtSpot } from './legends.js';
import { medalsEarned } from './medals.js';
import { drawBackdrop, drawJettyAndFisher, drawFish, drawBobber, updateAndDrawSplash, spawnSplash, txtShadow } from './art.js';
import { drawTopBar, drawRuleBanner, drawGearPanel, drawControlsHint, drawMessage, drawPowerMeter, drawFightPanel, drawScoreStrip, drawMedalToast, drawExplainerPanels } from './hud.js';
import { beginCharge, updateCharge, releaseCast, updateCastFlight, resetToAim, drawAimArc } from './cast.js';
import { pickBitingFish, secondsUntilBite, spawnShadows, updateWaiting, updateBite, hookAttempt, drawShadowsAndHints, drawBiteTelegraph } from './bite.js';
import { startFight, updateFight, fishScreenX, fishScreenY, fishLeapAngle } from './fight.js';
import { drawCatchCard, drawAlmanacShop, drawDayLedger, drawSpotMap, recordCatchInLog } from './logbook.js';
import { attachInput, actionHeld } from './input.js';
import { sounds, setMuted } from './audio.js';
import { applyStage, stageFromUrl } from './shots.js';

const canvas = document.getElementById('lagoon');
const ctx = canvas.getContext('2d');
const state = createState();
state.visitedToday = [state.spotIndex];
applyStage(state, stageFromUrl());

let lastTime = performance.now();
let medalsBefore = medalsEarned(state.stats);

function checkMedals() {
  const now = medalsEarned(state.stats);
  if (now > medalsBefore) {
    sounds.medal();
    say(state, 'MEDAL EARNED! ' + now + '/240. ' + (240 - now) + ' to go.');
  }
  medalsBefore = now;
}

function setSpot(index) {
  state.spotIndex = index;
  if (!state.spotsVisited.includes(index)) {
    state.spotsVisited.push(index);
    state.stats.spotsFished = state.spotsVisited.length;
  }
  if (!state.visitedToday.includes(index)) {
    state.visitedToday.push(index);
    state.stats.spotDays += 1;
  }
  const spot = SPOTS[index];
  say(state, spot.name + ': ' + spot.blurb + ' Legends: ' + legendNamesAtSpot(index) + '.');
  checkMedals();
}

function cycleOwned(list, owned, current) {
  for (let step = 1; step <= list.length; step++) {
    const next = (current + step) % list.length;
    if (owned[next]) return next;
  }
  return current;
}

function advanceTime() {
  state.timeIndex = (state.timeIndex + 1) % TIMES.length;
  const starts = [5 * 60 + 40, 12 * 60 + 10, 18 * 60 + 25, 22 * 60 + 50];
  state.clockMinutes = starts[state.timeIndex];
  say(state, TIMES[state.timeIndex].name + ': ' + TIMES[state.timeIndex].note
    + '. Bite speed x' + TIMES[state.timeIndex].bite + ' here.');
}

function throwCast() {
  if (!releaseCast(state)) return;
  if (state.bobber.dist >= 30) state.stats.deepCasts += 1;
  state.hooked = pickBitingFish(state);
  spawnShadows(state, state.hooked);
  state.waitTimer = secondsUntilBite(state, state.hooked);
  state.clockMinutes += 18;
}

function hookNow() {
  const quality = hookAttempt(state);
  if (!quality || !state.hooked) return;
  if (quality === 'perfect') {
    state.stats.perfectHooks += 1;
    state.stats.perfectStreak += 1;
    state.stats.bestPerfectStreak = Math.max(state.stats.bestPerfectStreak, state.stats.perfectStreak);
  } else {
    state.stats.perfectStreak = 0;
  }
  startFight(state, state.hooked, quality);
  checkMedals();
}

function landFish() {
  const fish = state.hooked;
  state.phase = 'catch';
  state.catchCard = fish;
  state.catchesToday += 1;
  state.streak += 1;
  state.stats.totalCatches += 1;
  state.stats.bestStreak = Math.max(state.stats.bestStreak, state.streak);
  if (TIMES[state.timeIndex].id === 'night') state.stats.nightCatches += 1;
  if (TIMES[state.timeIndex].id === 'dawn') state.stats.dawnCatches += 1;
  recordCatchInLog(state, fish);
  spawnSplash(state, 430, 500, 46, 1.2);
  sounds.landed();
  say(state, 'Landed ' + fish.name + '! Keep it for coins, or release it to grow +40%.');
  checkMedals();
}

function loseFish(reason) {
  state.streak = 0;
  state.phase = 'escaped';
  state.phaseTimer = 1.6;
  if (reason === 'snapped') {
    sounds.snap();
    say(state, 'LINE SNAPPED! Red tension breaks line. Give line when it surges.');
  } else if (reason === 'spat') {
    say(state, 'It spat the hook. Hook inside the window: fast is PERFECT.');
  } else {
    say(state, 'It ran to deep water and shook free. Reel between surges.');
  }
  state.hooked = null;
  state.fight = null;
}

function keepFish() {
  const fish = state.catchCard;
  if (!fish) return;
  const value = valueBreakdown(fish);
  state.coins += value.total;
  state.coinsToday += value.total;
  state.stats.coinsEarned += value.total;
  recordLedger(state, fish.name + ' ' + fish.kg.toFixed(2) + ' kg'
    + (fish.hookQuality === 'perfect' ? ', PERFECT hook' : fish.hookQuality === 'good' ? ', GOOD hook' : ''),
  value.total);
  if (fish.returnerName) {
    state.returners = state.returners.filter((r) => r.name !== fish.returnerName);
    state.stats.returnersLanded += 1;
    state.stats.returnerDepth = Math.max(state.stats.returnerDepth, fish.releases || 0);
    state.stats.biggestReturnerKg = Math.max(state.stats.biggestReturnerKg, fish.kg);
  }
  state.catchCard = null;
  sounds.coins();
  resetToAim(state, 'Sold for ' + formatCoins(value.total) + '. Purse ' + formatCoins(state.coins) + '. Cast again.');
  checkMedals();
}

function releaseFish() {
  const fish = state.catchCard;
  if (!fish) return;
  const bait = BAITS[state.baitIndex];
  const returner = makeReturner(fish, bait.id, state.spotIndex, state.returnerSerial);
  state.returnerSerial += 1;
  if (fish.returnerName) {
    returner.name = fish.returnerName;
    state.returners = state.returners.filter((r) => r.name !== fish.returnerName);
  }
  state.returners.push(returner);
  state.releasedToday += 1;
  state.stats.totalReleased += 1;
  state.stats.returnerDepth = Math.max(state.stats.returnerDepth, returner.releases);
  state.stats.biggestReturnerKg = Math.max(state.stats.biggestReturnerKg, returner.kg);
  state.catchCard = null;
  sounds.release();
  spawnSplash(state, 520, 512, 34, 0.9);
  resetToAim(state, returner.name + ' swims off at ' + returner.kg.toFixed(2) + ' kg (+40%), remembering '
    + bait.name + '. It will bite that bait 80% faster.');
  checkMedals();
}

function nextDay() {
  state.day += 1;
  state.stats.daysFished += 1;
  state.catchesToday = 0;
  state.releasedToday = 0;
  state.coinsToday = 0;
  state.ledger = [];
  state.visitedToday = [state.spotIndex];
  state.timeIndex = 0;
  state.clockMinutes = 5 * 60 + 40;
  state.dayTimer = modeOf(state).daySeconds;
  state.screen = 'lagoon';
  resetToAim(state, 'Day ' + state.day + ' dawns. Your released fish grew overnight. Cast!');
  checkMedals();
}

function handleAction(action) {
  if (action === 'keep') keepFish();
  else if (action === 'release') releaseFish();
  else if (action.startsWith('spot:')) {
    setSpot(Number(action.split(':')[1]));
    state.screen = 'lagoon';
    resetToAim(state);
  }
  else if (action.startsWith('buy:')) {
    const [, kind, indexText] = action.split(':');
    const message = buyGear(state, kind, Number(indexText));
    say(state, message);
    if (message.startsWith('Bought')) sounds.buy();
    checkMedals();
  }
}

function press(x, y) {
  for (let i = state.clickZones.length - 1; i >= 0; i--) {
    const zone = state.clickZones[i];
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) {
      handleAction(zone.action);
      return;
    }
  }
  if (state.screen !== 'lagoon') return;
  if (state.phase === 'aim') beginCharge(state);
  else if (state.phase === 'bite') hookNow();
}

function release() {
  if (state.screen !== 'lagoon') return;
  if (state.phase === 'aim' && state.charging) throwCast();
}

function key(name, down) {
  if (!down) {
    if (name === ' ') release();
    return;
  }
  if (name === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    say(state, state.muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (name === 's') {
    state.screen = state.screen === 'almanac' ? 'lagoon' : 'almanac';
    return;
  }
  if (name === 'g') {
    state.screen = state.screen === 'map' ? 'lagoon' : 'map';
    return;
  }
  if (name === 'd') {
    state.screen = state.screen === 'ledger' ? 'lagoon' : 'ledger';
    return;
  }
  if (name === 'escape') {
    state.screen = 'lagoon';
    return;
  }
  if (name === 'enter' && state.screen === 'ledger') {
    nextDay();
    return;
  }
  if (state.screen !== 'lagoon') return;
  if (name === ' ') {
    if (state.phase === 'aim') beginCharge(state);
    else if (state.phase === 'bite') hookNow();
  } else if (name >= '1' && name <= '6' && state.phase === 'aim') {
    setSpot(Number(name) - 1);
  } else if (name === 't' && state.phase === 'aim') {
    advanceTime();
  } else if (name === 'b' && state.phase === 'aim') {
    state.baitIndex = cycleOwned(BAITS, state.ownedBaits, state.baitIndex);
    say(state, 'Bait: ' + BAITS[state.baitIndex].name + '. ' + BAITS[state.baitIndex].note);
  } else if (name === 'l' && state.phase === 'aim') {
    state.lureIndex = cycleOwned(LURES, state.ownedLures, state.lureIndex);
    say(state, 'Lure: ' + LURES[state.lureIndex].name + '. ' + LURES[state.lureIndex].note);
  } else if (name === 'r' && state.phase === 'catch') {
    releaseFish();
  } else if (name === 'r' && state.phase === 'aim') {
    state.rodIndex = cycleOwned(RODS, state.ownedRods, state.rodIndex);
    say(state, 'Rod: ' + RODS[state.rodIndex].name + '. ' + RODS[state.rodIndex].note);
  } else if (name === 'k' && state.phase === 'catch') {
    keepFish();
  } else if (name === 'n' && state.phase === 'aim') {
    state.modeIndex = (state.modeIndex + 1) % MODES.length;
    state.dayTimer = modeOf(state).daySeconds;
    const spot = SPOTS[state.spotIndex];
    say(state, modeOf(state).name + ': ' + modeOf(state).note
      + (modeOf(state).id === 'legend-hunt' ? ' Targets: ' + legendNamesAtSpot(state.spotIndex) + '.' : ''));
  }
}

attachInput(canvas, state, {
  onMove(x, y) {
    if (state.phase === 'aim') state.aimAngle = Math.atan2(y - 420, x - 300);
  },
  onPress: press,
  onRelease: release,
  onKey: key,
});

function update(dt) {
  state.t += state.frozen ? dt * 0.3 : dt;
  if (state.frozen) return;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  if (state.screen !== 'lagoon') return;

  if (modeOf(state).daySeconds > 0 && state.phase !== 'catch') {
    state.dayTimer -= dt;
    if (state.dayTimer <= 0) {
      state.screen = 'ledger';
      say(state, 'Last light fades. Here is what the day was worth.');
      return;
    }
  }

  updateCharge(state, dt);
  const wasCasting = state.phase === 'casting';
  updateCastFlight(state, dt);
  if (wasCasting && state.phase === 'waiting') {
    // waitTimer was set at the throw; shadows start circling now
  }
  updateWaiting(state, dt);
  if (updateBite(state, dt)) loseFish('spat');
  if (state.phase === 'fight') {
    const outcome = updateFight(state, dt, actionHeld(state));
    if (outcome === 'landed') landFish();
    else if (outcome) loseFish(outcome);
  }
  if (state.phase === 'escaped') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) resetToAim(state, 'Cast again. The lagoon forgives quickly.');
  }
}

function drawLine(tip, toX, toY, taut) {
  ctx.strokeStyle = taut ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.75)';
  ctx.lineWidth = taut ? 2.6 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  if (taut) {
    ctx.lineTo(toX, toY);
  } else {
    ctx.quadraticCurveTo((tip.tipX + toX) / 2, Math.max(tip.tipY, toY) + 46, toX, toY);
  }
  ctx.stroke();
}

function render(dt) {
  state.clickZones = [];
  drawBackdrop(ctx, state);

  if (state.phase === 'waiting' || state.phase === 'bite') {
    drawShadowsAndHints(ctx, state, true);
  }

  const lean = state.phase === 'fight' && state.fight
    ? -0.05 - Math.min(0.16, state.fight.tension / 900)
    : 0.02;
  const tip = drawJettyAndFisher(ctx, state, lean);

  if (state.phase === 'aim') {
    drawAimArc(ctx, state);
    drawBobber(ctx, tip.tipX + 6, tip.tipY + 26, state.t, false);
  } else if (state.phase === 'casting') {
    drawLine(tip, state.bobber.x, state.bobber.y, false);
    drawBobber(ctx, state.bobber.x, state.bobber.y, state.t, false);
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    drawAimArc(ctx, state);
    drawLine(tip, state.bobber.x, state.bobber.y - 8, state.phase === 'bite');
    drawBobber(ctx, state.bobber.x, state.bobber.y, state.t, state.phase === 'bite');
    drawBiteTelegraph(ctx, state);
  } else if (state.phase === 'fight' && state.hooked) {
    const fish = state.hooked;
    const fx = fishScreenX(state);
    const fy = fishScreenY(state);
    const length = Math.min(390, 130 + fish.kg * 14);
    // shadow under the leaping fish
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#082f3a';
    ctx.beginPath();
    ctx.ellipse(fx, 528, length * 0.42, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawFish(ctx, fish, fx, fy, length, fishLeapAngle(state),
      { t: state.t, flip: true, openMouth: true });
    drawLine(tip, fx - length * 0.44, fy + 6, true);
    txtShadow(ctx, fish.name + ' ' + fish.kg.toFixed(2) + ' kg', fx, fy - length * 0.34 - 18,
      22, '#ffffff', 'center', 900);
  }

  updateAndDrawSplash(ctx, state, state.frozen ? dt * 0.25 : dt);

  if (state.screen === 'lagoon') {
    drawGearPanel(ctx, state);
    drawExplainerPanels(ctx, state);
    drawControlsHint(ctx, state);
    drawMessage(ctx, state);
    drawPowerMeter(ctx, state);
    drawFightPanel(ctx, state);
    if (state.scoreStrip) drawScoreStrip(ctx, state.scoreStrip);
    else if (state.phase === 'fight') drawMedalToast(ctx, state);
    if (state.phase === 'catch') drawCatchCard(ctx, state);
  } else if (state.screen === 'almanac') {
    drawAlmanacShop(ctx, state);
    drawMessage(ctx, state);
  } else if (state.screen === 'ledger') {
    drawDayLedger(ctx, state);
  } else if (state.screen === 'map') {
    drawSpotMap(ctx, state);
  }
  // Top bar last (before the rule banner) so the almanac/ledger/map
  // dimming overlays cannot grey it out; it reads at full brightness
  // on every screen, and nothing else occupies its strip.
  drawTopBar(ctx, state);
  drawRuleBanner(ctx);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render(dt);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
