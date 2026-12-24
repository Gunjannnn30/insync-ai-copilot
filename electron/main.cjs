const { app, BrowserWindow, globalShortcut } = require('electron');
const path = require('node:path');

let mainWindow = null;
let isAlwaysOnTop = true;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 920,
    minHeight: 620,
    backgroundColor: '#090B0F',
    titleBarStyle: 'hiddenInset',
    autoHideMenuBar: true,
    alwaysOnTop: isAlwaysOnTop,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Keep the window above other desktop apps when enabled (toggle with Ctrl/Cmd + Shift + T)
  mainWindow.setAlwaysOnTop(isAlwaysOnTop, 'floating');

  // Best-effort OS-level content protection so screen-share tools can exclude this window.
  // Visibility varies by OS compositor and meeting client.
  mainWindow.setContentProtection(true);

  const distIndex = path.join(__dirname, '..', 'dist', 'index.html');
  mainWindow.loadFile(distIndex);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  globalShortcut.register('CommandOrControl+Shift+I', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (!mainWindow) return;
    isAlwaysOnTop = !isAlwaysOnTop;
    mainWindow.setAlwaysOnTop(isAlwaysOnTop, 'floating');
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
