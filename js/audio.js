// Tiny WebAudio synth for sound effects (no audio files).
'use strict';
// ---------- audio ----------
let actx = null, muted = false;
function beep(freq, dur, type = 'sine', vol = 0.08, slide = 0) {
  if (muted || !PREFS.vol) return;
  vol *= PREFS.vol;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* no audio */ }
}
const sfx = {
  shoot: () => beep(660, 0.05, 'triangle', 0.022, 200),
  hit: () => beep(180, 0.08, 'square', 0.028, -80),
  kill: () => beep(420, 0.12, 'triangle', 0.045, 400),
  pick: () => beep(880, 0.06, 'sine', 0.035, 300),
  hurt: () => beep(120, 0.2, 'sawtooth', 0.06, -60),
  dash: () => beep(300, 0.15, 'sine', 0.05, 500),
  pulse: () => beep(200, 0.35, 'sine', 0.09, 600),
  right: () => [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.14, 'triangle', 0.06), i * 80)),
  wrong: () => { beep(220, 0.18, 'square', 0.04); setTimeout(() => beep(165, 0.25, 'square', 0.04), 120); },
  evolve: () => [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'triangle', 0.07), i * 90)),
  level: () => [523, 784].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'sine', 0.05), i * 70)),
  warn: () => beep(140, 0.4, 'square', 0.045),
  spore: () => beep(90, 0.6, 'sine', 0.1, 300),
};

