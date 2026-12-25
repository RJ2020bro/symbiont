// Builds dist/Symbiont.html: one self-contained file with every js/*.js inlined
// (for itch.io, the Claude artifact and offline sharing). No service worker or manifest.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<script src="(js\/[\w.]+)"><\/script>/g, (_, f) =>
  `<script>\n${fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`);
html = html.replace(/<link rel="manifest"[^>]*>\n?/, '');
// the typeface rides along as a data URL so the single file works offline
html = html.replace(/url\(fonts\/([a-z0-9-]+\.woff2)\)/g, (m, f) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'fonts', f)).toString('base64') + ')');
const out = process.argv[2] || path.join(root, 'dist', 'Symbiont.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0) + ' KB');
