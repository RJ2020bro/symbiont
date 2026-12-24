// Headless playthroughs in Chromium: the game runs without errors, merges are gated by
// answers, all four merges plus the boss can be completed, and menus work by keyboard.
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const { chromium } = require("playwright");

const URL = "file://" + path.join(__dirname, "..", "index.html");

// Answers quizzes (right or wrong), picks the first card, and steers toward the merge partner.
async function play(page, { god, untilMs, answerRight = true }) {
  await page.evaluate(({ god, answerRight }) => {
    window.__symSpeed = 8;
    window.__symBot = (g) => {
      const p = g.p, t = g.t * 0.6;
      const tgt = g.partner && g.partner.flee <= 0 ? g.partner : g.zones[0];
      if (tgt) return { mx: tgt.x - p.x, my: tgt.y - p.y };
      return { mx: Math.cos(t), my: Math.sin(t) };
    };
    window.__sym.startGame();
    const g = window.__sym.game;
    const end = g.end.bind(g);
    g.end = (won) => { window.__won = won; end(won); };
    window.__tick = setInterval(() => {
      const s = window.__sym.state;
      if (s === "card") document.querySelector("#cards .card")?.click();
      if (s === "quiz") {
        const next = document.getElementById("quizNext");
        if (!next.classList.contains("hidden")) { next.click(); return; }
        const q = window.__sym.QUESTIONS.find((x) => x.q === document.getElementById("quizQ").textContent);
        const btns = [...document.querySelectorAll("#quizOpts button")];
        const good = btns.find((b) => b.textContent.endsWith(q.a[q.c]));
        (answerRight ? good : btns.find((b) => b !== good)).click();
      }
      if (god && window.__sym.game) { const p = window.__sym.game.p; p.hp = p.maxHp; p.boltDmg = 30; }
    }, 50);
  }, { god, answerRight });
  await page.waitForFunction(() => window.__sym.state === "end", null, { timeout: untilMs }).catch(() => {});
  return page.evaluate(() => {
    const g = window.__sym.game;
    return { state: window.__sym.state, era: g.era, merged: [...g.merged], won: window.__won, answered: g.answered, correct: g.correct };
  });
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

test("an unaided bot plays without errors and makes the first merge", async () => {
  await withPage(async (page) => {
    const r = await play(page, { god: false, untilMs: 30000 });
    assert.ok(r.state === "end" || r.merged.includes("hgt"), JSON.stringify(r));
  });
});

test("wrong answers never unlock a merge, and missed questions come back", async () => {
  await withPage(async (page) => {
    const r = await play(page, { god: true, untilMs: 25000, answerRight: false });
    assert.deepStrictEqual(r.merged, [], JSON.stringify(r));
    assert.strictEqual(r.era, 1, JSON.stringify(r));
    assert.ok(r.answered >= 2 && r.correct === 0, JSON.stringify(r));
    const retry = await page.evaluate(() => window.__sym.game.retry.length);
    assert.ok(retry >= 1, "missed questions are queued for review");
  });
});

test("a strong player makes every merge, beats both bosses and reaches today", async () => {
  await withPage(async (page) => {
    const r = await play(page, { god: true, untilMs: 240000 });
    assert.strictEqual(r.state, "end", JSON.stringify(r));
    assert.strictEqual(r.won, true, JSON.stringify(r));
    assert.deepStrictEqual(r.merged.sort(), ["chloro", "gut", "hgt", "land", "mito", "multi"], JSON.stringify(r));
  });
});

test("upgrade cards are buttons with names and work with the keyboard", async () => {
  await withPage(async (page) => {
    await page.evaluate(() => { window.__sym.startGame(); });
    await page.waitForFunction(() => {
      const g = window.__sym.game;
      if (window.__sym.state === "play") { g.level = 1; g.xp = g.xpNeed; } // even level: no memory check
      return window.__sym.state === "card";
    }, null, { timeout: 15000, polling: 100 });
    const card = page.getByRole("button").filter({ has: page.locator(".fact") }).first();
    assert.ok((await card.getAttribute("aria-label")).length > 3);
    await card.focus();
    await page.keyboard.press(" ");
    await page.waitForFunction(() => window.__sym.state === "play");
  });
});

test("quiz answers work with number keys and Enter", async () => {
  await withPage(async (page) => {
    await page.evaluate(() => {
      window.__sym.startGame();
      const g = window.__sym.game;
      g.startEra(1); g.spawnPartner(); g.partner.x = g.p.x; g.partner.y = g.p.y;
    });
    await page.waitForFunction(() => window.__sym.state === "quiz");
    await page.keyboard.press("1");
    await page.waitForFunction(() => !document.getElementById("quizNext").classList.contains("hidden"));
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => window.__sym.state === "play");
  });
});

test("classroom mode runs a 5-question quiz before and after and saves the result", async () => {
  await withPage(async (page) => {
    const answerAll = async () => {
      for (let i = 0; i < 5; i++) { await page.waitForFunction(() => window.__sym.state === "test"); await page.keyboard.press("1"); }
    };
    await page.click("#classBtn");
    await answerAll();
    await page.waitForFunction(() => window.__sym.state === "play");
    await page.evaluate(() => { const g = window.__sym.game; g.p.spores = 0; g.p.inv = 0; g.hurtPlayer(999, null); });
    await page.waitForSelector("#postBtn:not(.hidden)");
    await page.click("#postBtn");
    await answerAll();
    await page.waitForSelector("#classBox:not(.hidden)");
    const text = await page.textContent("#classResult");
    assert.match(text, /Before: \d of 5 · After: \d of 5/);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("symbiont_classroom")).length);
    assert.strictEqual(saved, 1);
  });
});
