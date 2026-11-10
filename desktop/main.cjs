// Ritual desktop app: shows the app in a window, keeps running in the system tray when the
// window is closed (like WhatsApp Desktop), so check-in notifications still arrive.
// Everything stays on this computer:
// - Installed (the .exe): runs the bundled production server on 127.0.0.1, no project needed.
// - From the project folder (npm start): uses the local dev server on localhost:8080.
const { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, Notification } = require("electron");
const path = require("path");
const http = require("http");
const cp = require("child_process");

const PACKAGED = app.isPackaged;
const APP_ID = "com.ritual.habits"; // must match "appId" in package.json (Windows uses it for notifications)
// Dev: the project folder, with the usual "C:\" drive letter (Vite treats "c:\" as different files).
const ROOT = path.resolve(__dirname, "..").replace(/^([a-z]):/, (_, d) => d.toUpperCase() + ":");
// A fixed port keeps saved habits in the same place between runs (storage is tied to the address).
const PORT = PACKAGED ? 48613 : 8080;
const APP_URL = PACKAGED ? `http://127.0.0.1:${PORT}` : `http://localhost:${PORT}`;
const ICON = PACKAGED ? path.join(process.resourcesPath, "icon.ico") : path.join(ROOT, "public", "favicon.ico");
const LOGIN_ARGS = PACKAGED ? ["--hidden"] : [app.getAppPath(), "--hidden"];
const START_HIDDEN = process.argv.includes("--hidden"); // used when starting with Windows

let win = null;
let tray = null;
let server = null; // dev server we started (if one wasn't already running)
let quitting = false;

// Only one copy: opening it again just shows the existing window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => show());
}

function isUp() {
  return new Promise((resolve) => {
    const req = http.get(APP_URL, { timeout: 1500 }, (res) => { res.resume(); resolve(true); });
    req.on("error", () => resolve(false));
    req.on("timeout", () => { req.destroy(); resolve(false); });
  });
}

async function ensureServer() {
  if (await isUp()) return;
  if (PACKAGED) {
    // The bundled production server (built with NITRO_PRESET=node-server), run by Electron as Node.
    const entry = path.join(process.resourcesPath, "app-server", "server", "index.mjs");
    server = cp.spawn(process.execPath, [entry], {
      env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", HOST: "127.0.0.1", PORT: String(PORT) },
      windowsHide: true,
      stdio: "ignore",
    });
  } else {
    server = cp.spawn(`npx vite dev --port ${PORT} --strictPort`, { cwd: ROOT, shell: true, windowsHide: true, stdio: "ignore" });
  }
  for (let i = 0; i < 90; i++) {
    if (await isUp()) return;
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(PACKAGED
    ? `Ritual could not start its local server on port ${PORT}. Another program may be using that port.`
    : "The app server did not start. Run `npm run dev` in the project folder to see why.");
}

function stopServer() {
  if (!server || server.exitCode !== null) return;
  if (process.platform === "win32") cp.spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { windowsHide: true });
  else server.kill("SIGTERM");
}

// The window, unless it's gone (it's destroyed while quitting).
const live = () => (win && !win.isDestroyed() ? win : null);

function show() {
  if (!live()) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 560,
    height: 760,
    useContentSize: true,
    frame: false, // no title bar, like a sticky note; the page shows its own bar when hovered at the top
    show: !START_HIDDEN,
    title: "Ritual",
    icon: ICON,
    autoHideMenuBar: true,
    backgroundColor: "#f4efe6",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      backgroundThrottling: false, // keep the check-in timer running while hidden
    },
  });
  win.loadURL("data:text/html,<body style='-webkit-app-region:drag;font-family:Segoe UI;background:#f4efe6;color:#555;display:flex;align-items:center;justify-content:center;height:90vh'>Starting Ritual…</body>");
  win.webContents.on("did-finish-load", () => { atTop = false; });
  win.on("closed", () => { win = null; });

  // X hides to the tray instead of quitting.
  win.on("close", (e) => {
    if (!quitting) {
      e.preventDefault();
      win.hide();
    }
  });
  // Links that leave the app open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(APP_URL)) shell.openExternal(url);
    return { action: "deny" };
  });
}

function startsWithWindows() {
  return app.getLoginItemSettings({ path: process.execPath, args: LOGIN_ARGS }).openAtLogin;
}

function createTray() {
  tray = new Tray(ICON);
  tray.setToolTip("Ritual");
  const menu = () =>
    Menu.buildFromTemplate([
      { label: "Open Ritual", click: show },
      { type: "separator" },
      {
        label: "Start with Windows",
        type: "checkbox",
        checked: startsWithWindows(),
        click: (item) => {
          app.setLoginItemSettings({ openAtLogin: item.checked, path: process.execPath, args: LOGIN_ARGS });
          tray.setContextMenu(menu());
        },
      },
      { type: "separator" },
      { label: "Quit Ritual", click: () => { quitting = true; app.quit(); } },
    ]);
  tray.setContextMenu(menu());
  tray.on("click", show);
}

ipcMain.on("ritual:show", show);

// Frameless window: the page's own bar asks for these.
ipcMain.on("ritual:window", (e, action) => {
  if (!live() || e.sender !== win.webContents) return;
  if (action === "minimize") win.minimize();
  else if (action === "maximize") win.isMaximized() ? win.unmaximize() : win.maximize();
  else if (action === "close") win.close(); // hides to the tray
});

// Tells the page when the mouse is at the top edge, so it can show its bar. Done here because
// a frameless window's drag area doesn't report the mouse to the page.
let atTop = false;
const hoverTimer = setInterval(() => {
  if (quitting || !live() || !win.isVisible() || win.isMinimized()) return;
  const c = screen.getCursorScreenPoint();
  const b = win.getContentBounds();
  const inside = c.x >= b.x && c.x < b.x + b.width && c.y >= b.y && c.y < b.y + b.height;
  const y = c.y - b.y;
  const next = inside && (atTop ? y < 44 : y < 8); // appear at the very top, stay while over the bar
  if (next !== atTop) {
    atTop = next;
    win.webContents.send("ritual:top-hover", next);
  }
}, 100);

// Check-in notifications come from here as real Windows notifications, so they don't depend on
// the page's notification permission. They stay until dismissed; clicking one opens Ritual.
const shown = new Set(); // keeps each notification alive until it's clicked or closed
ipcMain.on("ritual:notify", (e, title, body) => {
  if (!live() || e.sender !== win.webContents || !Notification.isSupported()) return;
  const n = new Notification({ title: String(title).slice(0, 200), body: String(body).slice(0, 300), icon: ICON, timeoutType: "never" });
  const done = () => shown.delete(n);
  n.on("click", () => { done(); show(); });
  n.on("close", done);
  n.on("failed", done);
  shown.add(n);
  n.show();
});

// Each page asks for its own size: the main page is compact, the add/edit page wider.
// The window grows from where it is: its top-left corner stays put and the height runs down
// to the bottom of the screen at most (the page scrolls past that). It only moves when it
// would otherwise be cut off at the right, or have less than MIN_ROOM to grow into below.
const MIN_ROOM = 400;
ipcMain.on("ritual:fit", (e, width, height) => {
  if (!live() || e.sender !== win.webContents || !Number.isFinite(width) || !Number.isFinite(height)) return;
  if (win.isMaximized() || win.isFullScreen()) return;
  const area = screen.getDisplayMatching(win.getBounds()).workArea;
  const frame = win.getSize()[1] - win.getContentSize()[1]; // title bar height (0 when frameless)
  const b = win.getBounds();
  const w = Math.round(Math.min(Math.max(width, 320), area.width));
  const want = Math.round(Math.min(Math.max(height, 200), area.height - frame));
  const room = area.y + area.height - b.y - frame; // space from the window's top to the screen bottom
  const h = Math.min(want, Math.max(room, Math.min(want, MIN_ROOM)));
  const x = Math.min(Math.max(b.x, area.x), area.x + area.width - w);
  const y = Math.min(Math.max(b.y, area.y), area.y + area.height - h - frame);
  const [cw, ch] = win.getContentSize();
  if (cw === w && ch === h && x === b.x && y === b.y) return;
  win.setContentSize(w, h);
  if (x !== b.x || y !== b.y) win.setPosition(x, y);
});

app.whenReady().then(async () => {
  // Lets Windows show this app's notifications (with its name) when it isn't installed.
  app.setAppUserModelId(PACKAGED ? APP_ID : process.execPath);
  createWindow();
  createTray();
  try {
    await ensureServer();
    if (live()) await win.loadURL(`${APP_URL}/note`);
  } catch (e) {
    if (!live()) return; // quit while starting
    win.loadURL(`data:text/html,<body style='-webkit-app-region:drag;font-family:Segoe UI;padding:24px'>${encodeURIComponent(e.message)}</body>`);
    show();
  }
});

// Keep running in the tray when the window is closed.
app.on("window-all-closed", () => {});
app.on("before-quit", () => { quitting = true; clearInterval(hoverTimer); });
app.on("will-quit", stopServer);
