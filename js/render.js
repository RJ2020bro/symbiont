// Drawing: world, player, HUD, and the shape helpers.
'use strict';
Object.assign(Game.prototype, {
  // ---------- drawing ----------
  draw() {
    if (V3.on) { cx.clearRect(0, 0, VW, VH); V3.render(this); this.drawOverlay3(); this.drawHUD(); return; }
    const p = this.p, c = this.cam, E = ERAS[this.era];
    const sh = REDUCED_MOTION ? 0 : c.shake; // honour the OS "reduce motion" setting
    const sx = sh ? rand(-sh, sh) : 0, sy = sh ? rand(-sh, sh) : 0;
    const ox = Math.round(VW / 2 - c.x + sx), oy = Math.round(VH / 2 - c.y + sy);
    // visible world rectangle, padded, for culling
    const vx0 = c.x - VW / 2 - 80, vx1 = c.x + VW / 2 + 80, vy0 = c.y - VH / 2 - 80, vy1 = c.y + VH / 2 + 80;
    const vis = (o, r = 0) => o.x + r > vx0 && o.x - r < vx1 && o.y + r > vy0 && o.y - r < vy1;

    if (!this.bgGrad || this.bgKey !== E.name + VW + 'x' + VH) {
      this.bgKey = E.name + VW + 'x' + VH;
      this.bgGrad = cx.createRadialGradient(VW / 2, VH / 2, 40, VW / 2, VH / 2, Math.max(VW, VH));
      this.bgGrad.addColorStop(0, E.bg[0]); this.bgGrad.addColorStop(1, E.bg[1]);
    }
    cx.fillStyle = this.bgGrad; cx.fillRect(0, 0, VW, VH);
    cx.save(); cx.translate(ox, oy);

    // drifting particles in three depth layers (parallax), culled to the screen
    const px = c.x - WORLD.w / 2, py = c.y - WORLD.h / 2;
    for (const m of this.motes) {
      const k = (1 - m.z) * 0.3, mx = m.x + px * k, my = m.y + py * k;
      if (mx < vx0 || mx > vx1 || my < vy0 || my > vy1) continue;
      cx.fillStyle = MOTE_FILL[m.layer]; cx.beginPath(); cx.arc(mx, my, m.r, 0, TAU); cx.fill();
    }
    cx.strokeStyle = 'rgba(255,236,210,.2)'; cx.lineWidth = 3; cx.strokeRect(0, 0, WORLD.w, WORLD.h);

    for (const z of this.zones) {
      if (!vis(z, z.r)) continue;
      const st = ZONE_STYLE[z.type];
      if (!z.grad) { // zones never move, so each keeps its gradient for the whole era
        z.grad = cx.createRadialGradient(z.x, z.y, 10, z.x, z.y, z.r);
        z.grad.addColorStop(0, st.inner); z.grad.addColorStop(1, st.outer);
      }
      blob(z.x, z.y, z.r, z.ph, 0.05);
      cx.fillStyle = z.grad; cx.fill();
      cx.strokeStyle = st.edge; cx.lineWidth = 2; cx.setLineDash(DASH); cx.stroke(); cx.setLineDash(NO_DASH);
      if (z.type === 'vent') {
        cx.fillStyle = 'rgba(255,200,160,.35)'; cx.beginPath();
        for (let i = 0; i < 4; i++) { const yy = z.y - ((this.t * 40 + i * 30) % 120), bx = z.x + Math.sin(yy * 0.1 + i) * 12; cx.moveTo(bx + 4, yy); cx.arc(bx, yy, 4, 0, TAU); }
        cx.fill();
      }
    }
    if (this.ice > 1) {
      const m = this.ice, my = m * 0.67;
      cx.fillStyle = 'rgba(210,235,255,.55)';
      cx.fillRect(0, 0, m, WORLD.h); cx.fillRect(WORLD.w - m, 0, m, WORLD.h);
      cx.fillRect(m, 0, WORLD.w - 2 * m, my); cx.fillRect(m, WORLD.h - my, WORLD.w - 2 * m, my);
      cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 3; cx.strokeRect(m, my, WORLD.w - 2 * m, WORLD.h - 2 * my);
    }
    if (this.meteors) for (const m of this.meteors) {
      if (!vis(m, m.r)) continue;
      if (!m.hit) {
        const k = 1 - m.t / m.max;
        cx.strokeStyle = 'rgba(255,90,60,.8)'; cx.lineWidth = 2; cx.setLineDash(DASH); cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, TAU); cx.stroke(); cx.setLineDash(NO_DASH);
        cx.fillStyle = `rgba(255,90,60,${0.1 + 0.25 * k})`; cx.beginPath(); cx.arc(m.x, m.y, m.r * k, 0, TAU); cx.fill();
        const fy = m.y - (1 - k) * 520, fx = m.x + (1 - k) * 260;
        cx.strokeStyle = 'rgba(255,200,120,.75)'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(fx, fy); cx.lineTo(fx + 40, fy - 80); cx.stroke();
        cx.fillStyle = '#ffe2a8'; cx.beginPath(); cx.arc(fx, fy, 7, 0, TAU); cx.fill();
      } else {
        cx.fillStyle = `rgba(40,16,10,${0.5 * Math.max(0, 1 + m.t / 0.4)})`; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, TAU); cx.fill();
      }
    }
    cx.fillStyle = '#ffd98a';
    for (const o of this.orbs) if (vis(o)) { cx.beginPath(); cx.arc(o.x, o.y, 4 + Math.sin(o.t * 6), 0, TAU); cx.fill(); }

    if (this.wave) {
      const w = this.wave;
      if (w.warn > 0) {
        cx.fillStyle = `rgba(160,230,255,${0.15 + 0.15 * Math.sin(this.t * 12)})`;
        cx.fillRect(w.dir > 0 ? c.x - VW / 2 : c.x + VW / 2 - 40, c.y - VH / 2, 40, VH);
      } else if (w.x > vx0 - 100 && w.x < vx1 + 100) {
        cx.drawImage(waveSprite(), w.x - 90, vy0, 180, vy1 - vy0);
        cx.fillStyle = 'rgba(230,250,255,.85)'; cx.font = 'bold 14px sans-serif';
        for (let y = 30; y < WORLD.h; y += 70) if (y > vy0 && y < vy1) cx.fillText('O₂', w.x - 8 + Math.sin(y + this.t * 5) * 18, y);
      }
    }

    if (this.partner) {
      const pt = this.partner, G = GATES[pt.gate];
      cx.globalAlpha = 0.5 + Math.sin(this.t * 5) * 0.3; cx.strokeStyle = G.color; cx.lineWidth = 3;
      cx.beginPath(); cx.arc(pt.x, pt.y, pt.r + 14 + Math.sin(this.t * 4) * 3, 0, TAU); cx.stroke(); cx.globalAlpha = 1;
      drawPartner(pt.gate, pt.x, pt.y, pt.r, pt.wob, G.color);
    }

    if (this.allies.length) {
      cx.strokeStyle = 'rgba(143,227,196,.35)'; cx.lineWidth = 3; cx.beginPath();
      for (const a of this.allies) { cx.moveTo(p.x, p.y); cx.lineTo(a.x, a.y); }
      cx.stroke();
      for (const a of this.allies) {
        cx.fillStyle = a.hurt > 0 && Math.floor(a.hurt * 20) % 2 ? '#fff' : FRIEND_COLORS.daughter;
        blob(a.x, a.y, a.r, a.wob, 0.1); cx.fill(); cx.strokeStyle = '#c4f5e3'; cx.lineWidth = 1.5; cx.stroke();
      }
      cx.fillStyle = 'rgba(30,70,60,.7)'; cx.beginPath();
      for (const a of this.allies) { cx.moveTo(a.x + 3, a.y); cx.arc(a.x, a.y, 3, 0, TAU); }
      cx.fill();
    }
    for (const e of this.enemies) if (vis(e, e.r * 2)) drawEnemy(e, this.t);
    for (const s of this.shots) if (vis(s)) { cx.fillStyle = s.c; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, TAU); cx.fill(); }
    this.drawPlayer();
    for (const f of this.fx) {
      if (!f.ring && !vis(f)) continue;
      const a = f.life / f.max; cx.globalAlpha = a;
      if (f.ring) { cx.strokeStyle = f.c; cx.lineWidth = 4; cx.beginPath(); cx.arc(f.x, f.y, f.r + (f.R - f.r) * (1 - a), 0, TAU); cx.stroke(); }
      else if (f.text) { cx.fillStyle = f.c; cx.font = 'bold 18px sans-serif'; cx.fillText(f.text, f.x - 18, f.y); }
      else { cx.fillStyle = f.c; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, TAU); cx.fill(); }
    }
    cx.globalAlpha = 1;
    cx.restore();
    this.drawHUD();
  },

  // Over the 3D view: things that read best flat (aim lines, small health bars, floating text, wave warning).
  drawOverlay3() {
    const S = V3.toScreen;
    // a soft dark band behind the HUD so its text always reads over bright water
    const hg = cx.createLinearGradient(0, 0, 0, 120 + SAFE.t); hg.addColorStop(0, 'rgba(8,5,7,.72)'); hg.addColorStop(1, 'rgba(8,5,7,0)'); cx.fillStyle = hg; cx.fillRect(0, 0, VW, 120 + SAFE.t);
    for (const e of this.enemies) {
      if (e.mode === 'aim') { const a = e.isBoss ? (e.face || 0) : Math.atan2(e.vy, e.vx), s0 = S(e.x + Math.cos(a) * e.r * 1.2, e.y + Math.sin(a) * e.r * 1.2), s1 = S(e.x + Math.cos(a) * (e.r + 460), e.y + Math.sin(a) * (e.r + 460));
        cx.strokeStyle = 'rgba(255,90,60,.6)'; cx.lineWidth = 3; cx.setLineDash([12, 10]); cx.beginPath(); cx.moveTo(s0.x, s0.y); cx.lineTo(s1.x, s1.y); cx.stroke(); cx.setLineDash([]); }
      if (!e.isBoss && e.hp < e.maxHp) { const s = S(e.x, e.y, e.r + 14); cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(s.x - 12, s.y, 24, 3); cx.fillStyle = '#ff6f91'; cx.fillRect(s.x - 12, s.y, 24 * e.hp / e.maxHp, 3); }
    }
    for (const f of this.fx) if (f.text) { const s = S(f.x, f.y, 20); cx.globalAlpha = f.life / f.max; cx.fillStyle = f.c; cx.font = '700 17px "Andika",system-ui,sans-serif'; cx.textAlign = 'center'; cx.fillText(f.text, s.x, s.y); cx.textAlign = 'left'; cx.globalAlpha = 1; }
    if (this.wave && this.wave.warn > 0) { cx.fillStyle = `rgba(160,230,255,${0.15 + 0.15 * Math.sin(this.t * 12)})`; cx.fillRect(this.wave.dir > 0 ? 0 : VW - 40, 0, 40, VH); }
    if (this.hurtFlash > 0) { const a = this.hurtFlash / 0.4, vg = cx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.75); vg.addColorStop(0, 'rgba(255,40,60,0)'); vg.addColorStop(1, `rgba(255,40,60,${0.45 * a})`); cx.fillStyle = vg; cx.fillRect(0, 0, VW, VH); }
    this.drawCine();
    // first seconds of the run: point out which cell is you
    if (this.era <= 1 && this.eraT < 7 && this.p.sporeT <= 0) { const s = S(this.p.x, this.p.y, this.p.r + 26); cx.globalAlpha = Math.min(1, (7 - this.eraT) / 1.5); cx.font = '700 13px "Andika",system-ui,sans-serif'; cx.textAlign = 'center'; cx.fillStyle = '#f2e8d6'; cx.fillText(T('YOU'), s.x, s.y - 16); cx.beginPath(); cx.moveTo(s.x - 6, s.y - 10); cx.lineTo(s.x + 6, s.y - 10); cx.lineTo(s.x, s.y - 3); cx.fill(); cx.textAlign = 'left'; cx.globalAlpha = 1; }
  },

  // the big "MERGED" title during the merge moment, and a small chip when the Codex gains an entry
  drawCine() {
    const F = '"Andika",system-ui,sans-serif';
    if (this.cine) {
      const c = this.cine, G = GATES[c.g], k = c.t / c.max, a = Math.max(0, Math.min(1, (c.t - 0.7) / 0.3, (c.max - c.t) / 0.35));
      if (a > 0) {
        cx.save(); cx.globalAlpha = a; cx.textAlign = 'center';
        const y = VH * 0.7, big = Math.min(64, VW * 0.13);
        cx.fillStyle = 'rgba(8,5,7,.55)'; cx.fillRect(0, y - big * 1.35, VW, big * 2.3);
        cx.font = `700 13px ${F}`; cx.fillStyle = G.color; cx.fillText(T('MERGED').split('').join(String.fromCharCode(8202)), VW / 2, y - big * 0.85);
        cx.font = `400 ${big}px "Bagel",${F}`; cx.fillStyle = '#f2e8d6'; cx.fillText(G.short, VW / 2, y + big * 0.25 - (1 - a) * 10);
        cx.font = `500 16px ${F}`; cx.fillStyle = '#cdbfb0'; cx.fillText(G.form, VW / 2, y + big * 0.25 + 28);
        cx.restore();
      }
      if (k < 0.25) { cx.fillStyle = `rgba(255,255,255,${0.5 * (1 - k / 0.25)})`; cx.fillRect(0, 0, VW, VH); }
    }
    if (this.newCodex > 0 && !this.cine) {
      this.newCodex -= 1 / 60;
      const a = Math.min(1, this.newCodex / 0.4, (2.2 - this.newCodex) / 0.25), w = 190, x = 14, y = VH - 170 - (SAFE.b || 0);
      cx.save(); cx.globalAlpha = a; cx.fillStyle = 'rgba(13,7,9,.8)'; rrect(x, y, w, 30, 15); cx.fill();
      cx.fillStyle = '#f2c46d'; cx.font = `700 13px ${F}`; cx.textAlign = 'center'; cx.fillText('✦ ' + T('New in your Codex'), x + w / 2, y + 20); cx.restore();
    }
  },

  drawPlayer() {
    const p = this.p, t = this.t;
    if (p.sporeT > 0) {
      cx.fillStyle = '#c9b38a'; cx.strokeStyle = '#fff3c4'; cx.lineWidth = 3;
      cx.beginPath(); cx.ellipse(p.x, p.y, 13, 9, t, 0, TAU); cx.fill(); cx.stroke();
      cx.strokeStyle = 'rgba(255,243,196,.5)'; cx.beginPath(); cx.arc(p.x, p.y, 22 + Math.sin(t * 8) * 3, 0, TAU); cx.stroke();
      return;
    }
    const blink = p.inv > 0 && Math.floor(p.inv * 15) % 2;
    const fl = this.taken.flag || 0;
    cx.globalAlpha = blink ? 0.4 : 1;
    // short flagella from the upgrade, spread round the back
    cx.strokeStyle = p.mito ? '#8fe3c4' : '#d8a8ff'; cx.lineWidth = 1.6;
    for (let i = 0; i < fl; i++) {
      const a = p.face + Math.PI + (i - (fl - 1) / 2) * 0.75;
      cx.beginPath(); cx.moveTo(p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r);
      for (let s = 1; s <= 6; s++) { const L = p.r + s * 3.6, w = Math.sin(t * 16 - s * 1.1 + i * 2) * 0.6 * s; cx.lineTo(p.x + Math.cos(a) * L - Math.sin(a) * w, p.y + Math.sin(a) * L + Math.cos(a) * w); }
      cx.stroke();
    }
    // a fringe of beating cilia all round the membrane
    cx.strokeStyle = p.chloro ? '#c9f0b4' : p.mito ? '#bff3e0' : '#e6d2ff'; cx.lineWidth = 1.2; cx.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = p.face + i * TAU / 26, b = a + Math.sin(t * 9 - i * 0.9) * 0.3;
      cx.moveTo(p.x + Math.cos(a) * (p.r - 1), p.y + Math.sin(a) * (p.r - 1)); cx.lineTo(p.x + Math.cos(b) * (p.r + 5.5), p.y + Math.sin(b) * (p.r + 5.5));
    }
    cx.stroke();
    if (this.taken.biofilm) { cx.fillStyle = 'rgba(143,227,196,.1)'; blob(p.x, p.y, p.r + 8 + this.taken.biofilm * 3, t, 0.1); cx.fill(); }
    cx.globalAlpha = blink ? 0.4 : 1;
    // body colour shifts as you evolve: archaeon purple, eukaryote teal, alga green
    const cols = p.chloro ? ['#e6ffd9', '#7fcf6a', '#3d8a3a'] : p.mito ? ['#dcfff4', '#5fd0b0', '#2a8c76'] : ['#f1e0ff', '#a982d8', '#5e3f8c'];
    // gradient built once per colour set and radius, then moved with translate
    const gk = cols[1] + p.r;
    if (this._bodyKey !== gk) {
      const g = cx.createRadialGradient(-5, -5, 2, 0, 0, p.r + 4);
      g.addColorStop(0, cols[0]); g.addColorStop(0.6, cols[1]); g.addColorStop(1, cols[2]);
      this._bodyGrad = g; this._bodyKey = gk;
    }
    blob(p.x, p.y, p.r, t * 2, p.mito ? 0.1 : 0.05);
    cx.save(); cx.translate(p.x, p.y); cx.fillStyle = this._bodyGrad; cx.fill(); cx.restore();
    cx.strokeStyle = cols[0]; cx.lineWidth = 2; cx.stroke();
    if (p.catalase) for (let i = 0; i < 5; i++) { const a = -t + i * 1.25; cx.fillStyle = '#ffd98a'; cx.beginPath(); cx.arc(p.x + Math.cos(a) * p.r * 0.7, p.y + Math.sin(a) * p.r * 0.7, 1.6, 0, TAU); cx.fill(); }
    if (p.mito) {
      cx.fillStyle = 'rgba(40,70,100,.75)'; cx.beginPath(); cx.arc(p.x + 3, p.y - 2, 6, 0, TAU); cx.fill();
      for (let i = 0; i < 2 + (this.taken.metab || 0); i++) { const a = t * 0.8 + i * 2.1; cx.fillStyle = '#ff9a4d'; cx.beginPath(); cx.ellipse(p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10, 4.5, 2.3, a, 0, TAU); cx.fill(); }
    } else { cx.strokeStyle = 'rgba(80,40,120,.7)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(p.x - 5, p.y + 2); cx.quadraticCurveTo(p.x, p.y - 6, p.x + 5, p.y + 2); cx.stroke(); }
    if (p.chloro) for (let i = 0; i < 3; i++) { const a = -t * 0.6 + i * 2.1 + 1; cx.fillStyle = '#2f9e3f'; cx.beginPath(); cx.ellipse(p.x + Math.cos(a) * 9, p.y + Math.sin(a) * 9, 4, 3, a, 0, TAU); cx.fill(); }
    cx.globalAlpha = 1;
  },

  drawHUD() {
    const p = this.p, E = ERAS[this.era], F = '"Andika",system-ui,sans-serif';
    const top = 14 + SAFE.t, hx = 16;
    // a hairline across the very top fills toward the next trait
    cx.fillStyle = 'rgba(242,232,214,.08)'; cx.fillRect(0, 0, VW, 3);
    cx.fillStyle = '#c9e86a'; cx.fillRect(0, 0, VW * clamp(this.xp / this.xpNeed, 0, 1), 3);
    // health as cells, one per point
    const n = p.maxHp, pw = n > 12 ? 6 : 9, gap = 3, hp = Math.max(0, Math.ceil(p.hp));
    for (let i = 0; i < n; i++) {
      cx.fillStyle = i < hp ? (hp <= 2 ? '#ff6f91' : '#f2e8d6') : 'rgba(242,232,214,.16)';
      rrect(hx + i * (pw + gap), top + 4, pw, 11, 3); cx.fill();
    }
    const hw = n * (pw + gap) - gap;
    if (p.mito) { cx.fillStyle = 'rgba(242,232,214,.12)'; rrect(hx, top + 22, hw, 4, 2); cx.fill(); cx.fillStyle = p.atp >= 40 ? '#f2c46d' : '#8a7a4a'; rrect(hx, top + 22, hw * clamp(p.atp / p.maxAtp, 0, 1), 4, 2); cx.fill(); }
    if (p.spores) { cx.font = `600 12px ${F}`; cx.fillStyle = '#b3a69a'; cx.textAlign = 'left'; cx.fillText(`✦ ${p.spores}`, hx, top + (p.mito ? 42 : 34)); }

    // centre: the whole timeline, this era marked, its name and goal underneath
    const tw = Math.min(260, VW - 2 * Math.max(hw + 28, 72)), tx = (VW - tw) / 2, ty = top + 10;
    cx.strokeStyle = 'rgba(242,232,214,.22)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(tx + tw, ty); cx.stroke();
    const step = tw / (ERAS.length - 1), fx = tx + step * (this.era + (E.boss ? 0 : Math.min(1, this.eraT / this.eraLen())));
    cx.strokeStyle = '#f2c46d'; cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(Math.min(fx, tx + tw), ty); cx.stroke();
    for (let i = 0; i < ERAS.length; i++) {
      cx.fillStyle = i < this.era ? '#f2c46d' : i === this.era ? '#f2e8d6' : '#0d0709';
      cx.beginPath(); cx.arc(tx + step * i, ty, i === this.era ? 5 : 3, 0, TAU); cx.fill();
      if (i > this.era) { cx.strokeStyle = 'rgba(242,232,214,.4)'; cx.lineWidth = 1; cx.stroke(); }
    }
    cx.textAlign = 'center'; cx.font = `400 17px "Bagel",${F}`; cx.fillStyle = '#f2e8d6';
    cx.fillText(E.name, VW / 2, ty + 24);
    const goal = E.gate ? (this.merged.has(E.gate) ? T('Merged: {0} ✓', GATES[E.gate].short) : T('Find {0}', GATES[E.gate].goal))
      : E.boss ? T('Survive {0}', ENEMY_KINDS[E.boss].name) : T(E.hazard === 'impact' ? 'Dodge the falling debris' : 'Swim through time');
    cx.font = `600 14px ${F}`; cx.fillStyle = E.gate && this.merged.has(E.gate) ? '#c9e86a' : '#e6c98f';
    let g = goal; const maxW = Math.min(VW - 120, 320); while (cx.measureText(g).width > maxW && g.length > 8) g = g.slice(0, -2);
    cx.fillText(g === goal ? g : g + '…', VW / 2, ty + 44);
    cx.textAlign = 'left';

    const pointAt = (o, col) => {
      const dx = o.x - this.cam.x, dy = o.y - this.cam.y;
      if (Math.abs(dx) < VW / 2 - 20 && Math.abs(dy) < VH / 2 - 20) return;
      const a = Math.atan2(dy, dx), R = Math.min(VW, VH) * 0.42, ax = VW / 2 + Math.cos(a) * R, ay = VH / 2 + Math.sin(a) * R;
      const pu = 1 + 0.15 * Math.sin(this.t * 6); cx.fillStyle = col; cx.beginPath(); cx.moveTo(ax + Math.cos(a) * 20 * pu, ay + Math.sin(a) * 20 * pu);
      cx.lineTo(ax + Math.cos(a + 2.5) * 16 * pu, ay + Math.sin(a + 2.5) * 16 * pu); cx.lineTo(ax + Math.cos(a - 2.5) * 16 * pu, ay + Math.sin(a - 2.5) * 16 * pu); cx.fill();
    };
    if (this.partner && !this.cine) {
      // a soft dotted trail from you to the microbe you need, so the goal is always one look away
      const S = V3.on ? V3.toScreen : (x, y) => ({ x: x - this.cam.x + VW / 2, y: y - this.cam.y + VH / 2 });
      const a = S(this.p.x, this.p.y), b = S(this.partner.x, this.partner.y), L = Math.hypot(b.x - a.x, b.y - a.y);
      if (L > 60) { cx.fillStyle = GATES[this.partner.gate].color; const n = Math.min(14, L / 26 | 0), off = (this.t * 1.5) % 1;
        for (let i = 1; i < n; i++) { const k = (i + off) / n; cx.globalAlpha = 0.55 * Math.sin(k * Math.PI); cx.beginPath(); cx.arc(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 2.6, 0, TAU); cx.fill(); } cx.globalAlpha = 1; }
      pointAt(this.partner, GATES[this.partner.gate].color);
    }
    if (this.boss && !this.boss.dead) {
      const b = this.boss, w = Math.min(420, VW - 64), y = ty + 62;
      cx.fillStyle = 'rgba(242,232,214,.12)'; rrect((VW - w) / 2, y, w, 6, 3); cx.fill();
      cx.fillStyle = '#ff6f91'; rrect((VW - w) / 2, y, w * b.hp / b.maxHp, 6, 3); cx.fill();
      pointAt(b, '#ff6f91');
    }
    this.drawCine();
    if (this.eraCard > 0 && state !== 'card') this.drawEraCard();
    if (touch.active && PREFS.steer === 'stick') {
      cx.strokeStyle = 'rgba(242,232,214,.28)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(touch.sx, touch.sy, 44, 0, TAU); cx.stroke();
      cx.fillStyle = 'rgba(242,232,214,.22)'; cx.beginPath(); cx.arc(touch.x, touch.y, 24, 0, TAU); cx.fill();
    } else if (touch.active) {
      // a soft target ring under the finger and a faint line from your cell to it
      const ps = this.screenOf(this.p.x, this.p.y), pul = 1 + Math.sin(this.t * 8) * 0.08;
      cx.strokeStyle = 'rgba(242,232,214,.18)'; cx.lineWidth = 2; cx.setLineDash([4, 7]); cx.beginPath(); cx.moveTo(ps.x, ps.y); cx.lineTo(touch.x, touch.y); cx.stroke(); cx.setLineDash([]);
      cx.strokeStyle = 'rgba(201,232,106,.55)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(touch.x, touch.y, 18 * pul, 0, TAU); cx.stroke();
    }
  },

  // Era title: big type over the water, no box. Fades in and out.
  drawEraCard() {
    const k = Math.max(0, Math.min(1, this.eraCard / 0.5, (3.2 - this.eraCard) / 0.4)), E = ERAS[this.era], F = '"Andika",system-ui,sans-serif';
    const y = VH * 0.36;
    cx.globalAlpha = k; cx.textAlign = 'center';
    cx.font = `600 12px ${F}`; cx.fillStyle = '#c9e86a';
    cx.fillText(`${this.era + 1} / ${ERAS.length}`, VW / 2, y - 44);
    let fs = Math.min(46, VW * 0.11); cx.font = `400 ${fs}px "Bagel",${F}`;
    while (cx.measureText(E.name).width > VW - 40 && fs > 22) { fs -= 2; cx.font = `400 ${fs}px "Bagel",${F}`; }
    // cheap offset shadow instead of shadowBlur, which is slow on phones
    cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillText(E.name, VW / 2 + 2, y + 3);
    cx.fillStyle = '#f2e8d6'; cx.fillText(E.name, VW / 2, y);
    cx.font = `500 15px ${F}`; cx.fillStyle = '#b3a69a'; cx.fillText(E.when, VW / 2, y + 26);
    cx.textAlign = 'left'; cx.globalAlpha = 1;
  }
});

function rrect(x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, Math.max(0, w), h, Math.min(r, w / 2)); else cx.rect(x, y, Math.max(0, w), h); }

// ---------- cached layers ----------
// Gradients are rebuilt only when something changes (era, window size), not every frame.
const MOTE_FILL = ['rgba(255,236,210,.09)', 'rgba(255,236,210,.12)', 'rgba(255,236,210,.15)'];
const DASH = [8, 8], NO_DASH = [];
const ZONE_STYLE = {
  anoxic: { inner: 'rgba(30,18,10,.75)', outer: 'rgba(30,18,10,.25)', edge: 'rgba(120,80,50,.6)' },
  light: { inner: 'rgba(255,236,150,.22)', outer: 'rgba(255,236,150,.03)', edge: 'rgba(255,236,150,.4)' },
  vent: { inner: 'rgba(255,120,60,.3)', outer: 'rgba(255,120,60,.04)', edge: 'rgba(255,150,90,.55)' },
};
const layerCache = new Map();
function cached(key, w, h, paint) {
  let c = layerCache.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); layerCache.set(key, c); }
  return c;
}
function waveSprite() {
  return cached('wave', 64, 4, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(160,230,255,0)'); gr.addColorStop(0.5, 'rgba(160,230,255,.5)'); gr.addColorStop(1, 'rgba(160,230,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// ---------- shapes ----------
function blob(x, y, r, ph, amt) {
  cx.beginPath();
  for (let i = 0; i <= 22; i++) {
    const a = i / 22 * TAU, rr = r * (1 + Math.sin(a * 3 + ph) * amt + Math.sin(a * 5 - ph * 1.3) * amt * 0.5);
    i ? cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : cx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  cx.closePath();
}
function drawPartner(gate, x, y, r, wob, color) {
  cx.fillStyle = color; cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 1.5;
  if (gate === 'hgt') { cx.beginPath(); cx.ellipse(x, y, r * 1.3, r * 0.7, wob * 0.3, 0, TAU); cx.fill(); cx.stroke(); cx.strokeStyle = '#fff'; cx.beginPath(); cx.arc(x, y, r * 0.35, 0, TAU); cx.stroke(); }
  else if (gate === 'mito') { cx.beginPath(); cx.ellipse(x, y, r * 1.3, r * 0.75, wob * 0.3, 0, TAU); cx.fill(); cx.stroke(); cx.strokeStyle = 'rgba(120,40,0,.6)'; cx.beginPath(); for (let i = -2; i <= 2; i++) { cx.moveTo(x + i * 5, y - 6); cx.lineTo(x + i * 5 + 2, y + 6); } cx.stroke(); }
  else if (gate === 'chloro') { for (let i = 0; i < 4; i++) { cx.beginPath(); cx.arc(x + (i - 1.5) * r * 0.7, y + Math.sin(wob + i) * 2, r * 0.45, 0, TAU); cx.fill(); cx.stroke(); } }
  else if (gate === 'land') {
    cx.strokeStyle = color; cx.lineWidth = 2; cx.beginPath();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + wob * 0.2; cx.moveTo(x, y); const mx = x + Math.cos(a) * r, my = y + Math.sin(a) * r; cx.lineTo(mx, my); cx.lineTo(mx + Math.cos(a + 0.6) * r * 0.6, my + Math.sin(a + 0.6) * r * 0.6); cx.moveTo(mx, my); cx.lineTo(mx + Math.cos(a - 0.6) * r * 0.5, my + Math.sin(a - 0.6) * r * 0.5); }
    cx.stroke(); cx.fillStyle = color; cx.beginPath(); cx.arc(x, y, r * 0.35, 0, TAU); cx.fill();
  }
  else if (gate === 'gut') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + wob * 0.15; cx.beginPath(); cx.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, r * 0.22, a, 0, TAU); cx.fill(); cx.stroke(); } }
  else { cx.fillStyle = '#6fcfac'; blob(x, y, r, wob, 0.1); cx.fill(); cx.stroke(); cx.fillStyle = 'rgba(30,70,60,.7)'; cx.beginPath(); cx.arc(x, y, 4, 0, TAU); cx.fill(); }
}
function drawEnemy(e, t) {
  const k = ENEMY_KINDS[e.kind], col = e.hit > 0 ? '#ffffff' : k.color;
  const a = e.isBoss ? (e.face || 0) : Math.atan2(e.vy, e.vx);
  cx.save(); cx.translate(e.x, e.y); cx.rotate(a);
  if (e.kind === 'virus') {
    cx.rotate(Math.PI / 2); cx.fillStyle = col; cx.strokeStyle = col; cx.lineWidth = 1.5;
    cx.beginPath(); for (let i = 0; i < 6; i++) { const aa = i * TAU / 6; i ? cx.lineTo(Math.cos(aa) * 6, -8 + Math.sin(aa) * 6) : cx.moveTo(Math.cos(aa) * 6, -8 + Math.sin(aa) * 6); } cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(0, -2); cx.lineTo(0, 8); cx.stroke();
    for (let s = -1; s <= 1; s += 2) { cx.beginPath(); cx.moveTo(0, 8); cx.lineTo(s * 6, 13 + Math.sin(t * 10) * 2); cx.stroke(); }
  } else if (e.kind === 'protist') {
    cx.fillStyle = col; cx.globalAlpha = 0.85; blob(0, 0, e.r, t * 2 + e.wob, 0.18); cx.fill(); cx.globalAlpha = 1;
    cx.fillStyle = 'rgba(60,20,90,.6)'; cx.beginPath(); cx.arc(-4, 2, 7, 0, TAU); cx.fill();
    cx.fillStyle = 'rgba(255,255,255,.3)'; cx.beginPath(); cx.arc(6, -6, 3, 0, TAU); cx.arc(8, 6, 2, 0, TAU); cx.fill();
  } else if (e.kind === 'raptor' || e.kind === 'rex') {
    // side-on theropod seen from above: tail, body, big head, legs that step
    const R = e.r, rex = e.kind === 'rex', step = Math.sin(t * (rex ? 7 : 14) + e.wob) * R * 0.25;
    cx.fillStyle = rex ? '#7a2e1d' : '#8a3b20';
    cx.beginPath(); cx.moveTo(-R * 0.4, -R * 0.18); cx.quadraticCurveTo(-R * 1.3, Math.sin(t * 3) * R * 0.2, -R * 1.9, Math.sin(t * 3 + 1) * R * 0.3); cx.quadraticCurveTo(-R * 1.3, R * 0.05, -R * 0.4, R * 0.18); cx.fill();
    for (const s of [-1, 1]) { cx.fillStyle = rex ? '#6b2818' : '#7b331c'; cx.beginPath(); cx.ellipse(-R * 0.1 + s * step, s * R * 0.42, R * 0.28, R * 0.12, 0, 0, TAU); cx.fill(); }
    cx.fillStyle = col; cx.beginPath(); cx.ellipse(0, 0, R * 0.75, R * 0.42, 0, 0, TAU); cx.fill();
    cx.beginPath(); cx.ellipse(R * 0.85, 0, R * (rex ? 0.5 : 0.38), R * (rex ? 0.32 : 0.22), 0, 0, TAU); cx.fill();
    cx.fillStyle = 'rgba(255,220,180,.25)'; for (let i = 0; i < 5; i++) { cx.beginPath(); cx.ellipse(-R * 0.4 + i * R * 0.2, 0, R * 0.06, R * 0.3, 0, 0, TAU); cx.fill(); }
    cx.fillStyle = '#ffd36b'; for (const s of [-1, 1]) { cx.beginPath(); cx.arc(R * 0.95, s * R * (rex ? 0.18 : 0.12), rex ? 5 : 3, 0, TAU); cx.fill(); }
    if (rex) { cx.fillStyle = '#5c2014'; for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(R * 0.45, s * R * 0.42, R * 0.1, R * 0.05, s * 0.6, 0, TAU); cx.fill(); } }
    if (e.mode === 'aim') { cx.strokeStyle = 'rgba(255,90,60,.5)'; cx.lineWidth = 3; cx.setLineDash([12, 10]); cx.beginPath(); cx.moveTo(R * 1.3, 0); cx.lineTo(R + 460, 0); cx.stroke(); cx.setLineDash([]); }
  } else if (e.kind === 'boss') {
    // segmented body with swimming flaps, stalked eyes and two spiny front limbs
    const R = e.r;
    for (let i = 0; i < 9; i++) {
      const xx = R * 0.6 - i * R * 0.22, w = R * (0.55 - Math.abs(i - 2.5) * 0.04), flap = Math.sin(t * 6 - i * 0.7) * 6;
      cx.fillStyle = i % 2 ? '#c2412e' : col;
      cx.beginPath(); cx.ellipse(xx, 0, R * 0.16, w + flap * 0.3, 0, 0, TAU); cx.fill();
      cx.fillStyle = 'rgba(255,180,140,.35)';
      cx.beginPath(); cx.ellipse(xx, -w - 4 - flap, R * 0.12, 6, 0, 0, TAU); cx.ellipse(xx, w + 4 + flap, R * 0.12, 6, 0, 0, TAU); cx.fill();
    }
    cx.fillStyle = '#8f2a1d'; cx.beginPath(); cx.moveTo(-R * 1.4, 0); cx.lineTo(-R * 1.9, -R * 0.35); cx.lineTo(-R * 1.75, 0); cx.lineTo(-R * 1.9, R * 0.35); cx.fill();
    for (const s of [-1, 1]) {
      cx.strokeStyle = '#ffb08a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(R * 0.7, s * R * 0.25); cx.lineTo(R * 0.85, s * R * 0.55); cx.stroke();
      cx.fillStyle = '#1b1b1b'; cx.beginPath(); cx.arc(R * 0.85, s * R * 0.58, 7, 0, TAU); cx.fill();
      cx.strokeStyle = '#ff8a5c'; cx.lineWidth = 5; cx.lineCap = 'round';
      const curl = e.mode === 'charge' ? 0.2 : 0.6 + Math.sin(t * 4) * 0.2;
      cx.beginPath(); cx.moveTo(R * 0.8, s * 8);
      let px = R * 0.8, py = s * 8, ang = s * 0.2;
      for (let j = 0; j < 6; j++) { ang += s * curl * 0.4; px += Math.cos(ang) * 11; py += Math.sin(ang) * 11; cx.lineTo(px, py); }
      cx.stroke(); cx.lineCap = 'butt';
    }
    if (e.mode === 'aim') { cx.strokeStyle = 'rgba(255,90,60,.5)'; cx.lineWidth = 3; cx.setLineDash([12, 10]); cx.beginPath(); cx.moveTo(R, 0); cx.lineTo(R + 460, 0); cx.stroke(); cx.setLineDash([]); }
  } else {
    cx.strokeStyle = col; cx.lineWidth = 1.2;
    const nf = e.kind === 'bdello' ? 1 : 3;
    for (let i = 0; i < nf; i++) { const yy = (i - (nf - 1) / 2) * 5; cx.beginPath(); cx.moveTo(-e.r, yy); for (let s = 1; s <= 6; s++) cx.lineTo(-e.r - s * 4, yy + Math.sin(t * 16 + s + i) * 3); cx.stroke(); }
    cx.fillStyle = col;
    if (e.kind === 'bdello') { cx.beginPath(); cx.ellipse(0, 0, e.r * 1.2, e.r * 0.55, 0, 0, TAU); cx.fill(); }
    else { cx.beginPath(); cx.ellipse(0, 0, e.r * 1.3, e.r * 0.75, 0, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.arc(e.r * 0.4, -3, 2.5, 0, TAU); cx.arc(e.r * 0.4, 3, 2.5, 0, TAU); cx.fill(); }
  }
  cx.restore();
  if (!e.isBoss && e.hp < e.maxHp) {
    cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(e.x - 12, e.y - e.r - 10, 24, 3);
    cx.fillStyle = '#ff6b6b'; cx.fillRect(e.x - 12, e.y - e.r - 10, 24 * e.hp / e.maxHp, 3);
  }
}

