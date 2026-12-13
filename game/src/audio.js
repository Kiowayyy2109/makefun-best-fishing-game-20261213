// Synthesized lake sounds — no audio files, just WebAudio oscillators and
// filtered noise: a cast whoosh, a plip, the bite ding, reel clicks, a
// catch arpeggio and the sad snap of a parted line.
let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.12, freq = 900, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

export function playEvent(name, muted) {
  if (!ctx || muted) return;
  switch (name) {
    case 'cast': noise(0.35, 0.1, 1400); tone(520, 0.3, 'sine', 0.05, 900); break;
    case 'splash': noise(0.28, 0.16, 700); tone(320, 0.18, 'sine', 0.08, 140); break;
    case 'nibble': tone(880, 0.09, 'sine', 0.07); break;
    case 'bite': tone(1320, 0.16, 'triangle', 0.2); tone(1760, 0.22, 'triangle', 0.16, null, 0.09); break;
    case 'hook': tone(220, 0.2, 'square', 0.1, 440); noise(0.2, 0.12, 900); break;
    case 'perfect': [660, 880, 1320].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.07)); break;
    case 'reel': tone(1900, 0.03, 'square', 0.035); break;
    case 'steer': tone(540, 0.14, 'triangle', 0.12, 760); break;
    case 'jump': noise(0.3, 0.14, 1100); tone(700, 0.25, 'sine', 0.07, 1200); break;
    case 'catch': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, null, i * 0.1)); noise(0.4, 0.08, 800, 0.05); break;
    case 'legend': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'triangle', 0.17, null, i * 0.12)); break;
    case 'snap': noise(0.12, 0.22, 2600); tone(900, 0.3, 'sawtooth', 0.1, 120); break;
    case 'escape': tone(500, 0.35, 'sine', 0.1, 210); break;
    case 'buy': tone(988, 0.14, 'triangle', 0.15); tone(1319, 0.2, 'triangle', 0.15, null, 0.08); break;
    case 'deny': tone(180, 0.2, 'square', 0.09); break;
    case 'spot': tone(440, 0.12, 'sine', 0.08, 560); break;
    case 'start': [440, 587, 880].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, null, i * 0.09)); break;
    case 'dayend': [784, 659, 523, 392].forEach((f, i) => tone(f, 0.45, 'triangle', 0.13, null, i * 0.16)); break;
  }
}
