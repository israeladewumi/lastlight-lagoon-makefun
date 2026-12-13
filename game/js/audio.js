// audio.js - tiny WebAudio synth: splashes, bites, reels and coin chimes.
// No audio files, no network. M mutes everything.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  return context;
}

function tone(freq, seconds, type, gainValue, slideTo) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
  gain.gain.setValueAtTime(gainValue || 0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function noiseBurst(seconds, gainValue, filterFreq) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 900;
  const gain = ctx.createGain();
  gain.gain.value = gainValue || 0.12;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export const sounds = {
  cast() { tone(320, 0.28, 'sine', 0.05, 720); },
  splash() { noiseBurst(0.35, 0.16, 1100); },
  plip() { tone(880, 0.09, 'sine', 0.05, 520); },
  bite() { tone(1240, 0.12, 'triangle', 0.1); setTimeout(() => tone(1560, 0.14, 'triangle', 0.1), 90); },
  hook() { tone(520, 0.16, 'square', 0.05, 980); noiseBurst(0.2, 0.1, 1600); },
  reelTick() { tone(1900, 0.03, 'square', 0.015); },
  surge() { noiseBurst(0.45, 0.1, 700); tone(180, 0.4, 'sawtooth', 0.03, 110); },
  landed() { tone(660, 0.16, 'triangle', 0.09); setTimeout(() => tone(880, 0.2, 'triangle', 0.09), 120); setTimeout(() => tone(1320, 0.3, 'triangle', 0.09), 260); },
  coins() { tone(1760, 0.1, 'square', 0.04); setTimeout(() => tone(2340, 0.16, 'square', 0.04), 80); },
  release() { tone(740, 0.3, 'sine', 0.07, 1180); noiseBurst(0.3, 0.08, 900); },
  snap() { tone(1400, 0.08, 'square', 0.08, 240); },
  buy() { tone(990, 0.12, 'triangle', 0.08); setTimeout(() => tone(1480, 0.18, 'triangle', 0.08), 100); },
  medal() { tone(1046, 0.18, 'triangle', 0.09); setTimeout(() => tone(1568, 0.28, 'triangle', 0.09), 140); },
};
