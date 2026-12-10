// Ritual desktop app: shows the app in a window, keeps running in the system tray when the
// window is closed (like WhatsApp Desktop), so check-in notifications still arrive.
// Everything stays on this computer:
// - Installed (the .exe): runs the bundled production server on 127.0.0.1, no project needed.
// - From the project folder (npm start): uses the local dev server on localhost:8080.
const { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen, Notification } = require("electron");
const path = require("path");
const http = require("http");
const cp = require("child_process");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");
const dgram = require("dgram");
const { createSyncGuard } = require("./sync-guard.cjs");

const PACKAGED = app.isPackaged;
// For testing a separate copy (its own saved data, its own dev server). Not needed otherwise.
if (process.env.RITUAL_PROFILE) app.setPath("userData", path.resolve(process.env.RITUAL_PROFILE));
const APP_ID = "com.ritual.habits"; // must match "appId" in package.json (Windows uses it for notifications)
// Dev: the project folder, with the usual "C:\" drive letter (Vite treats "c:\" as different files).
const ROOT = path.resolve(__dirname, "..").replace(/^([a-z]):/, (_, d) => d.toUpperCase() + ":");
// A fixed port keeps saved habits in the same place between runs (storage is tied to the address).
const PORT = PACKAGED ? 48613 : Number(process.env.RITUAL_DEV_PORT) || 8080;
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

// ---- Sync with the Android app over the local Wi-Fi ----------------------------------------------
// Off until turned on in the app. Then the phone POSTs { code, data } to http://<this computer>:
// SYNC_PORT/sync; the page merges it with this computer's data (src/lib/sync.ts), saves it, and
// the merged data goes back to the phone. The pairing code keeps other devices on the network out.
const SYNC_PORT = 48614; // must match SYNC_PORT in src/lib/sync.ts
const SYNC_FILE = () => path.join(app.getPath("userData"), "sync.json");
const MAX_BODY = 20 * 1024 * 1024;
const newCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, "0");
let syncSettings = { enabled: false, code: newCode() };
let syncServer = null;
let syncError = "";
const guard = createSyncGuard(); // locks out an address after 5 wrong codes, for 5 minutes
const syncPending = new Map(); // request id -> { res, timer }
let syncId = 0;

function loadSyncSettings() {
  try {
    const s = JSON.parse(fs.readFileSync(SYNC_FILE(), "utf8"));
    if (typeof s.enabled === "boolean" && /^\d{6}$/.test(s.code)) syncSettings = { enabled: s.enabled, code: s.code };
  } catch { /* first run */ }
}
function saveSyncSettings() {
  try { fs.writeFileSync(SYNC_FILE(), JSON.stringify(syncSettings)); } catch { /* read-only profile */ }
}

/**
 * The address of the network connection this computer uses by default (normally the Wi-Fi or
 * Ethernet the phone is on, not a VirtualBox/WSL adapter). A UDP "connect" sends nothing: it only
 * asks Windows which local address it would use. Resolves "" when offline.
 */
function defaultAddress() {
  return new Promise((resolve) => {
    const s = dgram.createSocket("udp4");
    const done = (ip) => { try { s.close(); } catch { /* closed */ } resolve(ip); };
    s.on("error", () => done(""));
    s.connect(53, "192.0.2.1", () => { try { done(s.address().address); } catch { done(""); } }); // TEST-NET-1: never routed
  });
}

/** This computer's IPv4 addresses on the local network, the default connection's first. */
async function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254.")) out.push(a.address);
    }
  }
  const main = await defaultAddress();
  return out.sort((a, b) => (b === main) - (a === main));
}

async function syncState() {
  return { enabled: syncSettings.enabled, code: syncSettings.code, port: SYNC_PORT, addresses: await lanAddresses(), error: syncError || undefined };
}

function reply(res, status, body) {
  if (res.headersSent) return;
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function sameCode(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function handleSync(req, res) {
  if (req.method !== "POST" || req.url !== "/sync") return reply(res, 404, { error: "Not found" });
  const chunks = [];
  let size = 0;
  req.on("data", (c) => {
    size += c.length;
    if (size > MAX_BODY) { reply(res, 413, { error: "Too much data." }); req.destroy(); return; }
    chunks.push(c);
  });
  req.on("end", () => {
    if (res.headersSent) return;
    const addr = req.socket.remoteAddress || "?";
    const locked = guard.blocked(addr);
    if (locked) {
      const min = Math.ceil(locked / 60000);
      return reply(res, 429, { error: `Too many wrong codes from this device. Try again in ${min} min.` });
    }
    let msg;
    try { msg = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { return reply(res, 400, { error: "Bad request." }); }
    if (!msg || !sameCode(msg.code, syncSettings.code)) {
      // Counted per address, right away (parallel guesses count too); the reply is slowed down.
      // The code itself never changes here, so guessing can't unpair the real phone.
      guard.failed(addr);
      setTimeout(() => reply(res, 401, { error: "The code doesn't match." }), 1000);
      return;
    }
    guard.succeeded(addr);
    if (!live() || !win.webContents.getURL().startsWith(APP_URL)) {
      return reply(res, 503, { error: "Ritual on the computer is still starting. Try again in a moment." });
    }
    const id = ++syncId;
    const timer = setTimeout(() => {
      syncPending.delete(id);
      reply(res, 503, { error: "Ritual on the computer didn't answer. Open it there and try again." });
    }, 10000);
    syncPending.set(id, { res, timer });
    win.webContents.send("ritual:sync-request", id, msg.data);
  });
}

ipcMain.on("ritual:sync-response", (e, id, ok, data) => {
  if (!live() || e.sender !== win.webContents) return;
  const p = syncPending.get(id);
  if (!p) return;
  syncPending.delete(id);
  clearTimeout(p.timer);
  if (ok) reply(p.res, 200, { data });
  else reply(p.res, 400, { error: String(data || "The computer couldn't read the phone's data.") });
});

function startSync() {
  if (syncServer) return;
  syncError = "";
  const s = http.createServer(handleSync);
  s.on("error", (err) => {
    syncError = err.code === "EADDRINUSE"
      ? `Port ${SYNC_PORT} is used by another program, so the phone can't connect.`
      : `Couldn't start sync: ${err.message}`;
    if (syncServer === s) syncServer = null;
    sendSyncState();
  });
  // RITUAL_SYNC_HOST: for testing only (e.g. 127.0.0.1, which an Android emulator reaches as 10.0.2.2).
  s.listen(SYNC_PORT, process.env.RITUAL_SYNC_HOST || "0.0.0.0");
  syncServer = s;
}
function stopSync() {
  if (!syncServer) return;
  syncServer.close();
  syncServer = null;
  syncError = "";
}
async function sendSyncState() {
  const state = await syncState();
  if (live()) win.webContents.send("ritual:sync-state", state);
}

ipcMain.handle("ritual:sync-get", () => syncState());
ipcMain.handle("ritual:sync-set", (_e, enabled) => {
  syncSettings.enabled = Boolean(enabled);
  saveSyncSettings();
  if (syncSettings.enabled) startSync(); else stopSync();
  return new Promise((r) => setTimeout(r, 150)).then(syncState); // lets a listen error show
});
ipcMain.handle("ritual:sync-new-code", () => {
  syncSettings.code = newCode();
  saveSyncSettings();
  return syncState();
});

app.whenReady().then(async () => {
  loadSyncSettings();
  if (syncSettings.enabled) startSync();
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
app.on("before-quit", () => { quitting = true; clearInterval(hoverTimer); stopSync(); });
app.on("will-quit", stopServer);
