// Simulation: the Game class (no drawing here).
'use strict';
// ---------- game ----------
let state = 'title', game = null, last = performance.now();
let best = null;
try { best = JSON.parse(localStorage.getItem('symbiont_best2') || 'null'); } catch (e) {}
function showBest() { $('best').textContent = best ? T('{0}, {1}% of questions right', best.form, best.acc) : T('none yet'); }
showBest();

// speedrun timer: play time only (story, questions and pause stop the clock); a run with game speed under 100% never sets a best
function fmtRun(t) { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
let bestRun = 0;
try { bestRun = +(localStorage.getItem('symbiont_bestRun') || 0); } catch (e) {}

class Game {
  constructor() {
    this.t = 0; this.era = 0; this.eraT = 0; this.runT = 0; this.slowed = false;
    this.p = {
      x: WORLD.w / 2, y: WORLD.h / 2, vx: 0, vy: 0, r: 16,
      hp: 8, maxHp: 8, armor: 1, atp: 0, maxAtp: 100, atpRegen: 10,
      speed: 210, boltDmg: 1, bolts: 1, boltSpeed: 500, range: 460, fireCd: 0, fireRate: 0.42,
      dashCd: 2.2, dashT: 0, dashing: 0, pulseDmg: 4, pulseR: 150,
      inv: 0, spores: 1, sporeT: 0, crispr: false, allyDmg: 1, face: 0,
      catalase: false, mito: false, chloro: false, multi: false, adapt: 0,
    };
    this.allies = []; this.enemies = []; this.shots = []; this.orbs = []; this.fx = []; this.zones = [];
    this.xp = 0; this.level = 1; this.xpNeed = 6; this.taken = {};
    this.merged = new Set(); this.partner = null; this.partnerT = 6;
    this.asked = new Set(); this.retry = []; this.seenTopics = new Set(); this.results = {};
    this.correct = 0; this.answered = 0;
    this.kills = 0; this.bounces = 0; this.spawnT = 2; this.regrow = 0;
    this.wave = null; this.waveT = 14; this.ice = 0;
    this.boss = null; this.bossDead = false; this.seen = new Set();
    this.cam = { x: this.p.x, y: this.p.y, shake: 0 };
    this.motes = [];
    for (let i = 0; i < 150; i++) { const z = rand(0.3, 1); this.motes.push({ x: rand(0, WORLD.w), y: rand(0, WORLD.h), r: rand(1, 3.2), z, layer: Math.min(2, Math.floor((z - 0.3) / 0.7 * 3)) }); }
    this.startEra(0);
  }

  note(key, html) { if (this.seen.has(key)) return; this.seen.add(key); toast(html, 5); }

  startEra(i) {
    codexAdd('era_' + i);
    this.era = i; this.eraT = 0; this.eraCard = STORY ? 0 : 3.2; this.storyPending = STORY; this.wave = null; this.waveT = 14; this.nagged = false; this.leaving = false; this.meteors = []; this.meteorT = 2.5; this.boss = null; this.enemies = (this.enemies || []).filter(e => !e.isBoss);
    const E = ERAS[i];
    this.zones = [];
    const n = E.zones === 'vent' ? 3 : 5;
    for (let k = 0; k < n; k++) {
      const z = { type: E.zones, x: rand(300, WORLD.w - 300), y: rand(300, WORLD.h - 300), r: E.zones === 'vent' ? rand(110, 140) : rand(120, 170), ph: rand(0, TAU) };
      if (E.zones === 'vent') { z.x = WORLD.w / 2 + rand(-500, 500); z.y = WORLD.h / 2 + rand(-320, 320); }
      this.zones.push(z);
    }
    this.partner = null; this.partnerT = E.gate ? 8 : 0;
    if (!STORY) toast(E.text, 6);
    if (E.boss) this.spawnBoss(E.boss);
    if (E.calm) this.cosmicT = 0;
    if (i > 0) sfx.era();
    setAmbience(i);
    this.cam.shake = 6;
  }

  addAlly() {
    this.allies.push({ x: this.p.x + rand(-30, 30), y: this.p.y + rand(-30, 30), vx: 0, vy: 0, hp: 4, maxHp: 4, r: 9, ang: rand(0, TAU), cd: rand(0, 1), wob: rand(0, TAU), hurt: 0 });
  }

  spawnPartner() {
    const E = ERAS[this.era]; if (!E.gate) return;
    const a = rand(0, TAU), d = rand(380, 600);
    const mx = E.hazard === 'ice' ? WORLD.h * 0.3 + 80 : 120, my = E.hazard === 'ice' ? WORLD.h * 0.2 + 80 : 120;
    this.partner = { gate: E.gate, x: clamp(this.p.x + Math.cos(a) * d, mx, WORLD.w - mx), y: clamp(this.p.y + Math.sin(a) * d, my, WORLD.h - my), vx: 0, vy: 0, r: 15, wob: 0, flee: 0, mx, my };
    toast(T('<b>{0}</b> nearby. Touch it to try a merge.', GATES[E.gate].partner), 3.5);
  }

  spawnEnemy(kind, x, y) {
    const k = ENEMY_KINDS[kind];
    if (x === undefined) {
      const a = rand(0, TAU), d = Math.max(VW, VH) * 0.6 + rand(40, 160);
      x = clamp(this.p.x + Math.cos(a) * d, 30, WORLD.w - 30); y = clamp(this.p.y + Math.sin(a) * d, 30, WORLD.h - 30);
    }
    const hp = k.xp === 0 ? k.hp : k.hp * (1 + this.tier() * 0.2);
    const e = { kind, x, y, vx: 0, vy: 0, r: k.r, hp, maxHp: hp, wob: rand(0, TAU), hit: 0, cd: rand(1, 3), burst: 0 };
    this.enemies.push(e);
    if (k.fact) this.note('enemy_' + kind, k.fact);
    codexAdd('e_' + kind);
    return e;
  }

  tier() { return Math.min(this.era, 5); } // difficulty stops climbing after the Cambrian
  eraLen() { return ERAS[this.era].len || ERA_LEN; }

  spawnBoss(kind) {
    const a = rand(0, TAU);
    this.boss = this.spawnEnemy(kind, clamp(this.p.x + Math.cos(a) * 650, 150, WORLD.w - 150), clamp(this.p.y + Math.sin(a) * 650, 150, WORLD.h - 150));
    this.boss.phase = 1; this.boss.cd = 3; this.boss.mode = 'swim'; this.boss.isBoss = true;
    sfx.warn();
  }

  // ---- quiz selection ----
  pickQuestion(topics) {
    const fresh = QUESTIONS.filter(q => topics.includes(q.t) && !this.asked.has(q));
    if (fresh.length) return pickOne(fresh);
    const missed = this.retry.filter(q => topics.includes(q.t));
    if (missed.length) { const q = missed[0]; this.retry.splice(this.retry.indexOf(q), 1); return q; }
    return pickOne(QUESTIONS.filter(q => topics.includes(q.t)));
  }
  recallQuestion() {
    // missed questions come back first, then topics the player has met
    if (this.retry.length) return this.retry.shift();
    const pool = QUESTIONS.filter(q => this.seenTopics.has(q.t) && !this.asked.has(q));
    return pool.length ? pickOne(pool) : null;
  }
  record(q, ok) {
    this.asked.add(q); this.answered++;
    if (ok) { this.correct++; this.p.adapt++; } else if (!this.retry.includes(q)) this.retry.push(q);
    const r = this.results[q.t] || (this.results[q.t] = { right: 0, wrong: 0 });
    ok ? r.right++ : r.wrong++;
  }

  tryMerge() {
    const g = this.partner.gate;
    const q = this.pickQuestion([g, ...(g === 'mito' ? ['goe'] : g === 'multi' ? ['ice'] : [])]);
    this.seenTopics.add(g);
    showQuiz(q, T('Merge: {0}', GATES[g].partner), ok => {
      if (ok) this.evolve(g);
      else if (this.partner) {
        // the partner swims off and comes back later with a new question
        this.partner.flee = 2.5;
        const a = Math.atan2(this.partner.y - this.p.y, this.partner.x - this.p.x);
        this.partner.vx = Math.cos(a) * 420; this.partner.vy = Math.sin(a) * 420;
        toast(T('The merge failed and the microbe swam off. It will come back with a new question.'), 4);
      }
    });
  }

  evolve(g) {
    const G = GATES[g];
    const pt = this.partner;
    this.cine = { t: 0, max: 2.2, g, px: pt ? pt.x : this.p.x + 60, py: pt ? pt.y : this.p.y };
    codexAdd('m_' + g); toastT = 0; $('toast').style.opacity = 0;
    this.merged.add(g); G.apply(this.p, this); this.partner = null;
    sfx.evolve(); this.cam.shake = 10; buzz(60);
    achieve('ACH_FIRST_MERGE'); if (g === 'mito') achieve('ACH_MITOCHONDRION');
    this.fx.push({ ring: true, x: this.p.x, y: this.p.y, r: 10, R: 220, life: 0.7, max: 0.7, c: G.color });
    for (let i = 0; i < 30; i++) this.fx.push({ x: this.p.x, y: this.p.y, vx: rand(-220, 220), vy: rand(-220, 220), life: 0.8, max: 0.8, c: G.color, r: rand(2, 5) });
    this.p.hp = Math.min(this.p.maxHp, this.p.hp + 3); this.p.inv = 1.5;
    setTimeout(() => toast(`<b>${T('You evolved: {0}.', G.form)}</b><br>${G.gain}`, 6), 2200);
  }

  dash() {
    const p = this.p;
    if (p.dashT > 0 || p.sporeT > 0) return;
    let { mx, my } = this.moveDir();
    if (!mx && !my) { mx = Math.cos(p.face); my = Math.sin(p.face); }
    const l = Math.hypot(mx, my) || 1;
    p.vx = mx / l * p.speed * 3.4; p.vy = my / l * p.speed * 3.4;
    p.dashing = 0.18; p.inv = Math.max(p.inv, 0.3); p.dashT = p.dashCd;
    sfx.dash();
    for (let i = 0; i < 10; i++) this.fx.push({ x: p.x, y: p.y, vx: rand(-60, 60) - p.vx * 0.2, vy: rand(-60, 60) - p.vy * 0.2, life: 0.4, max: 0.4, c: '#8fe3c4', r: rand(2, 4) });
  }

  pulse() {
    const p = this.p;
    if (p.sporeT > 0) return;
    if (!p.mito) { toast(T('A pulse needs lots of ATP. You need a mitochondrion first.'), 2); return; }
    if (p.atp < 40) { toast(T('Not enough ATP yet. It refills over time.'), 1.5); return; }
    p.atp -= 40; sfx.pulse(); this.cam.shake = 6;
    this.fx.push({ ring: true, x: p.x, y: p.y, r: p.r, R: p.pulseR, life: 0.35, max: 0.35, c: '#ffd98a' });
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < p.pulseR + e.r) {
        this.damageEnemy(e, p.pulseDmg * this.adaptMul());
        const kb = e.isBoss ? 60 : 380;
        e.vx += (e.x - p.x) / (d || 1) * kb; e.vy += (e.y - p.y) / (d || 1) * kb;
      }
    }
  }

  adaptMul() { return 1 + this.p.adapt * 0.05; }

  moveDir() {
    let mx = 0, my = 0;
    if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
    if (keys.has('d') || keys.has('arrowright')) mx += 1;
    if (keys.has('w') || keys.has('arrowup')) my -= 1;
    if (keys.has('s') || keys.has('arrowdown')) my += 1;
    if (touch.active) {
      if (PREFS.steer === 'stick') {
        const dx = touch.x - touch.sx, dy = touch.y - touch.sy, d = Math.hypot(dx, dy);
        if (d > 5) { const s = Math.min(1, d / 26); mx = dx / d * s; my = dy / d * s; }
      } else {
        // follow the finger: the cell swims toward where you touch, slowing as it arrives
        const ps = this.screenOf(this.p.x, this.p.y), dx = touch.x - ps.x, dy = touch.y - ps.y, d = Math.hypot(dx, dy);
        if (d > 10) { const s = Math.min(1, (d - 10) / 50); mx = dx / d * s; my = dy / d * s; }
      }
    }
    if (pad.on) { const s = padState(); if (s && (s.mx || s.my)) { mx = s.mx; my = s.my; } }
    if (window.__symBot) { const b = window.__symBot(this); mx = b.mx; my = b.my; }
    return { mx, my };
  }

  screenOf(x, y) { return V3.on ? V3.toScreen(x, y) : { x: x - this.cam.x + VW / 2, y: y - this.cam.y + VH / 2 }; }

  inZone(o, type) { return this.zones.some(z => z.type === type && Math.hypot(o.x - z.x, o.y - z.y) < z.r); }
  inIce(o) { const m = this.ice; return m > 0 && (o.x < m || o.x > WORLD.w - m || o.y < m * 0.67 || o.y > WORLD.h - m * 0.67); }

  hurtPlayer(dmg, from) {
    const p = this.p;
    if (p.inv > 0 || p.sporeT > 0 || state !== 'play') return;
    p.hp -= dmg * p.armor; p.inv = 0.8; this.cam.shake = 8; sfx.hurt(); buzz(30); this.freeze = Math.max(this.freeze || 0, 0.04); this.hurtFlash = 0.4;
    if (from) { const d = Math.hypot(p.x - from.x, p.y - from.y) || 1; p.vx += (p.x - from.x) / d * 320; p.vy += (p.y - from.y) / d * 320; }
    if (p.hp <= 0) {
      if (p.spores > 0) {
        p.spores--; p.sporeT = 3; p.hp = 0; this.bounces++; sfx.spore();
        toast(T('<b>You formed a spore.</b> You will bounce back in 3 seconds.'), 3);
        for (const e of this.enemies) { const d = Math.hypot(e.x - p.x, e.y - p.y) || 1; if (d < 400 && !e.isBoss) { e.vx += (e.x - p.x) / d * 500; e.vy += (e.y - p.y) / d * 500; } }
      } else this.end(false);
    }
  }

  damageEnemy(e, dmg) {
    if (e.dead) return;
    e.hp -= dmg; e.hit = 0.12;
    if (e.hp <= 0) {
      e.dead = true; this.kills++; sfx.kill(); if (e.isBoss) this.freeze = 0.3;
      for (let i = 0; i < 12; i++) this.fx.push({ x: e.x, y: e.y, vx: rand(-140, 140), vy: rand(-140, 140), life: 0.5, max: 0.5, c: ENEMY_KINDS[e.kind].color, r: rand(2, 5) });
      for (let i = 0; i < ENEMY_KINDS[e.kind].xp; i++) this.orbs.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), t: 0 });
      if (e.isBoss) { achieve(e.kind === 'rex' ? 'ACH_TYRANNOSAURUS' : 'ACH_ANOMALOCARIS'); this.bossDead = true; this.cam.shake = 20; this.nextT = 1.6; toast(T('<b>{0} is down.</b> Time moves on.', ENEMY_KINDS[e.kind].name), 2.5); }
    } else sfx.hit();
  }

  levelUp() {
    this.level++; this.xp -= this.xpNeed; this.xpNeed = Math.round(this.xpNeed * 1.33 + 3);
    sfx.level();
    const offer = (bonus) => {
      const pool = UPGRADES.filter(u => (this.taken[u.id] || 0) < u.max && (!u.needs || this.p[u.needs]));
      const pick = [];
      while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      showCards(pick, bonus);
    };
    // every other level, a memory check first: a right answer heals and adds adaptation
    const q = this.level % 2 === 1 ? this.recallQuestion() : null;
    if (q) showQuiz(q, T('Memory check'), ok => { if (ok) this.p.hp = Math.min(this.p.maxHp, this.p.hp + 2); offer(ok); });
    else offer(false);
  }

  choose(u) {
    this.taken[u.id] = (this.taken[u.id] || 0) + 1;
    u.apply(this.p, this);
    this.seenTopics.add(u.topic || u.id);
  }

  update(dt) {
    const p = this.p, E = ERAS[this.era];
    this.t += dt; this.eraT += dt;
    if (this.endT !== undefined) { this.endT -= dt; if (this.endT <= 0) { this.end(true); return; } }

    if (this.nextT !== undefined) { this.nextT -= dt; if (this.nextT <= 0) { this.nextT = undefined; this.enemies = this.enemies.filter(e => !e.isBoss); this.startEra(this.era + 1); return; } }
    // short eras with no merge or boss move on by themselves, after one question about them
    if (!E.gate && !E.boss && this.eraT >= this.eraLen() && !this.leaving) {
      this.leaving = true;
      const q = E.check ? this.pickQuestion([E.check]) : null;
      if (q) this.seenTopics.add(E.check);
      showQuiz(q, T('Before you move on'), ok => { if (ok) { this.p.hp = Math.min(this.p.maxHp, this.p.hp + 2); this.p.adapt++; } this.startEra(this.era + 1); });
      return;
    }
    if (E.calm) this.cosmicFacts();
    if (this.p.gut && this.p.sporeT <= 0) this.p.hp = Math.min(this.p.maxHp, this.p.hp + 0.25 * dt);
    // leave the era only after its merge
    if (E.gate && this.eraT >= this.eraLen()) {
      if (this.merged.has(E.gate)) { if (E.final) { this.end(true); return; } this.startEra(this.era + 1); return; }
      if (!this.nagged) { this.nagged = true; toast(T('To leave this era, merge with <b>{0}</b>.', GATES[E.gate].goal), 4); }
    }
    if (E.gate && !this.merged.has(E.gate) && !this.partner) { this.partnerT -= dt; if (this.partnerT <= 0) { this.spawnPartner(); this.partnerT = 7; } }

    // ---- player
    if (p.sporeT > 0) {
      p.sporeT -= dt; p.vx *= 0.9; p.vy *= 0.9;
      if (p.sporeT <= 0) { p.hp = Math.ceil(p.maxHp * 0.6); p.inv = 1.5; sfx.right(); toast(T('<b>You bounced back.</b>'), 2); }
    } else {
      const { mx, my } = this.moveDir();
      const ml = Math.hypot(mx, my);
      if (ml > 0) p.face = Math.atan2(my, mx);
      const slow = this.inIce(p) ? 0.5 : 1;
      const ax = (ml > 1 ? mx / ml : mx) * p.speed * slow, ay = (ml > 1 ? my / ml : my) * p.speed * slow;
      if (p.dashing > 0) p.dashing -= dt;
      else { p.vx += (ax - p.vx) * Math.min(1, dt * 9); p.vy += (ay - p.vy) * Math.min(1, dt * 9); }
    }
    p.x = clamp(p.x + p.vx * dt, p.r + 10, WORLD.w - p.r - 10);
    p.y = clamp(p.y + p.vy * dt, p.r + 10, WORLD.h - p.r - 10);
    p.inv = Math.max(0, p.inv - dt); p.dashT = Math.max(0, p.dashT - dt);
    if (p.mito) p.atp = Math.min(p.maxAtp, p.atp + p.atpRegen * dt);
    if (p.sporeT <= 0) {
      if (p.chloro && this.inZone(p, 'light')) p.hp = Math.min(p.maxHp, p.hp + 0.5 * dt);
      if (this.inZone(p, 'vent')) p.hp = Math.min(p.maxHp, p.hp + 0.4 * dt);
      if (this.inIce(p)) this.hurtPlayer(1, null);
    }

    // ---- auto fire
    p.fireCd -= dt;
    if (p.fireCd <= 0 && p.sporeT <= 0) {
      const tgt = (this.boss && !this.boss.dead && dist2(this.boss, p) < p.range * p.range) ? this.boss : this.nearestEnemy(p, p.range);
      if (tgt) {
        p.fireCd = p.fireRate;
        const base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
        for (let i = 0; i < p.bolts; i++) {
          const a = base + (i - (p.bolts - 1) / 2) * 0.16;
          this.shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * p.boltSpeed, vy: Math.sin(a) * p.boltSpeed, dmg: p.boltDmg * this.adaptMul(), life: p.range / p.boltSpeed + 0.2, c: '#8fe3c4', r: 5 });
        }
        sfx.shoot();
      }
    }

    // ---- daughter cells
    const n = this.allies.length;
    this.allies.forEach((a, i) => {
      a.ang += dt * 0.9; a.wob += dt * 3; a.hurt = Math.max(0, a.hurt - dt);
      if (a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + dt * 0.15);
      const ring = p.r + 26 + (i % 2) * 16;
      const tx = p.x + Math.cos(a.ang + i * TAU / Math.max(n, 1)) * ring, ty = p.y + Math.sin(a.ang + i * TAU / Math.max(n, 1)) * ring;
      a.vx += (tx - a.x) * dt * 10 - a.vx * dt * 5; a.vy += (ty - a.y) * dt * 10 - a.vy * dt * 5;
      a.x += a.vx * dt; a.y += a.vy * dt;
      a.cd -= dt;
      if (a.cd <= 0) {
        const e = this.nearestEnemy(a, 360);
        if (e) {
          a.cd = 0.8; const ang = Math.atan2(e.y - a.y, e.x - a.x);
          this.shots.push({ x: a.x, y: a.y, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420, dmg: 0.7 * p.allyDmg * this.adaptMul(), life: 0.95, c: '#c4f5e3', r: 4 });
        }
      }
    });

    // ---- merge partner
    const pt = this.partner;
    if (pt) {
      pt.wob += dt * 3; pt.flee = Math.max(0, pt.flee - dt);
      if (pt.flee <= 0) { pt.vx += rand(-60, 60) * dt; pt.vy += rand(-60, 60) * dt; pt.vx *= 0.98; pt.vy *= 0.98; }
      pt.x = clamp(pt.x + pt.vx * dt, pt.mx, WORLD.w - pt.mx); pt.y = clamp(pt.y + pt.vy * dt, pt.my, WORLD.h - pt.my);
      if (pt.flee <= 0 && p.sporeT <= 0 && dist2(pt, p) < (p.r + pt.r + 6) ** 2) { this.tryMerge(); return; }
    }

    // ---- spawning
    this.spawnT -= dt;
    const cap = E.calm ? 0 : 12 + this.tier() * 5;
    if (this.spawnT <= 0 && this.enemies.length < cap) {
      const pressure = Math.min(this.eraT / this.eraLen(), 1.4);
      this.spawnT = Math.max(0.55, 2 - this.tier() * 0.25 - pressure * 0.35) * (this.boss && !this.boss.dead ? 1.8 : 1);
      if (this.t > 4) {
        const r = Math.random();
        let kind = 'rival';
        if (r < 0.3) kind = 'virus';
        if (this.era >= 2 && r > 0.75) kind = 'bdello';
        if (this.era >= 3 && r > 0.9) kind = 'protist';
        if (E.dinos && r > 0.6) kind = 'raptor';
        const c = kind === 'virus' ? 2 : 1;
        for (let i = 0; i < c; i++) this.spawnEnemy(kind);
      }
    }

    for (const z of this.zones) z.ph += dt * 0.6;
    if (this.eraCard > 0) this.eraCard -= dt;

    // ---- hazards
    if (E.hazard === 'oxygen') {
      if (!this.wave) { this.waveT -= dt; if (this.waveT <= 0) this.startWave(); }
      else this.updateWave(dt);
    }
    if (E.hazard === 'impact') this.updateMeteors(dt);
    if (E.hazard === 'ice') this.ice = Math.min(WORLD.h * 0.3, this.ice + dt * 14);
    else this.ice = Math.max(0, this.ice - dt * 120);

    // ---- enemies
    for (const e of this.enemies) {
      const k = ENEMY_KINDS[e.kind];
      e.wob += dt * 4; e.hit = Math.max(0, e.hit - dt); e.cd -= dt;
      let tgt = p;
      if (e.kind === 'virus' && this.allies.length && !p.crispr) {
        let bd = 1e12; for (const a of this.allies) { const d = dist2(a, e); if (d < bd) { bd = d; tgt = a; } }
      }
      if (e.isBoss) this.updateBoss(e, dt);
      else {
        const dx = tgt.x - e.x, dy = tgt.y - e.y, d = Math.hypot(dx, dy) || 1;
        let sp = k.speed * (this.inIce(e) ? 0.5 : 1);
        if (p.sporeT > 0 && tgt === p) sp *= -0.3;
        if (e.kind === 'bdello') { if (e.cd <= 0) { e.cd = rand(1.4, 2.2); e.burst = 0.35; } if (e.burst > 0) { e.burst -= dt; sp = 430; } }
        e.vx += (dx / d * sp - e.vx) * Math.min(1, dt * 3); e.vy += (dy / d * sp - e.vy) * Math.min(1, dt * 3);
      }
      e.x = clamp(e.x + e.vx * dt, e.r, WORLD.w - e.r); e.y = clamp(e.y + e.vy * dt, e.r, WORLD.h - e.r);
      if (!e.dead && dist2(e, p) < (e.r + p.r) ** 2) {
        let dmg = k.dmg; if (e.kind === 'virus' && p.crispr) dmg *= 0.5;
        this.hurtPlayer(dmg, e);
      }
      if (!e.dead) for (const a of this.allies) {
        if (a.hurt <= 0 && dist2(e, a) < (e.r + a.r) ** 2) {
          if (e.kind === 'virus') { e.dead = true; if (!p.crispr) a.hp -= 2; break; }
          a.hp -= e.isBoss ? 3 : 1; a.hurt = 0.6;
          const dd = Math.hypot(a.x - e.x, a.y - e.y) || 1; a.vx += (a.x - e.x) / dd * 220; a.vy += (a.y - e.y) / dd * 220;
        }
      }
    }
    for (let i = 0; i < this.enemies.length; i++) for (let j = i + 1; j < this.enemies.length; j++) {
      const a = this.enemies[i], b = this.enemies[j];
      const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
      if (d2 < rr * rr && d2 > 0.01) {
        const d = Math.sqrt(d2), push = (rr - d) / 2, wa = a.isBoss ? 0 : 1, wb = b.isBoss ? 0 : 1;
        a.x -= dx / d * push * wa; a.y -= dy / d * push * wa; b.x += dx / d * push * wb; b.y += dy / d * push * wb;
      }
    }

    // lost daughter cells regrow slowly once you are multicellular
    for (let i = this.allies.length - 1; i >= 0; i--) {
      const a = this.allies[i];
      if (a.hp <= 0) {
        this.allies.splice(i, 1);
        for (let j = 0; j < 8; j++) this.fx.push({ x: a.x, y: a.y, vx: rand(-90, 90), vy: rand(-90, 90), life: 0.5, max: 0.5, c: '#8fe3c4', r: rand(2, 4) });
      }
    }
    if (p.multi && this.allies.length < 4 + (this.taken.colony || 0) * 2) {
      this.regrow += dt; if (this.regrow > 6) { this.regrow = 0; this.addAlly(); }
    }

    // ---- shots
    for (const s of this.shots) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      for (const e of this.enemies) if (!e.dead && s.life > 0 && dist2(s, e) < (s.r + e.r) ** 2) { this.damageEnemy(e, s.dmg); s.life = 0; }
    }

    // ---- orbs
    for (const o of this.orbs) {
      o.t += dt;
      const d = Math.hypot(p.x - o.x, p.y - o.y);
      if (d < 130) { o.x += (p.x - o.x) / d * 420 * dt; o.y += (p.y - o.y) / d * 420 * dt; }
      if (d < p.r + 6) { o.dead = true; this.xp += 1; sfx.pick(); }
    }
    for (const f of this.fx) { f.life -= dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94; } }

    this.enemies = this.enemies.filter(e => !e.dead);
    this.shots = this.shots.filter(s => s.life > 0);
    this.orbs = this.orbs.filter(o => !o.dead && o.t < 30);
    this.fx = this.fx.filter(f => f.life > 0);

    if (this.xp >= this.xpNeed && state === 'play') this.levelUp();

    this.cam.x += (p.x - this.cam.x) * Math.min(1, dt * 6);
    this.cam.y += (p.y - this.cam.y) * Math.min(1, dt * 6);
    this.cam.shake = Math.max(0, this.cam.shake - dt * 30);
  }

  startWave() {
    const dir = Math.random() < 0.5 ? 1 : -1;
    this.wave = { x: dir > 0 ? -200 : WORLD.w + 200, dir, speed: 270, warn: 3.5 };
    sfx.warn();
    toast(T(this.p.mito ? '<b>Oxygen wave!</b> Your mitochondrion can use it. Ride it for ATP.' : '<b>Oxygen wave coming!</b> Hide in the dark mud.'), 3.5);
    this.seenTopics.add('goe');
  }
  updateWave(dt) {
    const w = this.wave, p = this.p;
    if (w.warn > 0) { const before = Math.floor(w.warn * 2); w.warn -= dt; if (Math.floor(w.warn * 2) !== before) sfx.warn(); return; }
    w.x += w.dir * w.speed * dt;
    const hits = o => Math.abs(o.x - w.x) < 70 && !this.inZone(o, 'anoxic');
    if (hits(p)) {
      if (p.mito) { if (!w.gave) { w.gave = true; p.atp = p.maxAtp; this.fx.push({ x: p.x, y: p.y - 26, vx: 0, vy: -30, life: 1, max: 1, c: '#ffd98a', r: 0, text: '+ATP' }); } }
      else this.hurtPlayer(p.catalase ? 1 : 2, null);
    }
    for (const e of this.enemies) if ((e.kind === 'rival' || e.kind === 'virus') && hits(e)) this.damageEnemy(e, 99);
    if ((w.dir > 0 && w.x > WORLD.w + 200) || (w.dir < 0 && w.x < -200)) { this.wave = null; this.waveT = 18; }
  }

  updateBoss(e, dt) {
    const p = this.p;
    if (e.phase === 1 && e.hp < e.maxHp * 0.5) { e.phase = 2; this.cam.shake = 14; toast(T('<b>{0} is furious.</b> Its charges come faster.', ENEMY_KINDS[e.kind].name), 3); }
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (e.mode === 'swim') {
      e.face = Math.atan2(dy, dx);
      const sp = ENEMY_KINDS[e.kind].speed;
      e.vx += (dx / d * sp - e.vx) * Math.min(1, dt * 2); e.vy += (dy / d * sp - e.vy) * Math.min(1, dt * 2);
      if (e.cd <= 0 && d < 700) { e.mode = 'aim'; e.aimT = e.phase === 1 ? 0.9 : 0.6; e.aim = Math.atan2(dy, dx); sfx.warn(); }
    } else if (e.mode === 'aim') {
      e.vx *= 0.85; e.vy *= 0.85; e.aimT -= dt; e.face = e.aim;
      if (e.aimT <= 0) { e.mode = 'charge'; e.chargeT = 0.75; e.vx = Math.cos(e.aim) * 620; e.vy = Math.sin(e.aim) * 620; }
    } else if (e.mode === 'charge') {
      e.chargeT -= dt; e.face = e.aim;
      if (e.chargeT <= 0) {
        e.mode = 'swim'; e.combo = (e.combo || 0) + 1;
        if (e.phase === 2 && e.combo < 3) e.cd = 0.3;
        else { e.combo = 0; e.cd = e.phase === 1 ? 3 : 2.2; if (e.phase === 2) for (let i = 0; i < 2; i++) this.spawnEnemy('bdello', e.x + rand(-60, 60), e.y + rand(-60, 60)); }
      }
    }
  }

  // the prologue tells the story of the universe in three beats while you swim
  cosmicFacts() {
    const beats = [
      [5, 'Stars fuse hydrogen into carbon, oxygen and iron. When they die, they scatter it.'],
      [10, 'Earth forms from that dust 4.54 billion years ago. Oceans settle within a few hundred million years.'],
      [13.5, 'By 3.7 billion years ago, the oceans hold the first cells. One of them is you.'],
    ];
    for (const [t, msg] of beats) if (this.eraT >= t && this.cosmicT < t) toast(T(msg), 4.5);
    this.cosmicT = this.eraT;
  }

  updateMeteors(dt) {
    const p = this.p;
    this.meteorT -= dt;
    if (this.meteorT <= 0) {
      this.meteorT = Math.max(0.55, 1.3 - this.eraT * 0.03);
      const a = rand(0, TAU), d = rand(0, 260);
      this.meteors.push({ x: clamp(p.x + Math.cos(a) * d, 60, WORLD.w - 60), y: clamp(p.y + Math.sin(a) * d, 60, WORLD.h - 60), r: rand(70, 105), t: 1.3, max: 1.3 });
    }
    for (const m of this.meteors) {
      m.t -= dt;
      if (m.t <= 0 && !m.hit) {
        m.hit = true; this.cam.shake = Math.max(this.cam.shake, 7); sfx.boom();
        if (Math.hypot(p.x - m.x, p.y - m.y) < m.r + p.r) this.hurtPlayer(2, m);
        for (const e of this.enemies) if (!e.isBoss && Math.hypot(e.x - m.x, e.y - m.y) < m.r) this.damageEnemy(e, 99);
        for (let i = 0; i < 16; i++) this.fx.push({ x: m.x, y: m.y, vx: rand(-200, 200), vy: rand(-200, 200), life: 0.6, max: 0.6, c: i % 2 ? '#ffb05c' : '#6b3a2a', r: rand(2, 6) });
      }
    }
    this.meteors = this.meteors.filter(m => m.t > -0.4);
  }

  nearestEnemy(o, range) {
    let bestE = null, bd = range * range;
    for (const e of this.enemies) { if (e.dead) continue; const d = dist2(e, o); if (d < bd) { bd = d; bestE = e; } }
    return bestE;
  }

  formName() { let f = 'Archaeon'; for (const g of ['hgt', 'mito', 'chloro', 'multi', 'land', 'gut']) if (this.merged.has(g)) f = GATES[g].form; return f; }

  end(won) {
    if (state !== 'play') return;
    state = 'end'; hideTouch(); this.won = won; playMusic('title');
    if (won) { achieve('ACH_TODAY'); if (this.answered && this.correct === this.answered) achieve('ACH_PERFECT_RUN'); if (!this.bounces) achieve('ACH_NO_SPORES'); }
    const acc = this.answered ? Math.round(this.correct / this.answered * 100) : 0;
    const form = won ? T('Human, today') : this.formName();
    if (!best || (won && !best.won) || (won === !!best.won && (this.merged.size > (best.merges || 0) || (this.merged.size === best.merges && acc > best.acc)))) {
      best = { form, acc, won, merges: this.merged.size };
      try { localStorage.setItem('symbiont_best2', JSON.stringify(best)); } catch (e) {}
      showBest();
    }
    let runLine = '';
    if (PREFS.timer) {
      const nb = won && !this.slowed && (!bestRun || this.runT < bestRun);
      if (nb) { bestRun = this.runT; try { localStorage.setItem('symbiont_bestRun', String(bestRun)); } catch (e) {} }
      runLine = `<br>${T('Run time {0}', fmtRun(this.runT))}${this.slowed ? ' · ' + T('slowed, so not a record') : nb ? ' · <b>' + T('new best') + '</b>' : bestRun ? ' · ' + T('best {0}', fmtRun(bestRun)) : ''}`;
    }
    $('endTitle').textContent = won ? T('You made it to today') : T('Your line ended in {0}', LANG === 'es' ? ERAS[this.era].name.toLowerCase() : ERAS[this.era].name.replace(/^The /, 'the '));
    $('endForms').innerHTML = formsHTML(this.merged);
    $('endText').innerHTML = (won
      ? T('From star dust to an archaeon to you, across 13.8 billion years. Every merge was something you understood.')
      : T('Life has bounced back from worse. Try again, and the questions you missed will come back.')) +
      `<br><b>${T('{0} of {1} questions right ({2}%)', this.correct, this.answered, acc)}</b> · ${T('{0} of {1} merges', this.merged.size, Object.keys(GATES).length)} · ${T('{0} threats cleared', this.kills)} · ${this.bounces === 1 ? T('1 bounce back') : T('{0} bounce backs', this.bounces)}` + runLine;
    const rows = Object.entries(this.results).map(([t, r]) => {
      const ok = r.right > r.wrong;
      return `<li>${ok ? '✓' : '✗'} <b>${TOPIC_NAMES[t] || t}</b>: ${r.right} ${T('right')}${r.wrong ? `, ${r.wrong} ${T('missed')}` : ''}</li>`;
    });
    const review = this.retry.slice(0, 4).map(q => `<li>${T('To review:')} ${q.q} <i>${q.a[q.c]}.</i> ${q.why}</li>`);
    $('endNotes').innerHTML = rows.concat(review).join('') || `<li>${T('No questions answered this run.')}</li>`;
    $('endUI').classList.remove('hidden');
    $('againBtn').focus();
    if (classroom.active) classroom.offerPost();
  }

}
