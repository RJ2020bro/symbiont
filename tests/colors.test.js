// Colour-vision check: everything on the player's side must stay distinguishable from every enemy under
// protanopia, deuteranopia and tritanopia (Machado et al. 2009, severity 1.0), using CIE76 ΔE.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "js", "data.js"), "utf8");
const color = (key) => {
  const m = html.match(new RegExp(`\\b${key}: \\{ name: '[^']+', color: '(#[0-9a-fA-F]{6})'`));
  assert.ok(m, `colour for ${key} not found`);
  return m[1];
};
const friends = (() => {
  const m = html.match(/const FRIEND_COLORS = \{([^}]+)\}/);
  assert.ok(m, "FRIEND_COLORS not found");
  return Object.fromEntries([...m[1].matchAll(/(\w+): '(#[0-9a-fA-F]{6})'/g)].map((x) => [x[1], x[2]]));
})();
const ALLIES = Object.keys(friends);
const ENEMIES = ["rival", "virus", "bdello", "protist", "raptor", "boss", "rex"];
const M = {
  none: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function rgb(hex) { return [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255)); }
function sim(c, m) { return m.map((r) => Math.min(1, Math.max(0, r[0] * c[0] + r[1] * c[1] + r[2] * c[2]))); }
function lab([r, g, b]) {
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b,
    Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test("allies and enemies stay distinguishable for common colour-vision deficiencies", () => {
  const report = [];
  let worst = Infinity;
  for (const [kind, m] of Object.entries(M)) {
    for (const a of ALLIES) for (const e of ENEMIES) {
      const d = dE(lab(sim(rgb(friends[a]), m)), lab(sim(rgb(color(e)), m)));
      worst = Math.min(worst, d);
      if (d < 12) report.push(`${kind}: ${a} vs ${e} ΔE ${d.toFixed(1)}`);
    }
  }
  console.log(`worst ally/enemy ΔE: ${worst.toFixed(1)}`);
  assert.deepStrictEqual(report, []);
});
