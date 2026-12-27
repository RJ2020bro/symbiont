// Canvas setup, shared helpers and constants.
'use strict';
const cv = document.getElementById('c');
const cx = cv.getContext('2d');
let VW = 0, VH = 0;
// Pixel density cap. The main loop lowers it if frames run slow (old phones, Chromebooks).
// Phones draw at 1.5x: sharp enough on a 3x screen and about half the pixels of 2x, which keeps the
// WebGL finishing pass (it uploads the canvas every frame) inside the frame budget.
const COARSE = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
let renderScale = COARSE ? 1.5 : 2;
// Graphics tier for the 3D view: high (desktops), medium (phones, tablets, modest laptops) or low (weak
// devices: the plain pipeline the game had before the graphics upgrade). ?quality=low|medium|high pins a
// tier and turns off the frame-time governor; otherwise view3d.js steps features down when frames run slow.
// Adding &auto to a pinned tier keeps the governor running (used by the tests).
const QUALITY = (() => {
  let q = null, auto = false; try { const sp = new URLSearchParams(location.search); q = sp.get('quality'); auto = sp.has('auto'); } catch (e) {}
  const pinned = q === 'low' || q === 'medium' || q === 'high' ? q : null;
  const mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 0;
  let tier = 'high';
  if ((mem && mem <= 2) || (!COARSE && cores && cores <= 2)) tier = 'low';
  else if (COARSE || (mem && mem < 4) || (cores && cores < 4)) tier = 'medium';
  return { tier: pinned || tier, pinned: !!pinned, forced: !!pinned && !auto };
})();
const SAFE = { t: 0 };
// Era story sheets. Automated test runs skip them unless they ask (window.__symStory).
const STORY = !navigator.webdriver || !!window.__symStory;
function readSafe() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px)'; document.body.appendChild(d); SAFE.t = d.offsetHeight || 0; d.remove(); }
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, renderScale);
  VW = window.innerWidth; VH = window.innerHeight;
  cv.width = Math.floor(VW * dpr); cv.height = Math.floor(VH * dpr);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (document.body) readSafe();
}
window.addEventListener('resize', resize); resize();

const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TAU = Math.PI * 2;
const WORLD = { w: 2400, h: 1600 };
const ERA_LEN = 30; // seconds per era; eras can override with len
// Player settings (plan step 34). Saved on the device only.
const PREFS = Object.assign({ lang: (navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en', vol: 1, timer: false, steer: 'follow', rm: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), tz: 1 },
  (() => { try { return JSON.parse(localStorage.getItem('symbiont_prefs') || '{}'); } catch (e) { return {}; } })());
function savePrefs() { try { localStorage.setItem('symbiont_prefs', JSON.stringify(PREFS)); } catch (e) {} document.documentElement.style.setProperty('--tz', PREFS.tz); }
let REDUCED_MOTION = PREFS.rm;
// Steam achievements on the desktop build; remembered locally so each fires once. No-op on web and phones.
function achieve(id) {
  try {
    const got = JSON.parse(localStorage.getItem('symbiont_ach') || '{}');
    if (got[id]) return; got[id] = 1; localStorage.setItem('symbiont_ach', JSON.stringify(got));
    if (window.symbiontDesktop) window.symbiontDesktop.steam.unlock(id);
  } catch (e) {}
}

