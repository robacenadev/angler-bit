const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const SAVE_PATH = path.join(app.getPath('userData'), 'savegame.json');
const WINDOW_STATE_PATH = path.join(app.getPath('userData'), 'window-state.json');

const DEFAULT_SIZE = { width: 380, height: 540 };

let mainWindow;

function loadWindowState() {
  try {
    const raw = fs.readFileSync(WINDOW_STATE_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    // No saved state yet — center it on the primary display by default
    const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;
    return {
      ...DEFAULT_SIZE,
      x: Math.round(sw - DEFAULT_SIZE.width - 40),
      y: Math.round(sh - DEFAULT_SIZE.height - 40),
    };
  }
}

function saveWindowState() {
  if (!mainWindow) return;
  const bounds = mainWindow.getBounds();
  try {
    fs.writeFileSync(WINDOW_STATE_PATH, JSON.stringify(bounds));
  } catch (err) {
    console.error('Failed to save window state:', err);
  }
}

function createWindow() {
  const state = loadWindowState();

  mainWindow = new BrowserWindow({
    width: state.width,
    height: state.height,
    x: state.x,
    y: state.y,
    minWidth: 300,
    minHeight: 420,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false, // keep it in the taskbar so it's easy to find/restore
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
 // mainWindow.webContents.openDevTools({ mode: 'detach' });

  // Persist position/size whenever the window moves or resizes
  mainWindow.on('moved', saveWindowState);
  mainWindow.on('resized', saveWindowState);
  mainWindow.on('close', saveWindowState);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

// --- Save/Load game data ---
ipcMain.handle('save-game', (_event, data) => {
  try {
    fs.writeFileSync(SAVE_PATH, JSON.stringify(data, null, 2));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});

ipcMain.handle('load-game', () => {
  try {
    const raw = fs.readFileSync(SAVE_PATH, 'utf-8');
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return { ok: false, data: null };
  }
});

// --- Window controls invoked from the renderer (custom title bar) ---
ipcMain.on('window-minimize', () => mainWindow && mainWindow.minimize());
ipcMain.on('window-close', () => mainWindow && mainWindow.close());
