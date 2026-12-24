// Classroom mode: the same 5 questions before and after a run, so a teacher (or a playtest)
// can see whether players actually learned something. Results stay on this device only.
'use strict';
const CLASS_KEY = 'symbiont_classroom';
const classroom = {
  active: false, qs: [], pre: 0,

  start() {
    this.active = true; this.pre = 0;
    this.qs = ['hgt', 'goe', 'mito', 'chloro', 'multi'].map(t => pickOne(QUESTIONS.filter(q => q.t === t)));
    ['titleUI', 'endUI'].forEach(id => $(id).classList.add('hidden'));
    runTest(this.qs, 'Before you play', n => { this.pre = n; startGame(true); });
  },

  offerPost() { $('postBtn').classList.remove('hidden'); $('postBtn').focus(); },

  post() {
    $('postBtn').classList.add('hidden'); $('endUI').classList.add('hidden');
    runTest(shuffle(this.qs.slice()), 'After playing', n => {
      const g = game, row = { when: new Date().toLocaleString(), pre: this.pre, post: n, merges: g.merged.size, won: !!g.won };
      const all = this.load(); all.push(row); try { localStorage.setItem(CLASS_KEY, JSON.stringify(all)); } catch (e) {}
      const gain = all.reduce((s, r) => s + r.post - r.pre, 0) / all.length;
      $('classResult').innerHTML = `<b>${T('Before: {0} of 5 · After: {1} of 5', row.pre, row.post)}</b> (${row.post - row.pre >= 0 ? '+' : ''}${row.post - row.pre})<br>` +
        `<span class="small">${T('{0} classroom runs saved on this device, average change {1} of 5.', all.length, (gain >= 0 ? '+' : '') + gain.toFixed(1))}</span>`;
      $('classBox').classList.remove('hidden'); $('endUI').classList.remove('hidden'); $('copyBtn').focus();
      this.active = false;
    });
  },

  load() { try { return JSON.parse(localStorage.getItem(CLASS_KEY) || '[]'); } catch (e) { return []; } },
  csv() { return 'when,pre,post,merges,won\n' + this.load().map(r => `"${r.when}",${r.pre},${r.post},${r.merges},${r.won}`).join('\n'); },
};

// A test question has no feedback: the answers are shown in the game, not here.
function runTest(qs, label, done) {
  let i = 0, score = 0;
  state = 'test'; hideTouch();
  $('quizWhy').classList.add('hidden'); $('quizNext').classList.add('hidden');
  const ask = () => {
    const q = qs[i], order = shuffle([0, 1, 2]), box = $('quizOpts');
    $('quizTag').textContent = `${T(label)} · ${T('{0} of {1}', i + 1, qs.length)}`;
    $('quizQ').textContent = q.q; box.innerHTML = '';
    order.forEach((oi, k) => {
      const b = document.createElement('button');
      b.textContent = `${k + 1}. ${q.a[oi]}`;
      b.onclick = () => {
        if (oi === q.c) score++;
        if (++i < qs.length) ask();
        else { $('quizUI').classList.add('hidden'); done(score); }
      };
      box.appendChild(b);
    });
    box.firstChild.focus();
  };
  $('quizUI').classList.remove('hidden');
  ask();
}

$('classBtn').onclick = () => classroom.start();
$('postBtn').onclick = () => classroom.post();
$('copyBtn').onclick = () => {
  const text = classroom.csv();
  const done = () => { $('copyBtn').textContent = T('Copied'); setTimeout(() => { $('copyBtn').textContent = T('Copy all results'); }, 1500); };
  try { navigator.clipboard.writeText(text).then(done, () => { $('classCsv').value = text; $('classCsv').classList.remove('hidden'); }); }
  catch (e) { $('classCsv').value = text; $('classCsv').classList.remove('hidden'); }
};
