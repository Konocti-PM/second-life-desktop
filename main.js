const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const userDataDir = app.getPath('userData');
const liveGameDir = path.join(userDataDir, 'game');
const liveGamePath = path.join(liveGameDir, 'index.html');
const versionMetaPath = path.join(liveGameDir, 'installed.json');
const saveDir = path.join(app.getPath('documents'), 'SecondLife', 'saves');
const modsDir = path.join(app.getPath('documents'), 'SecondLife', 'mods');

fs.mkdirSync(liveGameDir, { recursive: true });
fs.mkdirSync(saveDir, { recursive: true });
fs.mkdirSync(modsDir, { recursive: true });

let mainWin;

ipcMain.handle('get-installed-version', () => {
  if (fs.existsSync(versionMetaPath)) {
    return JSON.parse(fs.readFileSync(versionMetaPath, 'utf-8'));
  }
  return { version: '12.130.0', hasLiveFile: fs.existsSync(liveGamePath) };
});

ipcMain.handle('install-update', (_, htmlContent, newVersion) => {
  fs.writeFileSync(liveGamePath, htmlContent, 'utf-8');
  fs.writeFileSync(versionMetaPath, JSON.stringify({ version: newVersion, updatedAt: Date.now() }), 'utf-8');
  return true;
});

ipcMain.handle('toggle-fullscreen', () => {
  if (!mainWin) return false;
  const next = !mainWin.isFullScreen();
  mainWin.setFullScreen(next);
  return next;
});

ipcMain.handle('quit-app', () => {
  app.quit();
});

ipcMain.handle('launch-game', () => {
  if (fs.existsSync(liveGamePath)) {
    mainWin.loadFile(liveGamePath);
  } else {
    mainWin.loadFile(path.join(__dirname, 'index.html'));
  }
});

ipcMain.handle('save-game', (_, slotName, jsonString) => {
  const safeName = String(slotName || 'autosave').replace(/[^a-z0-9_-]/gi, '_');
  fs.writeFileSync(path.join(saveDir, `${safeName}.json`), jsonString, 'utf-8');
  return true;
});

ipcMain.handle('load-game', (_, slotName) => {
  const safeName = String(slotName || 'autosave').replace(/[^a-z0-9_-]/gi, '_');
  const filePath = path.join(saveDir, `${safeName}.json`);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : null;
});

ipcMain.handle('list-saves', () => {
  return fs.readdirSync(saveDir)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace('.json', ''));
});

ipcMain.handle('save-mod', (_, fileName, jsonString) => {
  const safeName = String(fileName || 'custom_mod.json').replace(/[^a-z0-9._-]/gi, '_');
  const outName = safeName.endsWith('.json') ? safeName : `${safeName}.json`;
  fs.writeFileSync(path.join(modsDir, outName), jsonString, 'utf-8');
  return outName;
});

ipcMain.handle('load-mod', (_, fileName) => {
  const safeName = String(fileName || '').replace(/[^a-z0-9._-]/gi, '_');
  const filePath = path.join(modsDir, safeName);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : null;
});

ipcMain.handle('list-mods', () => {
  return fs.readdirSync(modsDir).filter(f => f.endsWith('.json'));
});

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 720,
    fullscreen: true,
    frame: false,
    title: 'Second Life: Grounded Open-World Simulator',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  Menu.setApplicationMenu(null);
  mainWin.setFullScreen(true);
  mainWin.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && (input.key === 'F11' || (input.alt && input.key === 'Enter'))) {
      mainWin.setFullScreen(!mainWin.isFullScreen());
      event.preventDefault();
    }
  });
  mainWin.loadFile(path.join(__dirname, 'launcher.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
