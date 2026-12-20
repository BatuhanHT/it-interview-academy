'use strict';
// IT Interview Academy – Electron ana süreç. Sunucu aynı süreçte, yalnızca 127.0.0.1'de ve rastgele portta çalışır.
const { app, BrowserWindow, shell, Menu, safeStorage } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) { app.quit(); } else {
  let win = null, origin = null;
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

  async function boot() {
    process.env.IIA_DATA_DIR = path.join(app.getPath('userData'), 'data');
    const { start } = require('./server');
    const hooks = safeStorage.isEncryptionAvailable() ? {
      encrypt: s => safeStorage.encryptString(s).toString('base64'),
      decrypt: s => safeStorage.decryptString(Buffer.from(s, 'base64')),
    } : undefined;
    const port = await start({ port: 0, host: '127.0.0.1', hooks });
    origin = `http://127.0.0.1:${port}`;

    win = new BrowserWindow({
      width: 1280, height: 860, minWidth: 900, minHeight: 600,
      backgroundColor: '#09090b', title: 'IT Interview Academy', autoHideMenuBar: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
    });
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(origin)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
    win.on('closed', () => { win = null; });
    await win.loadURL(origin + '/');
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Uygulama', submenu: [{ role: 'reload', label: 'Yenile' }, { role: 'toggleDevTools', label: 'Geliştirici araçları' }, { type: 'separator' }, { role: 'quit', label: 'Çık' }] },
    { label: 'Düzen', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'Görünüm', submenu: [{ role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }, { role: 'togglefullscreen' }] },
  ]));
  app.whenReady().then(boot).catch(err => { console.error(err); app.exit(1); });
  app.on('window-all-closed', () => app.quit());
}
