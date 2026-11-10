// Ritual desktop app: shows the app in a window, keeps running in the system tray when the
// window is closed (like WhatsApp Desktop), so check-in notifications still arrive.
// Everything stays on this computer:
// - Installed (the .exe): runs the bundled production server on 127.0.0.1, no project needed.
// - From the project folder (npm start): uses the local dev server on localhost:8080.
const { app, BrowserWindow, Tray, Menu, ipcMain, shell, screen } = require("electron");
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

function show() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 560,
    height: 760,
    useContentSize: true, // sizes below are the page area, without the title bar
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
  win.loadURL("data:text/html,<body style='font-family:Segoe UI;background:#f4efe6;color:#555;display:flex;align-items:center;justify-content:center;height:90vh'>Starting Ritual…</body>");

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

// Each page asks for its own size: the main page is compact, the add/edit page wider.
// Height follows the page's content, capped to the screen (the page scrolls past that).
ipcMain.on("ritual:fit", (e, width, height) => {
  if (!win || e.sender !== win.webContents || !Number.isFinite(width) || !Number.isFinite(height)) return;
  if (win.isMaximized() || win.isFullScreen()) return;
  const area = screen.getDisplayMatching(win.getBounds()).workArea;
  const frame = win.getSize()[1] - win.getContentSize()[1]; // title bar height
  const w = Math.round(Math.min(Math.max(width, 320), area.width));
  const h = Math.round(Math.min(Math.max(height, 200), area.height - frame));
  const [cw, ch] = win.getContentSize();
  if (cw === w && ch === h) return;
  win.setContentSize(w, h);
  // Keep the whole window on screen after growing.
  const b = win.getBounds();
  const x = Math.min(Math.max(b.x, area.x), area.x + area.width - b.width);
  const y = Math.min(Math.max(b.y, area.y), area.y + area.height - b.height);
  if (x !== b.x || y !== b.y) win.setPosition(x, y);
});

app.whenReady().then(async () => {
  // Lets Windows show this app's notifications (with its name) when it isn't installed.
  app.setAppUserModelId(PACKAGED ? APP_ID : process.execPath);
  createWindow();
  createTray();
  try {
    await ensureServer();
    await win.loadURL(`${APP_URL}/note`);
  } catch (e) {
    win.loadURL(`data:text/html,<body style='font-family:Segoe UI;padding:24px'>${encodeURIComponent(e.message)}</body>`);
    show();
  }
});

// Keep running in the tray when the window is closed.
app.on("window-all-closed", () => {});
app.on("before-quit", () => { quitting = true; });
app.on("will-quit", stopServer);
