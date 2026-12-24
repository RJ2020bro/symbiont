// Spanish: every question has a translation in the same order and topic, and the game runs in Spanish without errors.
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const { chromium } = require("playwright");
const URL = "file://" + path.join(__dirname, "..", "index.html");

test("Spanish covers every question and the game runs in Spanish", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(() => localStorage.setItem("symbiont_prefs", JSON.stringify({ lang: "es", vol: 0 })));
    await page.goto(URL);
    const r = await page.evaluate(() => ({ n: ES_Q.length, q: QUESTIONS.length, bad: ES_Q.filter((e, i) => !QUESTIONS[i] || QUESTIONS[i].q !== e[1]).length, start: document.getElementById("startBtn").textContent, era: ERAS[0].name }));
    assert.strictEqual(r.n, r.q);
    assert.strictEqual(r.bad, 0, "every question was replaced in order");
    assert.strictEqual(r.start, "Empezar");
    await page.evaluate(() => { window.__symSpeed = 8; window.__sym.startGame(); });
    await page.waitForTimeout(3000);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
