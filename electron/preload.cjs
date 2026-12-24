const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('insyncDesktop', {
  isElectron: true,
  toggleOverlay: () => ipcRenderer.invoke('insync:toggle-overlay'),
  isOverlayOpen: () => ipcRenderer.invoke('insync:is-overlay-open'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('insync:toggle-always-on-top'),
});
