// Graphics tiers: each ?quality= tier loads, draws the title and every era of play (bosses, the
// many-celled body, effects) without a single error, turns on exactly the features it promises, and
// keeps the title picture about as bright as the plain pipeline (no blown-out bloom, no black frame).
// Medium and high must visibly change the same frozen play frame compared with the plain pipeline. The
// frame-time governor, left running on a tier (&auto), sheds steps in order on a real overload, swaps to
// the plain look without errors, brings everything back, and leaves a 30 fps or 120 Hz screen alone.
// ?flat (no 3D view) must still compile the 2D finishing pass with its colour grade.
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const zlib = require("node:zlib");
const { chromium } = require("playwright");
const URL = "file://" + path.join(__dirname, "..", "index.html");

// Mean brightness of a PNG screenshot and the share of clipped pixels (8-bit RGB/RGBA, no interlace).
function pngStats(buf) {
  let o = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString("ascii", o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; }
    if (type === "IDAT") idat.push(d);
    o += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0;
      let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[y * stride + x] = v & 255;
    }
  }
  let sum = 0, bright = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * stride + x * bpp, l = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    sum += l; if (l > 250) bright++;
  }
  return { mean: sum / (w * h), clipped: bright / (w * h), px, w, h, bpp };
}
// mean absolute difference per RGB channel (0-255) between two same-size screenshots
function pngDiff(a, b) {
  assert.strictEqual(a.w, b.w); assert.strictEqual(a.h, b.h);
  let d = 0;
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) for (let c = 0; c < 3; c++) {
    const i = y * a.w * a.bpp + x * a.bpp + c, j = y * b.w * b.bpp + x * b.bpp + c;
    d += Math.abs(a.px[i] - b.px[j]);
  }
  return d / (a.w * a.h * 3);
}
const PLAIN = ["refl", "wide", "bloom", "lite", "post"];
const looks = {};

for (const q of ["low", "medium", "high"]) {
  test(`?quality=${q} draws every era without errors`, async () => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      await page.goto(URL + "?quality=" + q);
      await page.waitForTimeout(1200);
      const gfx = await page.evaluate(() => (window.__symGfx ? window.__symGfx() : null));
      console.log(`quality=${q}:`, JSON.stringify(gfx));
      // the title picture: the upgrade may change the look, but must not blow it out or blacken it
      const st = pngStats(await page.screenshot({ type: "png" }));
      looks[q] = st;
      console.log(`quality=${q} title: mean ${st.mean.toFixed(1)}, clipped ${(st.clipped * 100).toFixed(2)}%`);
      if (gfx && q !== "low" && looks.low) {
        assert.ok(Math.abs(st.mean - looks.low.mean) / looks.low.mean < 0.25, `title brightness ${st.mean.toFixed(1)} vs ${looks.low.mean.toFixed(1)} on low`);
        assert.ok(st.clipped < 0.02, "bloom does not blow out the picture");
      }
      if (gfx) {
        const on = q !== "low";
        assert.strictEqual(gfx.tier, q);
        assert.strictEqual(gfx.forced, true);
        assert.deepStrictEqual([gfx.post, gfx.bloom, gfx.refl, gfx.pbr], [on, on, on, on], JSON.stringify(gfx));
      }
      await page.evaluate(() => {
        window.__symSpeed = 4;
        window.__sym.startGame();
        window.__keep = setInterval(() => { const g = window.__sym.game; if (g) { g.p.hp = g.p.maxHp; g.p.inv = 1; } }, 50);
      });
      await page.waitForTimeout(1500);
      const pl = pngStats(await page.screenshot({ type: "png" }));
      console.log(`quality=${q} play: mean ${pl.mean.toFixed(1)}, clipped ${(pl.clipped * 100).toFixed(2)}%`);
      if (gfx && q !== "low") {
        // freeze the game, then show the very same frame with the effects on, shed to the plain pipeline, and on again
        await page.evaluate(() => { window.__symSpeed = 1e-9; });
        await page.waitForTimeout(400);
        const fx = pngStats(await page.screenshot({ type: "png" }));
        await page.evaluate((names) => window.__symGfxSet(names), PLAIN);
        await page.waitForTimeout(400);
        const plainGfx = await page.evaluate(() => window.__symGfx());
        const plain = pngStats(await page.screenshot({ type: "png" }));
        await page.evaluate(() => window.__symGfxSet([]));
        await page.waitForTimeout(400);
        const again = pngStats(await page.screenshot({ type: "png" }));
        const dFx = pngDiff(fx, plain), dSame = pngDiff(fx, again);
        console.log(`quality=${q} frozen play frame: differs from the plain pipeline by ${dFx.toFixed(2)}/255 per channel, from itself by ${dSame.toFixed(2)}`);
        assert.deepStrictEqual([plainGfx.post, plainGfx.bloom, plainGfx.refl, plainGfx.pbr], [false, false, false, false]);
        assert.ok(dFx > 1.5 && dFx > 3 * dSame, `${q} looks different from low on the same frame (${dFx.toFixed(2)} vs ${dSame.toFixed(2)})`);
        const back = await page.evaluate(() => window.__symGfx());
        assert.deepStrictEqual([back.post, back.bloom, back.refl, back.pbr], [true, true, true, true]);
        await page.evaluate(() => { window.__symSpeed = 4; });
      }
      for (let era = 0; era < 10; era++) {
        await page.evaluate((era) => {
          const g = window.__sym.game;
          g.startEra(era);
          if (era >= 5) { g.p.multi = true; while (g.allies.length < 4) g.addAlly(); g.allies[0].hurt = 0.5; }
        }, era);
        await page.waitForTimeout(500);
      }
      const after = await page.evaluate(() => (window.__symGfx ? window.__symGfx() : null));
      if (gfx) assert.deepStrictEqual(after.drops, [], "a pinned tier never sheds features");
      assert.deepStrictEqual(errors, []);
    } finally { await browser.close(); }
  });
}

test("the governor sheds in order, swaps to the plain look, recovers, and leaves capped screens alone", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    // the title screen is not governed by real frames, so only the synthetic frame times below count
    // stop: "drops4" (four steps shed), "none" (nothing shed), "plain" (the plain look on), or "" (run to max)
    const feedUntil = (dt, stop, max) => page.evaluate(([dt, stop, max]) => {
      const seen = [];
      let g = window.__symGfx();
      for (let i = 0; i < max; i++) {
        V3.govern(dt);
        g = window.__symGfx();
        if (g.drops.join() !== (seen.length ? seen[seen.length - 1].drops.join() : "")) seen.push(g);
        if ((stop === "drops4" && g.drops.length >= 4) || (stop === "none" && !g.drops.length) || (stop === "plain" && !g.pbr)) break;
      }
      return { seen, now: g };
    }, [dt, stop, max]);
    await page.goto(URL + "?quality=medium&auto");
    await page.waitForTimeout(1200);
    const g0 = await page.evaluate(() => window.__symGfx());
    console.log("medium&auto:", JSON.stringify(g0));
    if (!g0) return; // no WebGL: nothing to govern
    assert.strictEqual(g0.forced, false);
    assert.deepStrictEqual(g0.steps.slice(0, 4), ["refl", "bloom", "lite", "post"]);
    // 60 Hz for 4.5 s (grace and warm-up), then a GPU overload at 30 ms a frame
    await feedUntil(16.7, "", 270);
    let r = await feedUntil(30, "drops4", 6000);
    console.log("overload:", r.seen.map((g) => g.drops.join("+")).join(" | "));
    assert.deepStrictEqual(r.now.drops, ["refl", "bloom", "lite", "post"]);
    assert.deepStrictEqual([r.now.refl, r.now.bloom, r.now.pbr, r.now.post], [false, false, false, false]);
    await page.waitForTimeout(600); // the plain look draws
    // smooth again: every step comes back, newest first
    r = await feedUntil(16.7, "none", 20000);
    console.log("recovery:", r.seen.map((g) => g.drops.join("+") || "all on").join(" | "));
    assert.deepStrictEqual(r.now.drops, []);
    assert.deepStrictEqual([r.now.refl, r.now.bloom, r.now.pbr, r.now.post], [true, true, true, true]);
    await page.waitForTimeout(600);
    // overload once more down to the plain look, then play every era with it (meshes made after the swap)
    r = await feedUntil(30, "plain", 6000);
    assert.strictEqual(r.now.pbr, false);
    await page.evaluate(() => {
      window.__symSpeed = 4; window.__sym.startGame();
      window.__keep = setInterval(() => { const g = window.__sym.game; if (g) { g.p.hp = g.p.maxHp; g.p.inv = 1; } }, 50);
    });
    await page.waitForTimeout(800);
    for (let era = 0; era < 10; era++) {
      await page.evaluate((era) => { const g = window.__sym.game; g.startEra(era); if (era >= 5) { g.p.multi = true; while (g.allies.length < 4) g.addAlly(); } }, era);
      await page.waitForTimeout(300);
    }
    console.log("after play:", JSON.stringify(await page.evaluate(() => window.__symGfx())));
    assert.deepStrictEqual(errors, []);

    // a screen held at 30 fps (Low Power Mode) and a 120 Hz screen keep everything
    for (const dt of [1000 / 30, 1000 / 120]) {
      await page.goto(URL + "?quality=medium&auto");
      await page.waitForTimeout(800);
      r = await feedUntil(dt, "", Math.round(120000 / dt));
      console.log(`steady ${dt.toFixed(1)} ms for 2 minutes:`, JSON.stringify(r.now));
      assert.deepStrictEqual(r.now.drops, [], `steady ${dt.toFixed(1)} ms frames shed nothing`);
      assert.ok(Math.abs(r.now.base - dt) < 0.05, "baseline " + r.now.base);
    }
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test("?flat: the 2D finishing pass and its colour grade compile", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error" || (m.type() === "warning" && /^post/.test(m.text()))) errors.push(m.text()); });
    await page.goto(URL + "?flat");
    await page.waitForTimeout(1200);
    const st = await page.evaluate(() => ({ v3: V3.on, post: post.on }));
    console.log("?flat:", JSON.stringify(st));
    assert.strictEqual(st.v3, false);
    assert.strictEqual(st.post, true, "post.js shaders compiled");
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
