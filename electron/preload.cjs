// Exposes a tiny, safe API to the game page. The game can call these when present:
//   window.symbiontDesktop.steam.unlock('ACH_FIRST_MERGE')   -> Steam achievement (no-op without Steam)
//   await window.symbiontDesktop.steam.status()           -> { running, user }
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('symbiontDesktop', {
  platform: process.platform,
  steam: {
    status: () => ipcRenderer.invoke('steam:status'),
    unlock: (id) => ipcRenderer.invoke('steam:achievement', id),
  },
  quit: () => ipcRenderer.invoke('steam:quit'),
});
