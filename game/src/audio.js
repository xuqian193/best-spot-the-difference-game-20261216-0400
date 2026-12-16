// Synthesised office sounds: paper, stamps, the counter bell.
// No audio files, no network; starts on the first user gesture.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

function thud(at = 0, gain = 0.22) {
  const ac = ensure(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * 0.14);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(ac.currentTime + at);
}

export const sounds = {
  find(streak = 1) { tone(660 + streak * 40, 0, 0.12); tone(990 + streak * 40, 0.07, 0.16); },
  wrong() { thud(); tone(140, 0, 0.18, 'triangle', 0.1); },
  hint() { tone(523, 0, 0.1, 'triangle'); tone(784, 0.09, 0.14, 'triangle'); },
  bell() { tone(1568, 0, 0.5, 'sine', 0.08); tone(2093, 0.02, 0.35, 'sine', 0.05); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22)); thud(0.46, 0.12); },
  over() { tone(392, 0, 0.25, 'triangle'); tone(311, 0.18, 0.35, 'triangle'); thud(0.1, 0.16); },
  tick() { tone(1180, 0, 0.05, 'square', 0.03); },
};
