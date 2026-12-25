// Janela própria (Electron). Opcional: npm install --no-save electron && npm run janela
const { app, BrowserWindow, shell } = require('electron');
app.whenReady().then(async () => {
  const { criarServidor } = await import('../servidor.mjs');
  const s = criarServidor();
  await new Promise((ok, erro) => s.once('error', erro).listen(0, '127.0.0.1', ok));
  const casa = `http://127.0.0.1:${s.address().port}`;
  const j = new BrowserWindow({ width: 1280, height: 760, backgroundColor: '#04070b', autoHideMenuBar: true, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  const nossa = (u) => { try { return new URL(u).origin === casa; } catch { return false; } };
  j.webContents.session.setPermissionRequestHandler((wc, tipo, ok) => ok(tipo === 'media' && nossa(wc.getURL())));
  j.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  j.webContents.on('will-navigate', (e, url) => { if (!nossa(url)) e.preventDefault(); });
  await j.loadURL(casa);
}).catch((e) => { console.error('Não abriu:', e.message); app.exit(1); });
app.on('window-all-closed', () => app.quit());
