// Headless playthroughs in Chromium: the game runs without errors, days advance, the boss
// can be beaten, and the upgrade cards are keyboard-accessible.
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const { chromium } = require("playwright");

const URL = "file://" + path.join(__dirname, "..", "index.html");

async function play(page, { god, untilMs }) {
  await page.evaluate((god) => {
    window.__symSpeed = 6;
    window.__symBot = (g) => {                       // circle the arena, aim handled by the game
      const t = g.t * 0.6;
      return { mx: g.p.x + Math.cos(t) * 200, my: g.p.y + Math.sin(t) * 200 };
    };
    window.__sym.startGame();
    const g = window.__sym.game;
    const end = g.end.bind(g);
    g.end = (won) => { window.__won = won; end(won); };
    window.__tick = setInterval(() => {
      const s = window.__sym.state;
      if (s === "card") document.querySelector("#cards .card")?.click();
      if (god && window.__sym.game) { const p = window.__sym.game.p; p.hp = p.maxHp; p.boltDmg = 30; }
    }, 50);
  }, god);
  await page.waitForFunction(() => window.__sym.state === "end", null, { timeout: untilMs }).catch(() => {});
  return page.evaluate(() => ({ state: window.__sym.state, day: window.__sym.game.day, won: window.__won }));
}

async function withPage(fn) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(URL);
    await fn(page);
    assert.deepStrictEqual(errors, []);
  } finally {
    await browser.close();
  }
}

test("an unaided bot plays without errors and the run ends or progresses", async () => {
  await withPage(async (page) => {
    const r = await play(page, { god: false, untilMs: 40000 });
    assert.ok(r.state === "end" || r.day >= 1, JSON.stringify(r));
  });
});

test("a strong player survives all five days and beats the boss", async () => {
  await withPage(async (page) => {
    const r = await play(page, { god: true, untilMs: 120000 });
    assert.strictEqual(r.state, "end", JSON.stringify(r));
    assert.strictEqual(r.won, true, JSON.stringify(r));
  });
});

test("upgrade cards are buttons with names and work with the keyboard", async () => {
  await withPage(async (page) => {
    await page.evaluate(() => { window.__sym.startGame(); });
    // Force a card screen by granting XP until a level-up shows cards.
    await page.waitForFunction(() => {
      const g = window.__sym.game;
      if (window.__sym.state === "play") g.xp = g.xpNeed;
      return window.__sym.state === "card";
    }, null, { timeout: 15000, polling: 100 });
    const card = page.getByRole("button").filter({ has: page.locator(".fact") }).first();
    assert.ok((await card.getAttribute("aria-label")).length > 3);
    await card.focus();
    await page.keyboard.press(" ");
    await page.waitForFunction(() => window.__sym.state === "play");
  });
});
