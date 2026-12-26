// Graphics tiers: each ?quality= tier loads, draws the title and every era of play (bosses, the
// many-celled body, effects) without a single error, and turns on exactly the features it promises.
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const { chromium } = require("playwright");
const URL = "file://" + path.join(__dirname, "..", "index.html");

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
