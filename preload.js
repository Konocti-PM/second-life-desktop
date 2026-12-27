const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('DesktopAPI', {
  // Launcher & Auto-Updater
  getInstalledVersion: () => ipcRenderer.invoke('get-installed-version'),
  installUpdate: (htmlContent, version) => ipcRenderer.invoke('install-update', htmlContent, version),
  launchGame: () => ipcRenderer.invoke('launch-game'),
  toggleFullscreen: () => ipcRenderer.invoke('toggle-fullscreen'),
  quitApp: () => ipcRenderer.invoke('quit-app'),

  // Persistent Disk Saves (Documents/SecondLife/saves/)
  saveGame: (slotName, jsonString) => ipcRenderer.invoke('save-game', slotName, jsonString),
  loadGame: (slotName) => ipcRenderer.invoke('load-game', slotName),
  listSaves: () => ipcRenderer.invoke('list-saves'),

  // Mod Studio & Custom Packs (Documents/SecondLife/mods/)
  saveMod: (fileName, jsonString) => ipcRenderer.invoke('save-mod', fileName, jsonString),
  loadMod: (fileName) => ipcRenderer.invoke('load-mod', fileName),
  listMods: () => ipcRenderer.invoke('list-mods')
});
