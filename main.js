// main.js - Electron entry point for the offline room-escape player (v1.0.0): ONE exe, LEVEL + SIGN.
//
//   neutralxe.exe -level     opens LEVEL        neutralxe.exe -sign    opens SIGN
//   neutralxe.exe            opens a small menu (click a game; F9 inside a game returns to the menu)
//
// WHY THE FAKE ADDRESS: the games contain a domain check - on any address other than the developer's site
// they render a black screen. So we intercept https://neutralxe.net/room/<game>/ INSIDE the app and answer
// every request from local folders. The game believes it runs on the real site; nothing touches the internet.
//
// WHY ONE SESSION PER GAME: saves live in browser storage. Each game gets its OWN storage session stored at
// SAVES\<game> next to the exe (session.fromPath), no matter whether it was started by flag or from the menu.
const { app, BrowserWindow, Menu, protocol, dialog, session } = require('electron');
const fs = require('fs');
const path = require('path');

// Graphics switches: ignore GPU blocklist, force WebGL, allow software fallback.
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-webgl');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');

const HOST = 'neutralxe.net';                       // host the games' domain check expects
const HOME = `https://${HOST}/`;                    // the in-app menu
const GAME_W = 800, GAME_H = 480;                   // fixed canvas size of the original pages

// Each game: folder (relative to this file) and the files that MUST exist to run it.
const GAMES = {
  level: { title: 'LEVEL', dir: path.join('games', 'level'),
           files: ['index.html', 'Web.loader.js', 'Web.framework.js', 'Web.wasm', 'Web.data'] },
  sign:  { title: 'SIGN',  dir: path.join('games', 'sign'),
           files: ['index.html', 'UnityLoader.js', 'Web.json', 'Web.wasm.framework.unityweb',
                   'Web.wasm.code.unityweb', 'Web.data.unityweb'] }
};
const gameDir = id => path.join(__dirname, GAMES[id].dir);
const missingFiles = id => GAMES[id].files.filter(f => !fs.existsSync(path.join(gameDir(id), f)));

// PORTABLE SAVES: the electron-builder portable launcher gives the exe's real folder in PORTABLE_EXECUTABLE_DIR
// (execPath would be a temp folder). Everything is kept in SAVES\ next to the exe. Must run before app is ready.
const portableDir = process.env.PORTABLE_EXECUTABLE_DIR ||
                    (app.isPackaged ? path.dirname(process.execPath) : __dirname);
const SAVES = path.join(portableDir, 'SAVES');
app.setPath('userData', path.join(SAVES, '_app'));   // Chromium's own bits (not the game saves)

const MIME = {            // MIME types matter: Unity streams the .wasm and needs application/wasm
  '.html': 'text/html', '.js': 'application/javascript', '.wasm': 'application/wasm',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css'
};

// Menu page, generated on the fly so it shows which games are ready.
function menuHtml() {
  const items = Object.keys(GAMES).map(id => {
    const miss = missingFiles(id);
    return miss.length
      ? `<div class="g off">${GAMES[id].title}<small>missing: ${miss.join(', ')}</small></div>`
      : `<a class="g" href="/room/${id}/play.html">${GAMES[id].title}</a>`;
  }).join('');
  return `<!doctype html><meta charset="utf-8"><title>Rooms</title><style>
    body{margin:0;height:100vh;background:#000;color:#ddd;font:20px sans-serif;display:flex;flex-direction:column;
         align-items:center;justify-content:center;gap:16px}
    .g{display:block;width:320px;padding:18px;text-align:center;background:#444;color:#fff;border-radius:10px;
       text-decoration:none;font-size:28px;letter-spacing:6px}
    a.g:hover{background:#666} .off{opacity:.5} small{display:block;font-size:12px;letter-spacing:0;margin-top:6px}
    p{font-size:13px;color:#888}</style>${items}<p>F9 = back to this menu &middot; F11 = fullscreen</p>`;
}

// Builds the https handler for ONE session. gameId = the only game it may serve (null = menu page only).
function makeHandler(gameId) {
  return function (req) {
    const url = new URL(req.url);
    if (url.hostname !== HOST) return new Response('Offline', { status: 404 });   // no internet, ever
    const m = decodeURIComponent(url.pathname).match(/^\/room\/([a-z]+)\/(.*)$/);
    if (!m || !GAMES[m[1]]) {
      if (gameId) return new Response('Not found', { status: 404 });
      return new Response(menuHtml(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    if (m[1] !== gameId) return new Response('Not found', { status: 404 });
    let name = m[2];
    if (name === '' || name === 'play.html') name = 'index.html';   // original page name
    const root = gameDir(gameId);
    const file = path.normalize(path.join(root, name));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
      return new Response('Not found', { status: 404 });            // also blocks path traversal
    // No Content-Encoding header: Unity decompresses .unityweb files itself.
    return new Response(fs.readFileSync(file), {
      headers: { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' }
    });
  };
}

// One storage session per game (and one for the menu), created once, kept in SAVES\<id>.
const sessions = {};
function sessionFor(id) {                       // id = 'level' | 'sign' | 'menu'
  if (!sessions[id]) {
    fs.mkdirSync(path.join(SAVES, id), { recursive: true });
    const ses = session.fromPath(path.join(SAVES, id));
    ses.protocol.handle('https', makeHandler(id === 'menu' ? null : id));
    sessions[id] = ses;
  }
  return sessions[id];
}

// Opens a fullscreen window for a game (or the menu) using that game's own session.
function openWindow(id) {
  const win = new BrowserWindow({
    width: 1000, height: 600, useContentSize: true,
    fullscreen: true,                           // start fullscreen (F11 toggles)
    backgroundColor: '#000000', autoHideMenuBar: true,
    title: id === 'menu' ? 'Room Escape' : GAMES[id].title,
    webPreferences: { session: sessionFor(id) }
  });
  const wc = win.webContents;

  // Scale the fixed 800x480 game to fit the window (also fullscreen) with page zoom; menu stays 1:1.
  const fit = () => {
    const [w, h] = win.getContentSize();
    wc.setZoomFactor(id === 'menu' ? 1 : Math.max(0.5, Math.min(w / GAME_W, h / GAME_H)));
  };
  win.on('resize', fit);
  wc.on('did-finish-load', fit);

  wc.on('before-input-event', (_e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());                  // fullscreen toggle
    if (input.key === 'F12') wc.toggleDevTools();                                     // debug console
    if (input.key === 'F9' && id !== 'menu') { openWindow('menu'); win.close(); }     // back to the menu
  });

  // Menu click on a game link: open that game in its own window/session, close the menu.
  if (id === 'menu') {
    wc.on('will-navigate', (e, url) => {
      const m = url.match(/\/room\/([a-z]+)\//);
      if (m && GAMES[m[1]]) { e.preventDefault(); openGame(m[1]); win.close(); }
    });
  }

  // Game console output goes to neutralxe-log.txt inside that game's SAVES folder.
  const logFile = path.join(SAVES, id, 'neutralxe-log.txt');
  fs.writeFileSync(logFile, '');
  wc.on('console-message', (_e, level, message) => fs.appendFileSync(logFile, `[${level}] ${message}\n`));

  win.loadURL(id === 'menu' ? HOME : `${HOME}room/${id}/play.html`);
  return win;
}

function openGame(id) {
  const miss = missingFiles(id);
  if (miss.length) {                            // chosen game is incomplete: say exactly what is missing
    dialog.showErrorBox(GAMES[id].title, 'Missing game files in ' + GAMES[id].dir + ': ' + miss.join(', '));
    return null;
  }
  return openWindow(id);
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);               // plain windows, no menu bar
  // Flags: -level / -sign (also --level / --sign). No flag, or -menu: the menu.
  const flag = process.argv.slice(1).map(a => a.toLowerCase().replace(/^--?/, '')).find(a => GAMES[a]);
  if (flag) { if (!openGame(flag)) openWindow('menu'); } else openWindow('menu');
});
app.on('window-all-closed', () => app.quit());
