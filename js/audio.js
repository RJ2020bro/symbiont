// WebAudio synth for effects and a quiet per-era ambience (no audio files).
'use strict';
// ---------- audio ----------
// Everything goes through one bus: effects -> soft echo -> compressor -> speakers.
let actx = null, muted = false, bus = null, amb = null, noiseBuf = null;
function audio() {
  if (actx) return actx;
  actx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = actx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  bus = actx.createGain(); bus.gain.value = 1;
  const echo = actx.createDelay(1), fb = actx.createGain(), wet = actx.createGain(), lp = actx.createBiquadFilter();
  echo.delayTime.value = 0.19; fb.gain.value = 0.28; wet.gain.value = 0.18; lp.type = 'lowpass'; lp.frequency.value = 2400;
  bus.connect(comp); bus.connect(echo); echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(wet); wet.connect(comp);
  comp.connect(actx.destination);
  noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return actx;
}
// iOS keeps audio suspended until a touch, so wake it on the first one
['touchend', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { try { audio(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} }, { passive: true }));

const lastAt = {};
function beep(freq, dur, type = 'sine', vol = 0.08, slide = 0, key) {
  if (muted || !PREFS.vol) return;
  try {
    audio();
    const t = actx.currentTime;
    if (key) { if (lastAt[key] && t - lastAt[key] < 0.06) return; lastAt[key] = t; } // rapid fire stays clean
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * PREFS.vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* no audio */ }
}
function noise(dur, freq, vol, q = 1) {
  if (muted || !PREFS.vol) return;
  try {
    audio();
    const t = actx.currentTime, s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.3), t + dur); f.Q.value = q;
    g.gain.setValueAtTime(vol * PREFS.vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.02);
  } catch (e) {}
}
// Ambience: two detuned low tones and filtered noise, retuned for each era. Very quiet.
const ERA_TONE = [55, 41.2, 36.7, 49, 61.7, 46.2, 51.9, 38.9, 32.7, 43.7];
function setAmbience(era) {
  try {
    audio();
    const t = actx.currentTime, f0 = ERA_TONE[era % ERA_TONE.length];
    if (!amb) {
      amb = { g: actx.createGain(), o1: actx.createOscillator(), o2: actx.createOscillator(), n: actx.createBufferSource(), nf: actx.createBiquadFilter() };
      amb.g.gain.value = 0; amb.o1.type = 'sine'; amb.o2.type = 'triangle';
      amb.n.buffer = noiseBuf; amb.n.loop = true; amb.nf.type = 'lowpass'; amb.nf.frequency.value = 380;
      const ng = actx.createGain(); ng.gain.value = 0.35;
      amb.o1.connect(amb.g); amb.o2.connect(amb.g); amb.n.connect(amb.nf); amb.nf.connect(ng); ng.connect(amb.g); amb.g.connect(bus);
      amb.o1.start(); amb.o2.start(); amb.n.start();
    }
    amb.o1.frequency.setTargetAtTime(f0, t, 1.2); amb.o2.frequency.setTargetAtTime(f0 * 1.503, t, 1.2);
    amb.g.gain.setTargetAtTime(muted ? 0 : 0.035 * PREFS.vol, t, 0.8);
  } catch (e) {}
}
function stopAmbience() { if (amb && actx) amb.g.gain.setTargetAtTime(0, actx.currentTime, 0.4); }

const sfx = {
  shoot: () => beep(660, 0.05, 'triangle', 0.02, 200, 'shoot'),
  hit: () => { beep(180, 0.07, 'square', 0.022, -80, 'hit'); noise(0.06, 1800, 0.03); },
  kill: () => { beep(420, 0.12, 'triangle', 0.04, 400, 'kill'); noise(0.1, 2600, 0.025, 2); },
  pick: () => beep(880, 0.06, 'sine', 0.03, 300, 'pick'),
  hurt: () => { beep(120, 0.2, 'sawtooth', 0.05, -60); noise(0.15, 600, 0.06); },
  dash: () => noise(0.18, 3000, 0.05, 0.7),
  pulse: () => { beep(200, 0.35, 'sine', 0.09, 600); noise(0.3, 900, 0.04); },
  right: () => [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle', 0.055), i * 80)),
  wrong: () => { beep(220, 0.18, 'square', 0.035); setTimeout(() => beep(165, 0.25, 'square', 0.035), 120); },
  evolve: () => [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.24, 'triangle', 0.06), i * 90)),
  level: () => [523, 784].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'sine', 0.05), i * 70)),
  warn: () => beep(140, 0.4, 'square', 0.04),
  spore: () => beep(90, 0.6, 'sine', 0.1, 300),
  boom: () => { beep(70, 0.5, 'sine', 0.12, -40); noise(0.5, 500, 0.1, 0.6); },
  era: () => [262, 392, 523].forEach((f, i) => setTimeout(() => beep(f, 0.6, 'sine', 0.045), i * 140)),
};
