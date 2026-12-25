// WebAudio synth for sound effects; recorded music tracks (CC0, see CREDITS.md).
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
['touchend', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { try { audio(); if (actx.state === 'suspended') actx.resume(); if (!mus.key && typeof state !== 'undefined' && state === 'title' && !muted) playMusic('title'); } catch (e) {} }, { passive: true }));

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
// Music: recorded tracks by real composers, all dedicated to the public domain (CC0) via FreePD. See CREDITS.md.
// Two <audio> elements cross-fade through Web Audio gains (iOS ignores element.volume).
const TRACKS = { title: 'music/sym-title.mp3', early: 'music/sym-early.mp3', late: 'music/sym-late.mp3' };
const mus = { cur: null, key: '', decks: [] };
function musDeck() {
  const el = new Audio(); el.loop = true; el.preload = 'none'; el.setAttribute('playsinline', '');
  const d = { el, g: null };
  try { audio(); const src = actx.createMediaElementSource(el); d.g = actx.createGain(); d.g.gain.value = 0; src.connect(d.g); d.g.connect(actx.destination); } catch (e) {}
  return d;
}
function playMusic(key) {
  try {
    audio();
    if (!mus.decks.length) mus.decks = [musDeck(), musDeck()];
    const vol = muted ? 0 : 0.55 * PREFS.vol, t = actx.currentTime;
    if (key === mus.key && mus.cur) { if (mus.cur.g) mus.cur.g.gain.setTargetAtTime(vol, t, 0.3); return; }
    const old = mus.cur, nxt = mus.decks[0] === old ? mus.decks[1] : mus.decks[0];
    mus.key = key; mus.cur = nxt;
    if (nxt.el.src.indexOf(TRACKS[key]) < 0) { nxt.el.src = TRACKS[key]; nxt.el.currentTime = 0; }
    const pr = nxt.el.play(); if (pr && pr.catch) pr.catch(() => {});
    if (nxt.g) { nxt.g.gain.cancelScheduledValues(t); nxt.g.gain.setValueAtTime(nxt.g.gain.value, t); nxt.g.gain.linearRampToValueAtTime(vol, t + 2.5); }
    if (old && old.g) { old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value, t); old.g.gain.linearRampToValueAtTime(0, t + 2.5); setTimeout(() => { if (mus.cur !== old) old.el.pause(); }, 2700); }
  } catch (e) {}
}
function setAmbience(era) { playMusic(era >= 5 ? 'late' : 'early'); }
function stopAmbience() { if (mus.cur && mus.cur.g && actx) mus.cur.g.gain.setTargetAtTime(0, actx.currentTime, 0.4); mus.key = ''; }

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
