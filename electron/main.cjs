const { app, BrowserWindow, globalShortcut, ipcMain, session } = require('electron');
const path = require('node:path');

let mainWindow = null;
let overlayWindow = null;
let isAlwaysOnTop = true;

const ALLOWED_PERMISSIONS = new Set(['media', 'display-capture', 'clipboard-sanitized-write']);

function configurePermissions() {
  const defaultSession = session.defaultSession;
  defaultSession.setPermissionCheckHandler((_wc, permission) => {
    return ALLOWED_PERMISSIONS.has(permission);
  });
  defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(ALLOWED_PERMISSIONS.has(permission));
  });
}

function createOverlayWindow() {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.show();
    overlayWindow.focus();
    return overlayWindow;
  }

  overlayWindow = new BrowserWindow({
    width: 390,
    height: 480,
    minWidth: 300,
    minHeight: 220,
    backgroundColor: '#0E1016',
    autoHideMenuBar: true,
    alwaysOnTop: isAlwaysOnTop,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Stay above other apps (toggleable with Ctrl/Cmd + Shift + T)
  overlayWindow.setAlwaysOnTop(isAlwaysOnTop, 'floating');
  // Best-effort OS screen-share exclusion (varies by OS compositor & meeting app)
  overlayWindow.setContentProtection(true);

  const distIndex = path.join(__dirname, '..', 'dist', 'index.html');
  overlayWindow.loadFile(distIndex, { search: 'demo=1&overlayWindow=1', hash: 'studio' });

  overlayWindow.on('closed', () => {
    overlayWindow = null;
  });

  return overlayWindow;
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 920,
    minHeight: 620,
    backgroundColor: '#090B0F',
    titleBarStyle: 'hiddenInset',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.setContentProtection(true);

  const distIndex = path.join(__dirname, '..', 'dist', 'index.html');
  mainWindow.loadFile(distIndex);

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.close();
    }
  });
}

ipcMain.handle('insync:toggle-overlay', () => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    if (overlayWindow.isVisible()) {
      overlayWindow.hide();
      return false;
    }
    overlayWindow.show();
    overlayWindow.focus();
    return true;
  }
  createOverlayWindow();
  return true;
});

ipcMain.handle('insync:is-overlay-open', () => {
  return Boolean(overlayWindow && !overlayWindow.isDestroyed() && overlayWindow.isVisible());
});

ipcMain.handle('insync:toggle-always-on-top', () => {
  isAlwaysOnTop = !isAlwaysOnTop;
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.setAlwaysOnTop(isAlwaysOnTop, 'floating');
  }
  return isAlwaysOnTop;
});

app.whenReady().then(() => {
  configurePermissions();
  createMainWindow();

  globalShortcut.register('CommandOrControl+Shift+I', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) mainWindow.hide();
    else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  globalShortcut.register('CommandOrControl+Shift+O', () => {
    if (overlayWindow && !overlayWindow.isDestroyed() && overlayWindow.isVisible()) {
      overlayWindow.hide();
    } else {
      createOverlayWindow();
    }
  });

  globalShortcut.register('CommandOrControl+Shift+T', () => {
    isAlwaysOnTop = !isAlwaysOnTop;
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.setAlwaysOnTop(isAlwaysOnTop, 'floating');
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
