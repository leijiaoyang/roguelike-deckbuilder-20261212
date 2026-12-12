// audio.js — WebAudio-synthesised sound: no audio files, everything is
// oscillators and filtered noise, started on the first user gesture.
let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.2, freq = 1200, delay = 0) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  cardPick() { noise(0.09, 0.16, 2400); tone(520, 0.08, 'triangle', 0.08); },
  cardPlay() { noise(0.14, 0.22, 1600); tone(392, 0.12, 'triangle', 0.12, 587); },
  attack() { noise(0.16, 0.3, 900); tone(180, 0.16, 'sawtooth', 0.14, 70); },
  heavyHit() { noise(0.28, 0.4, 500); tone(110, 0.3, 'sawtooth', 0.22, 45); },
  block() { tone(240, 0.14, 'square', 0.1, 180); noise(0.08, 0.1, 3000); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.18, 110); },
  burn() { noise(0.3, 0.18, 700); },
  buff() { tone(440, 0.16, 'triangle', 0.14, 660); tone(660, 0.2, 'triangle', 0.1, 880, 0.09); },
  debuff() { tone(330, 0.24, 'triangle', 0.14, 196); },
  draw() { noise(0.07, 0.12, 3200); },
  gold() { tone(988, 0.1, 'sine', 0.14); tone(1319, 0.16, 'sine', 0.12, null, 0.07); },
  heal() { tone(523, 0.25, 'sine', 0.14, 784); },
  death() { tone(392, 0.5, 'triangle', 0.18, 98); noise(0.4, 0.2, 600); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, null, i * 0.14)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.16, null, i * 0.18)); },
  endTurn() { tone(494, 0.12, 'triangle', 0.12, 370); },
  error() { tone(160, 0.16, 'square', 0.1); },
};

export function startAmbient() {
  if (!ensureAudio() || ambientNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const oscs = [110, 164.8, 220].map((f) => {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.connect(filter);
    o.start();
    return o;
  });
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 140;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  filter.connect(gain).connect(master);
  ambientNodes = { oscs, lfo, gain };
}
