const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');

if (process.platform === 'linux') {
  app.commandLine.appendSwitch('ozone-platform-hint', 'auto');
}

const isBetaMode = process.env.HOYO_BETA_MODE === '1';
if (isBetaMode) {
  app.setName('hoyo-build-hub-beta');
}

let mainWindow = null;
let httpServer = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function getBundleRoot() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'app.asar.unpacked', 'app-bundle');
  }
  if (process.env.HOYO_DEV_ROOT) {
    return process.env.HOYO_DEV_ROOT;
  }
  return path.join(__dirname, 'app-bundle');
}

async function startLocalBackend() {
  const bundleRoot = getBundleRoot();
  // Set data directory & app version BEFORE importing store.js / updater.js / index.js
  if (!process.env.HOYO_DATA_DIR) {
    process.env.HOYO_DATA_DIR = path.join(app.getPath('userData'), 'data');
  }
  if (!process.env.HOYO_SEED_CACHE) {
    process.env.HOYO_SEED_CACHE = path.join(bundleRoot, 'seed', 'synced-characters.json');
  }
  process.env.HOYO_APP_VERSION = app.getVersion();
  if (process.env.APPIMAGE) {
    process.env.HOYO_APPIMAGE = process.env.APPIMAGE;
  }

  const serverEntryUrl = pathToFileURL(path.join(bundleRoot, 'server', 'index.js')).href;

  const { startServer } = await import(serverEntryUrl);
  const started = await startServer(0, '127.0.0.1', {
    onRequestQuit: () => {
      if (httpServer) {
        try {
          httpServer.close();
        } catch {}
        httpServer = null;
      }
      app.quit();
    }
  });
  httpServer = started.server;
  return started.url;
}

function createWindow(appUrl) {
  Menu.setApplicationMenu(null);

  const win = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 980,
    minHeight: 680,
    title: isBetaMode ? 'HoYo Build Hub Beta' : 'HoYo Build Hub',
    backgroundColor: '#0b0e17',
    icon: path.join(__dirname, 'build', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.once('ready-to-show', () => {
    win.show();
  });

  // Open external links (Prydwen.gg, Enka, etc.) in user's default browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url && !url.startsWith(appUrl) && !url.startsWith('blob:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (url && !url.startsWith(appUrl) && !url.startsWith('blob:')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // Useful keyboard shortcuts (F5 / Ctrl+R reload, Ctrl+Q quit)
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F5' || (input.control && input.key.toLowerCase() === 'r')) {
      event.preventDefault();
      win.webContents.reload();
    } else if (input.control && input.key.toLowerCase() === 'q') {
      event.preventDefault();
      app.quit();
    }
  });

  win.on('closed', () => {
    mainWindow = null;
  });

  win.loadURL(appUrl);
  mainWindow = win;
}

app.whenReady().then(async () => {
  try {
    const appUrl = await startLocalBackend();
    createWindow(appUrl);
  } catch (err) {
    dialog.showErrorBox(
      'HoYo Build Hub — Startup Error',
      `Failed to start local backend:\n\n${err?.stack || err?.message || String(err)}`
    );
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (httpServer) {
    try {
      httpServer.close();
    } catch {}
    httpServer = null;
  }
  app.quit();
});
