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
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => { keys.clear(); if (state === 'play') setPause(true); });
cv.addEventListener('touchstart', e => {
  isTouch = true; showTouch();
  for (const t of e.changedTouches) if (!touch.active && t.clientX < VW * 0.6) { touch.active = true; touch.id = t.identifier; touch.sx = touch.x = t.clientX; touch.sy = touch.y = t.clientY; }
  e.preventDefault();
}, { passive: false });
cv.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === touch.id) { touch.x = t.clientX; touch.y = t.clientY; } e.preventDefault(); }, { passive: false });
const endTouch = e => { for (const t of e.changedTouches) if (t.identifier === touch.id) touch.active = false; };
cv.addEventListener('touchend', endTouch); cv.addEventListener('touchcancel', endTouch);
$('bDash').addEventListener('touchstart', e => { e.preventDefault(); if (state === 'play') game.dash(); }, { passive: false });
$('bPulse').addEventListener('touchstart', e => { e.preventDefault(); if (state === 'play') game.pulse(); }, { passive: false });
function showTouch() { if (state === 'play') { $('bDash').classList.remove('hidden'); $('bPulse').classList.remove('hidden'); } }
function hideTouch() { $('bDash').classList.add('hidden'); $('bPulse').classList.add('hidden'); }

let toastT = 0;
function toast(html, secs = 4) { const el = $('toast'); el.innerHTML = html; el.style.opacity = 1; toastT = secs; }

// ---------- UI ----------
function formsHTML(merged) { return FORM_ORDER.map(([k, n]) => `<span class="${k === 'start' || merged.has(k) ? 'on' : ''}">${n}</span>`).join(''); }
function resumePlay() { state = 'play'; if (isTouch) showTouch(); last = performance.now(); }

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
      $('quizWhy').innerHTML = `<b>${ok ? 'Right!' : 'Not quite.'}</b> ${q.why}${ok ? '' : ' <i>This one will come back later.</i>'}`;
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
  $('cardTitle').textContent = bonus ? 'Good memory! +2 health. Pick a trait' : 'Mutation! Pick a trait';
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
    $('pauseStats').textContent = `${ERAS[game.era].name}. Questions right: ${game.correct} of ${game.answered}.`;
    $('pauseUI').classList.remove('hidden'); $('resumeBtn').focus();
  } else if (!on && state === 'pause') { $('pauseUI').classList.add('hidden'); resumePlay(); }
}
function startGame(keepClassroom) {
  if (keepClassroom !== true && typeof classroom !== 'undefined') classroom.active = false;
  ['titleUI', 'endUI', 'pauseUI', 'cardUI', 'scienceUI', 'quizUI', 'postBtn', 'classBox', 'classCsv'].forEach(id => $(id).classList.add('hidden'));
  game = new Game(); resumePlay();
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {}
}
$('startBtn').onclick = () => startGame();
$('againBtn').onclick = () => startGame();
$('howBtn').onclick = () => { $('titleUI').classList.add('hidden'); $('scienceUI').classList.remove('hidden'); };
$('sciBack').onclick = () => { $('scienceUI').classList.add('hidden'); $('titleUI').classList.remove('hidden'); };
$('resumeBtn').onclick = () => setPause(false);
$('muteBtn').onclick = () => { muted = !muted; $('muteBtn').textContent = 'Sound: ' + (muted ? 'off' : 'on'); };
$('quitBtn').onclick = () => { state = 'title'; game = null; $('pauseUI').classList.add('hidden'); $('titleUI').classList.remove('hidden'); hideTouch(); };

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

// If the median frame over ~1.5 s is slower than 45 fps, draw at a lower pixel density.
const frameTimes = [];
let lastFrameAt = 0;
function adaptQuality(now) {
  if (lastFrameAt && state === 'play') frameTimes.push(now - lastFrameAt);
  lastFrameAt = now;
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
  if (state === 'play' && game) {
    const steps = Math.ceil(dt / 0.034);
    for (let i = 0; i < steps && state === 'play'; i++) game.update(dt / steps);
  }
  if (game && state !== 'title') game.draw(); else drawTitleBG(now / 1000);
  if (post.on) post.render(game && state !== 'title' ? game : null, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);


// test hooks used by tests/ and the benchmark
window.__sym = { get game() { return game; }, get state() { return state; }, startGame, QUESTIONS };
