const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('DesktopAPI', {
  // Patcher & Launcher functions
  getInstalledVersion: () => ipcRenderer.invoke('get-installed-version'),
  installUpdate: (htmlContent, version) => ipcRenderer.invoke('install-update', htmlContent, version),
  launchGame: () => ipcRenderer.invoke('launch-game'),

  // Game Save functions (Documents/SecondLife/saves/)
  saveGame: (slotName, jsonString) => ipcRenderer.invoke('save-game', slotName, jsonString),
  loadGame: (slotName) => ipcRenderer.invoke('load-game', slotName),
  listSaves: () => ipcRenderer.invoke('list-saves'),
  deleteSave: (slotName) => ipcRenderer.invoke('delete-save', slotName),
  getSavePath: () => ipcRenderer.invoke('get-save-path')
});
