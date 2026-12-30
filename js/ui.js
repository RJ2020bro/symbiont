// Input, menus (quiz, cards, pause, end) and the main loop.
'use strict';
// ---------- input ----------
const keys = new Set();
const touch = { active: false, id: null, sx: 0, sy: 0, x: 0, y: 0 };
let isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches; // phones show DASH/PULSE from the first frame
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (state === 'play') {
    if (k === ' ') game.dash();
    if (k === 'e' || k === 'shift') game.pulse();
    if (k === 'p' || k === 'escape') setPause(true);
  } else if (state === 'pause' && (k === 'p' || k === 'escape')) setPause(false);
  else if (state === 'card' && ['1', '2', '3'].includes(k)) { const c = $('cards').children[+k - 1]; if (c) c.click(); }
  else if (state === 'quiz' || state === 'test') {
    if (['1', '2', '3'].includes(k)) { const b = $('quizOpts').children[+k - 1]; if (b && !b.disabled) b.click(); }
    if (k === 'enter' && !$('quizNext').classList.contains('hidden')) { e.preventDefault(); $('quizNext').click(); }
  }
  else if (state === 'title' && k === 'enter') startGame();
  else if (state === 'story' && (k === 'enter' || k === ' ')) $('stGo').click();
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => { keys.clear(); if (state === 'play') setPause(true); });
cv.addEventListener('touchstart', e => {
  isTouch = true; showTouch();
  for (const t of e.changedTouches) if (!touch.active) { touch.active = true; touch.id = t.identifier; touch.sx = touch.x = t.clientX; touch.sy = touch.y = t.clientY; }
  e.preventDefault();
}, { passive: false });
cv.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) if (t.identifier === touch.id) {
    touch.x = t.clientX; touch.y = t.clientY;
    const dx = touch.x - touch.sx, dy = touch.y - touch.sy, d = Math.hypot(dx, dy);
    if (d > 44) { touch.sx = touch.x - dx / d * 44; touch.sy = touch.y - dy / d * 44; }
  }
  e.preventDefault();
}, { passive: false });
const endTouch = e => { for (const t of e.changedTouches) if (t.identifier === touch.id) touch.active = false; };
cv.addEventListener('touchend', endTouch); cv.addEventListener('touchcancel', endTouch);
$('bDash').addEventListener('touchstart', e => { e.preventDefault(); if (state === 'play') game.dash(); }, { passive: false });
$('bPulse').addEventListener('touchstart', e => { e.preventDefault(); if (state === 'play') game.pulse(); }, { passive: false });
// haptics: native on the app builds (Capacitor), vibration API elsewhere; off with reduced motion
function buzz(ms) {
  if (REDUCED_MOTION) return;
  try { const H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics; if (H) H.impact({ style: ms > 40 ? 'HEAVY' : 'LIGHT' }); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
}
// controllers: left stick or D-pad moves, A dashes, X or RB pulses, Start pauses; in menus the D-pad moves focus and A chooses
const pad = { on: false, held: {}, next: 0 };
function padState() {
  const g = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
  if (!g) return null;
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
  let mx = Math.abs(g.axes[0]) > 0.2 ? g.axes[0] : 0, my = Math.abs(g.axes[1]) > 0.2 ? g.axes[1] : 0;
  if (b(14)) mx = -1; if (b(15)) mx = 1; if (b(12)) my = -1; if (b(13)) my = 1;
  return { mx, my, b };
}
function padMenuMove(dir) {
  const box = state === 'story' ? $('storyUI') : state === 'card' ? $('cards') : state === 'pause' ? $('pauseUI') : state === 'end' ? $('endUI') : state === 'title' ? $('titleUI') : $('quizUI') || document;
  const els = [...box.querySelectorAll('button:not([disabled])')].filter(e => e.offsetParent);
  if (!els.length) return;
  const i = els.indexOf(document.activeElement);
  els[i < 0 ? 0 : (i + dir + els.length) % els.length].focus();
}
function padPoll(t) {
  const s = padState();
  if (s) {
    const edge = i => { const was = pad.held[i]; pad.held[i] = s.b(i); return s.b(i) && !was; };
    if (state === 'play') {
      if (edge(0)) game.dash();
      if (edge(2) | edge(5)) game.pulse();
      if (edge(9)) setPause(true);
    } else {
      const v = s.my || s.mx;
      if (v && t > pad.next) { padMenuMove(v > 0 ? 1 : -1); pad.next = t + 220; } else if (!v) pad.next = 0;
      if (edge(0)) { const a = document.activeElement; if (a && a.tagName === 'BUTTON') a.click(); else if (state === 'title') startGame(); }
      if (edge(9) && state === 'pause') setPause(false);
      edge(2); edge(5);
    }
  }
  if (pad.on) requestAnimationFrame(padPoll);
}
addEventListener('gamepadconnected', () => { if (!pad.on) { pad.on = true; requestAnimationFrame(padPoll); toast(T('Controller connected. Stick moves, A dashes, X pulses, Start pauses.'), 4); } });
addEventListener('gamepaddisconnected', () => { if (!navigator.getGamepads || ![...navigator.getGamepads()].some(Boolean)) pad.on = false; });
function showTouch() { if (state === 'play') { $('bDash').classList.remove('hidden'); $('bPulse').classList.toggle('hidden', !(game && game.p.mito)); $('bPause').classList.remove('hidden'); } }
function hideTouch() { $('bDash').classList.add('hidden'); $('bPulse').classList.add('hidden'); $('bPause').classList.add('hidden'); }

let toastT = 0;
function toast(html, secs = 4) { const el = $('toast'); el.innerHTML = html; el.style.opacity = 1; toastT = secs; }

// ---------- UI ----------
function formsHTML(merged) { return FORM_ORDER.map(([k, n]) => `<span class="${k === 'start' || merged.has(k) ? 'on' : ''}">${n}</span>`).join(''); }
function resumePlay() { touch.active = false; state = 'play'; if (isTouch) showTouch(); last = performance.now(); }

// One short sheet at the start of every era: what changed, who you are now, what to do. Tap to go.
function showStory(g) {
  g.storyPending = false;
  const E = ERAS[g.era];
  state = 'story'; hideTouch(); toastT = 0; $('toast').style.opacity = 0;
  $('stKick').textContent = T('Era {0} of {1}', g.era + 1, ERAS.length) + ' · ' + E.when;
  $('stTitle').textContent = E.name;
  $('stWhyL').textContent = T('What changed'); $('stYouL').textContent = T('You are'); $('stDoL').textContent = T('Your goal');
  $('stWhy').textContent = E.why; $('stYou').textContent = E.you; $('stDo').textContent = E.todo;
  $('stGo').textContent = T("Let's go");
  $('storyUI').classList.remove('hidden');
  setTimeout(() => $('stGo').focus({ preventScroll: true }), 50);
}
$('stGo').onclick = () => { $('storyUI').classList.add('hidden'); if (state === 'story') { resumePlay(); if (game) toast(`<b>${ERAS[game.era].todo}</b>`, 5); } };

// ---------- Codex: everything you have met, kept between runs ----------
let codex = new Set(); try { codex = new Set(JSON.parse(localStorage.getItem('symbiont_codex') || '[]')); } catch (e) {}
function codexAdd(k) { if (codex.has(k)) return; codex.add(k); try { localStorage.setItem('symbiont_codex', JSON.stringify([...codex])); } catch (e) {} if (game && state === 'play' && !k.startsWith('era_')) game.newCodex = 2.2; }
function codexEntries() {
  const L = [];
  ERAS.forEach((E, i) => L.push({ k: 'era_' + i, grp: T('Eras'), name: E.name, sub: E.when, text: E.why, col: E.bg[0] === '#1a1433' ? '#8f7ad6' : '#f2c46d' }));
  for (const [g, G] of Object.entries(GATES)) L.push({ k: 'm_' + g, grp: T('Merges'), name: G.short, sub: G.form, text: G.gain, col: G.color });
  for (const [k, E] of Object.entries(ENEMY_KINDS)) L.push({ k: 'e_' + k, grp: T('Creatures'), name: E.name, sub: '', text: (E.fact || E.lore || '').replace(/<[^>]+>/g, ''), col: E.color });
  return L;
}
function openCodex() {
  const L = codexEntries(), got = L.filter(e => codex.has(e.k)).length;
  $('cxCount').textContent = T('{0} of {1} found', got, L.length);
  let html = '', grp = '';
  for (const e of L) {
    if (e.grp !== grp) { grp = e.grp; html += `<h3>${grp}</h3>`; }
    const on = codex.has(e.k);
    html += `<div class="cx ${on ? '' : 'locked'}"><i style="background:${on ? e.col : '#3a2d30'}"></i><div><b>${on ? e.name : '???'}</b>${on && e.sub ? `<span>${e.sub}</span>` : ''}<p>${on ? e.text : T('Play to discover this.')}</p></div></div>`;
  }
  $('cxList').innerHTML = html;
  $('titleUI').classList.add('hidden'); $('codexUI').classList.remove('hidden');
}

function showQuiz(q, tag, done) {
  if (!q) { done(true); return; }
  state = 'quiz'; hideTouch(); toastT = 0; $('toast').style.opacity = 0;
  $('quizTag').textContent = tag;
  $('quizQ').textContent = q.q;
  const order = shuffle([0, 1, 2]);
  const box = $('quizOpts'); box.innerHTML = '';
  $('quizWhy').classList.add('hidden'); $('quizNext').classList.add('hidden');
  order.forEach((oi, i) => {
    const b = document.createElement('button');
    b.textContent = `${i + 1}. ${q.a[oi]}`;
    b.onclick = () => {
      const ok = oi === q.c;
      [...box.children].forEach((btn, j) => { btn.disabled = true; if (order[j] === q.c) btn.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      ok ? sfx.right() : sfx.wrong();
      game.record(q, ok);
      $('quizWhy').innerHTML = `<b>${T(ok ? 'Right!' : 'Not quite.')}</b> ${q.why}${ok ? '' : ` <i>${T('This one will come back later.')}</i>`}`;
      $('quizWhy').classList.remove('hidden');
      const nb = $('quizNext'); nb.classList.remove('hidden'); nb.focus();
      nb.onclick = () => { $('quizUI').classList.add('hidden'); resumePlay(); done(ok); };
    };
    box.appendChild(b);
  });
  $('quizUI').classList.remove('hidden');
  box.firstChild.focus();
}

function showCards(list, bonus) {
  if (!list.length) { resumePlay(); return; }
  state = 'card'; hideTouch(); toastT = 0; $('toast').style.opacity = 0;
  $('cardTitle').textContent = T(bonus ? 'Good memory! +2 health. Pick a trait' : 'Mutation! Pick a trait');
  const box = $('cards'); box.innerHTML = '';
  list.forEach((u, i) => {
    const d = document.createElement('div');
    d.className = 'card'; d.tabIndex = 0; d.setAttribute('role', 'button');
    d.setAttribute('aria-label', `${u.name}. ${u.eff}`);
    const lvl = game.taken[u.id] || 0;
    d.innerHTML = `<span class="key">${i + 1}</span><b>${u.name}${lvl ? ' ' + 'I'.repeat(lvl + 1) : ''}</b><div class="eff">${u.eff}</div><div class="fact">${u.fact}</div>`;
    d.onclick = () => { game.choose(u); $('cardUI').classList.add('hidden'); resumePlay(); };
    d.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); d.click(); } };
    box.appendChild(d);
  });
  $('cardUI').classList.remove('hidden');
  box.firstChild.focus();
}

function setPause(on) {
  if (on && state === 'play') {
    state = 'pause'; hideTouch();
    $('pauseForms').innerHTML = formsHTML(game.merged);
    $('pauseStats').textContent = `${ERAS[game.era].name}. ${T('Questions right: {0} of {1}.', game.correct, game.answered)}`;
    $('pauseUI').classList.remove('hidden'); $('resumeBtn').focus();
    $('photoBtn').classList.toggle('hidden', !V3.on);
  } else if (!on && state === 'pause') { $('pauseUI').classList.add('hidden'); resumePlay(); }
}
// Photo mode: from the pause menu, orbit and zoom the camera around your cell and save a picture.
const photoCam = { yaw: 0, tilt: 0.4, zoom: 0.55 };
function setPhoto(on) {
  if (on && state === 'pause' && V3.on) {
    state = 'photo'; Object.assign(photoCam, { yaw: 0, tilt: 0.55, zoom: 0.36 }); V3.photo = photoCam;
    $('pauseUI').classList.add('hidden'); $('photoUI').classList.remove('hidden'); document.body.classList.add('photo'); $('phSave').focus();
  } else if (!on && state === 'photo') {
    V3.photo = null; document.body.classList.remove('photo'); $('photoUI').classList.add('hidden');
    state = 'pause'; $('pauseUI').classList.remove('hidden'); $('photoBtn').focus();
  }
}
{
  const pts = new Map(); let pinch = 0;
  const clampCam = () => { photoCam.tilt = Math.max(0.05, Math.min(1.25, photoCam.tilt)); photoCam.zoom = Math.max(0.22, Math.min(1.6, photoCam.zoom)); };
  addEventListener('pointerdown', e => { if (state !== 'photo' || e.target.closest('#photoUI .phBar')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  addEventListener('pointermove', e => {
    if (state !== 'photo' || !pts.has(e.pointerId)) return;
    const o = pts.get(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { photoCam.yaw -= (e.clientX - o.x) * 0.008; photoCam.tilt += (e.clientY - o.y) * 0.005; }
    else { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) photoCam.zoom *= pinch / d; pinch = d; }
    clampCam();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('wheel', e => { if (state !== 'photo') return; photoCam.zoom *= Math.exp(e.deltaY * 0.0012); clampCam(); }, { passive: true });
  addEventListener('keydown', e => {
    if (state !== 'photo') return;
    const k = e.key;
    if (k === 'Escape') setPhoto(false);
    else if (k === 'ArrowUp') photoCam.tilt -= 0.06; else if (k === 'ArrowDown') photoCam.tilt += 0.06;
    else if (k === 'ArrowLeft') photoCam.yaw += 0.08; else if (k === 'ArrowRight') photoCam.yaw -= 0.08;
    else if (k === '+' || k === '=') photoCam.zoom *= 0.9; else if (k === '-') photoCam.zoom *= 1.1;
    clampCam();
  });
}
$('photoBtn').onclick = () => setPhoto(true);
$('phDone').onclick = () => setPhoto(false);
// Inside the Claude app the page can't download directly; use the host's save sheet when it is offered.
let photoDL = null;
if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { photoDL = d; }).catch(() => {});
$('phSave').onclick = () => {
  V3.snap = blob => {
    if (!blob) return;
    if (photoDL) { photoDL.save({ filename: `symbiont-${(ERAS[game.era].name || 'photo').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, data: blob })
      .then(() => { $('photoUI').querySelector('.phHint').textContent = T('Photo saved'); }).catch(() => {}); return; }
    const name = `symbiont-${(ERAS[game.era].name || 'photo').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    const file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Symbiont' }).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    $('photoUI').querySelector('.phHint').textContent = T('Photo saved');
  };
};
// First-run coaching (plan step 33): three tips in era 1, about 40 seconds, once per device.
function coach(g) {
  let done = false; try { done = !!localStorage.getItem('symbiont_tut'); } catch (e) {}
  if (done) return;
  const tips = [
    [6.5, T(isTouch ? (PREFS.steer === 'stick' ? '<b>Swim:</b> hold and drag anywhere on the screen.' : '<b>Swim:</b> touch where you want to go. Your cell follows your finger.') : '<b>Swim:</b> WASD or the arrow keys.')],
    [13, T('Your cell fires enzymes by itself. <b>Dodge</b> the bigger cells; DASH gives a burst of speed.')],
    [20, T('Find the <b>glowing microbe</b> and swim into it. Answer its question right and you merge with it.')]];
  let i = 0;
  const tick = () => {
    if (game !== g) return;
    if (state === 'play' && i < tips.length && g.t >= tips[i][0]) { toast(tips[i][1], 5.5); i++; }
    if (i >= tips.length) { try { localStorage.setItem('symbiont_tut', '1'); } catch (e) {} return; }
    setTimeout(tick, 400);
  };
  tick();
}
function startGame(keepClassroom) {
  if (keepClassroom !== true && typeof classroom !== 'undefined') classroom.active = false;
  ['titleUI', 'endUI', 'pauseUI', 'cardUI', 'scienceUI', 'quizUI', 'storyUI', 'codexUI', 'postBtn', 'classBox', 'classCsv'].forEach(id => $(id).classList.add('hidden'));
  game = new Game(); resumePlay();
  coach(game);
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {}
}
$('startBtn').onclick = () => startGame();
$('bPause').addEventListener('touchstart', e => { e.preventDefault(); if (state === 'play') setPause(true); }, { passive: false });
$('bPause').addEventListener('click', () => { if (state === 'play') setPause(true); });
// Settings panel (plan step 34), opened from the title or the pause menu
let setFrom = null;
function openSettings(from) {
  setFrom = from; $(from).classList.add('hidden'); $('setUI').classList.remove('hidden');
  document.querySelectorAll('#sSteer button').forEach(b => b.classList.toggle('on', b.dataset.v === PREFS.steer));
  $('sVol').value = PREFS.vol; $('sRm').checked = PREFS.rm; $('sTimer').checked = !!PREFS.timer;
  document.querySelectorAll('#sTz button').forEach(b => b.classList.toggle('on', +b.dataset.v === PREFS.tz));
  $('setDone').focus();
}
$('setBtn').onclick = () => openSettings('titleUI');
$('pSetBtn').onclick = () => openSettings('pauseUI');
$('setDone').onclick = () => { $('setUI').classList.add('hidden'); $(setFrom || 'titleUI').classList.remove('hidden'); };
$('sLang').value = LANG;
$('sLang').onchange = () => { PREFS.lang = $('sLang').value; savePrefs(); location.reload(); };
$('sVol').oninput = () => { PREFS.vol = +$('sVol').value; savePrefs(); if (game && state !== 'end') setAmbience(game.era); };
$('sVol').onchange = () => sfx.pick();
$('sRm').onchange = () => { PREFS.rm = $('sRm').checked; REDUCED_MOTION = PREFS.rm; savePrefs(); };
$('sTimer').onchange = () => { PREFS.timer = $('sTimer').checked; savePrefs(); };
document.querySelectorAll('#sSteer button').forEach(b => b.onclick = () => { PREFS.steer = b.dataset.v; savePrefs(); document.querySelectorAll('#sSteer button').forEach(x => x.classList.toggle('on', x === b)); });
document.querySelectorAll('#sTz button').forEach(b => b.onclick = () => { PREFS.tz = +b.dataset.v; savePrefs(); document.querySelectorAll('#sTz button').forEach(x => x.classList.toggle('on', x === b)); });
savePrefs();
$('againBtn').onclick = () => startGame();
$('codexBtn').onclick = openCodex;
$('cxBack').onclick = () => { $('codexUI').classList.add('hidden'); $('titleUI').classList.remove('hidden'); };
$('howBtn').onclick = () => { $('titleUI').classList.add('hidden'); $('scienceUI').classList.remove('hidden'); };
$('sciBack').onclick = () => { $('scienceUI').classList.add('hidden'); $('titleUI').classList.remove('hidden'); };
$('resumeBtn').onclick = () => setPause(false);
$('muteBtn').onclick = () => { muted = !muted; $('muteBtn').textContent = T(muted ? 'Sound: off' : 'Sound: on'); if (muted) stopAmbience(); else if (game && state !== 'end') setAmbience(game.era); };
$('quitBtn').onclick = () => { state = 'title'; game = null; playMusic('title'); $('pauseUI').classList.add('hidden'); $('titleUI').classList.remove('hidden'); hideTouch(); };

// title background: drifting partners from every era
const ambient = [];
for (let i = 0; i < 26; i++) ambient.push({ x: Math.random(), y: Math.random(), g: ['hgt', 'mito', 'chloro', 'multi'][i % 4], w: rand(0, TAU), s: rand(0.005, 0.02) });
function drawTitleBG(t) {
  const g = cx.createRadialGradient(VW / 2, VH / 2, 40, VW / 2, VH / 2, Math.max(VW, VH));
  g.addColorStop(0, '#3d2a1c'); g.addColorStop(1, '#0d0a08');
  cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
  for (const a of ambient) {
    a.x += Math.cos(a.w) * a.s * 0.05; a.y += Math.sin(a.w) * a.s * 0.05; a.w += 0.004;
    a.x = (a.x + 1.1) % 1.1; a.y = (a.y + 1.1) % 1.1;
    cx.globalAlpha = 0.45; drawPartner(a.g, a.x * VW - 30, a.y * VH - 30, 13, t + a.w, GATES[a.g].color); cx.globalAlpha = 1;
  }
}

let gameSpeed = 1;
try { gameSpeed = Math.min(1, Math.max(0.5, +(localStorage.getItem('symbiont_speed') || 1))); } catch (e) {}
$('speedSel').value = Math.round(gameSpeed * 100); $('speedV').textContent = Math.round(gameSpeed * 100) + '%';
$('speedSel').oninput = () => {
  gameSpeed = +$('speedSel').value / 100; $('speedV').textContent = $('speedSel').value + '%';
  try { localStorage.setItem('symbiont_speed', gameSpeed); } catch (e) {}
};

// 3D view: its governor (GOV in gfx.js) learns the screen's own frame rate, then sheds one effect at a time
// (reflections, bloom, the PBR look, the finishing pass, resolution) only when frames run slower than that.
// 2D view: if the median frame over ~1.5 s is slower than 45 fps, draw at a lower pixel density.
const frameTimes = [];
let lastFrameAt = 0;
function adaptQuality(now) {
  const ft = lastFrameAt ? now - lastFrameAt : 0;
  lastFrameAt = now;
  if (V3.on) { if (ft && state === 'play') V3.govern(ft); return; }
  if (ft && state === 'play') frameTimes.push(ft);
  if (frameTimes.length < 90) return;
  const median = frameTimes.sort((a, b) => a - b)[45];
  frameTimes.length = 0;
  if (median > 22 && renderScale > 1 && (window.devicePixelRatio || 1) > 1) { renderScale = Math.max(1, renderScale - 0.5); resize(); }
  else if (median > 22 && post.on) post.tooSlow();
}

function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  dt *= gameSpeed; // accessibility: slower game for players who need more reaction time
  if (window.__symSpeed) dt *= window.__symSpeed;
  adaptQuality(now);
  if (toastT > 0) { toastT -= Math.min(dt, 0.05); if (toastT <= 0) $('toast').style.opacity = 0; }
  if (state === 'play' && game && game.storyPending) showStory(game);
  if (state === 'play' && game && (game.freeze > 0 || game.cine)) {
    // hit-stop and the merge moment pause the simulation while the picture keeps moving
    const rdt = Math.min(0.05, dt);
    if (game.hurtFlash > 0) game.hurtFlash -= rdt;
    if (game.cine) { game.cine.t += rdt; game.t += rdt * 0.15; if (game.cine.t >= game.cine.max) game.cine = null; }
    else game.freeze -= rdt;
  } else if (state === 'play' && game) {
    if (game.hurtFlash > 0) game.hurtFlash -= dt;
    const steps = Math.ceil(dt / 0.034);
    for (let i = 0; i < steps && state === 'play'; i++) game.update(dt / steps);
    game.runT += dt; if (gameSpeed < 1) game.slowed = true;
  }
  const rt = $('runTimer'), showT = PREFS.timer && game && state !== 'title' && state !== 'end';
  rt.classList.toggle('hidden', !showT);
  if (showT) { const s = fmtRun(game.runT); if (rt.textContent !== s) rt.textContent = s; rt.classList.toggle('slowed', !!game.slowed); }
  if (game && state !== 'title') { if (V3.on) V3.leaveTitle(); game.draw(); }
  else if (V3.on) { cx.clearRect(0, 0, VW, VH); V3.title(now / 1000); }
  else drawTitleBG(now / 1000);
  if (post.on) post.render(game && state !== 'title' ? game : null, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);


// test hooks used by tests/ and the benchmark
window.__sym = { get game() { return game; }, get state() { return state; }, startGame, QUESTIONS };
