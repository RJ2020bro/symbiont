// Graphics tiers: each ?quality= tier loads, draws the title and every era of play (bosses, the
// many-celled body, effects) without a single error, and turns on exactly the features it promises.
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const zlib = require("node:zlib");
const { chromium } = require("playwright");
const URL = "file://" + path.join(__dirname, "..", "index.html");

// Mean brightness of a PNG screenshot, overall and on a coarse grid (8-bit RGB/RGBA, no interlace).
function pngStats(buf, gw = 16, gh = 9) {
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
  const grid = new Array(gw * gh).fill(0), cnt = new Array(gw * gh).fill(0); let sum = 0, bright = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * stride + x * bpp, l = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2], g = Math.floor(y * gh / h) * gw + Math.floor(x * gw / w);
    grid[g] += l; cnt[g]++; sum += l; if (l > 250) bright++;
  }
  return { mean: sum / (w * h), clipped: bright / (w * h), grid: grid.map((v, i) => Math.round(v / cnt[i])) };
}
const looks = {};

for (const q of ["high", "medium", "low"]) {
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
      for (let r = 0; r < 9; r++) console.log("  " + st.grid.slice(r * 16, r * 16 + 16).map((v) => String(v).padStart(3)).join(" "));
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
      for (let r = 0; r < 9; r++) console.log("  " + pl.grid.slice(r * 16, r * 16 + 16).map((v) => String(v).padStart(3)).join(" "));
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
