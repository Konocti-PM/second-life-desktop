const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const userDataDir = app.getPath('userData');
const liveGameDir = path.join(userDataDir, 'game');
const liveGamePath = path.join(liveGameDir, 'index.html');
const versionMetaPath = path.join(liveGameDir, 'installed.json');
const saveDir = path.join(app.getPath('documents'), 'SecondLife', 'saves');

fs.mkdirSync(liveGameDir, { recursive: true });
fs.mkdirSync(saveDir, { recursive: true });

let mainWin;

ipcMain.handle('get-installed-version', () => {
  if (fs.existsSync(versionMetaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(versionMetaPath, 'utf-8'));
      return {
        version: meta.version || '5.5',
        updatedAt: meta.updatedAt || null,
        hasLiveFile: fs.existsSync(liveGamePath)
      };
    } catch (e) {
      // Fallback if metadata is corrupted
    }
  }
  return { version: '5.5', hasLiveFile: fs.existsSync(liveGamePath) };
});

ipcMain.handle('install-update', (_, htmlContent, newVersion) => {
  fs.writeFileSync(liveGamePath, String(htmlContent || ''), 'utf-8');
  fs.writeFileSync(
    versionMetaPath,
    JSON.stringify({ version: String(newVersion || '5.5'), updatedAt: Date.now() }, null, 2),
    'utf-8'
  );
  return true;
});

ipcMain.handle('launch-game', () => {
  if (!mainWin) return false;
  if (fs.existsSync(liveGamePath)) {
    mainWin.loadFile(liveGamePath);
  } else {
    mainWin.loadFile(path.join(__dirname, 'index.html'));
  }
  return true;
});

ipcMain.handle('save-game', (_, slotName, jsonString) => {
  const safeName = String(slotName || 'autosave').replace(/[^a-z0-9_-]/gi, '_');
  fs.writeFileSync(path.join(saveDir, `${safeName}.json`), String(jsonString || ''), 'utf-8');
  return true;
});

ipcMain.handle('load-game', (_, slotName) => {
  const safeName = String(slotName || 'autosave').replace(/[^a-z0-9_-]/gi, '_');
  const filePath = path.join(saveDir, `${safeName}.json`);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : null;
});

ipcMain.handle('list-saves', () => {
  if (!fs.existsSync(saveDir)) return [];
  return fs.readdirSync(saveDir)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace(/\.json$/i, ''));
});

ipcMain.handle('delete-save', (_, slotName) => {
  const safeName = String(slotName || '').replace(/[^a-z0-9_-]/gi, '_');
  if (!safeName) return false;
  const filePath = path.join(saveDir, `${safeName}.json`);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return true;
  }
  return false;
});

ipcMain.handle('get-save-path', () => saveDir);

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 720,
    title: 'Second Life: Grounded Open-World Simulator',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  Menu.setApplicationMenu(null);
  mainWin.loadFile(path.join(__dirname, 'launcher.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
