// Copies the game into www/ for Capacitor (iOS/Android) and Electron (desktop/Steam).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'www');
fs.rmSync(out, { recursive: true, force: true });
for (const f of ['index.html', 'privacy.html', 'manifest.webmanifest', 'sw.js', 'js', 'icons']) {
  fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
}
console.log('www/ ready');
