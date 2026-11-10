// Habit Ping Preview: shows the app in a VS Code panel and starts the dev server on demand.
const vscode = require("vscode");
const cp = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");

const URL_RE = /https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+/;
// eslint-disable-next-line no-control-regex
const ANSI_RE = /\x1b\[[0-9;]*m/g;

let panel;
let server; // child process we started
let serverUrl; // URL the app is served on
let output;
let statusItem;

function cfg(key) {
  return vscode.workspace.getConfiguration("habitPreview").get(key);
}

function root() {
  const f = vscode.workspace.workspaceFolders;
  if (!f || !f.length) return undefined;
  // VS Code reports "c:\..." on Windows; the app's config builds paths from the working folder,
  // so use the usual "C:\..." to avoid Vite treating the same file as two different files.
  return f[0].uri.fsPath.replace(/^([a-z]):/, (_, d) => d.toUpperCase() + ":");
}

function isUp(url) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 1500 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

function run(cmd, cwd, onLine) {
  output.appendLine(`> ${cmd}`);
  const child = cp.spawn(cmd, { cwd, shell: true, env: { ...process.env, FORCE_COLOR: "0" } });
  const handle = (buf) => {
    const text = buf.toString().replace(ANSI_RE, "");
    output.append(text);
    if (onLine) text.split(/\r?\n/).forEach(onLine);
  };
  child.stdout.on("data", handle);
  child.stderr.on("data", handle);
  return child;
}

function killTree(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform === "win32") {
    cp.spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
  } else {
    child.kill("SIGTERM");
  }
}

async function ensureServer() {
  if (serverUrl && (await isUp(serverUrl))) return serverUrl;

  const configured = cfg("url");
  if (await isUp(configured)) {
    serverUrl = configured;
    setStatus("running");
    return serverUrl;
  }

  const cwd = root();
  if (!cwd) throw new Error("Open the project folder first.");

  if (!fs.existsSync(path.join(cwd, "node_modules"))) {
    setStatus("installing");
    post({ type: "status", text: "Installing dependencies (first run only)…" });
    await new Promise((resolve, reject) => {
      const p = run(cfg("installCommand"), cwd);
      p.on("exit", (code) =>
        code === 0
          ? resolve()
          : reject(new Error("Install failed. See the 'Habit Ping Preview' output.")),
      );
    });
  }

  setStatus("starting");
  post({ type: "status", text: "Starting dev server…" });
  return new Promise((resolve, reject) => {
    let done = false;
    server = run(cfg("devCommand"), cwd, (line) => {
      const m = !done && line.match(URL_RE);
      if (m) {
        done = true;
        serverUrl = m[0];
        setStatus("running");
        resolve(serverUrl);
      }
    });
    server.on("exit", (code) => {
      server = undefined;
      serverUrl = undefined;
      setStatus("stopped");
      if (!done)
        reject(new Error(`Dev server exited (code ${code}). See the 'Habit Ping Preview' output.`));
    });
  });
}

function post(msg) {
  if (panel) panel.webview.postMessage(msg);
}

function setStatus(state) {
  const icons = {
    running: "$(vm-running)",
    starting: "$(sync~spin)",
    installing: "$(sync~spin)",
    stopped: "$(vm-outline)",
  };
  statusItem.text = `${icons[state] || ""} Habit Ping`;
  statusItem.tooltip =
    state === "running" ? `Preview running at ${serverUrl}` : `Preview: ${state} (click to open)`;
  statusItem.show();
}

async function openPreview() {
  if (panel) {
    panel.reveal(vscode.ViewColumn.Beside);
  } else {
    panel = vscode.window.createWebviewPanel(
      "habitPreview",
      "Habit Ping Preview",
      vscode.ViewColumn.Beside,
      { enableScripts: true, retainContextWhenHidden: true },
    );
    panel.webview.html = html();
    panel.onDidDispose(() => (panel = undefined));
    panel.webview.onDidReceiveMessage((msg) => {
      if (msg.type === "external" && serverUrl)
        vscode.env.openExternal(vscode.Uri.parse(serverUrl.replace(/\/$/, "") + (cfg("path") || "/")));
      if (msg.type === "restart") restart();
      if (msg.type === "logs") output.show(true);
    });
  }
  await load();
}

async function load() {
  try {
    const url = (await ensureServer()).replace(/\/$/, "") + (cfg("path") || "/");
    const ext = await vscode.env.asExternalUri(vscode.Uri.parse(url));
    post({ type: "load", url: ext.toString(true) });
  } catch (e) {
    post({ type: "error", text: e.message });
  }
}

async function restart() {
  killTree(server);
  server = undefined;
  serverUrl = undefined;
  await new Promise((r) => setTimeout(r, 800));
  if (panel) await load();
  else await ensureServer().catch((e) => vscode.window.showErrorMessage(e.message));
}

function html() {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src http: https:; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
<style>
  html, body { margin: 0; padding: 0; height: 100%; display: flex; flex-direction: column; background: var(--vscode-editor-background); color: var(--vscode-foreground); font-family: var(--vscode-font-family); }
  .bar { display: flex; gap: 6px; align-items: center; padding: 4px 8px; border-bottom: 1px solid var(--vscode-panel-border); font-size: 12px; }
  .bar span { flex: 1; opacity: .7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  button { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); border: 0; padding: 3px 8px; cursor: pointer; border-radius: 2px; }
  button:hover { background: var(--vscode-button-secondaryHoverBackground); }
  iframe { flex: 1; border: 0; width: 100%; background: #fff; display: none; }
  #msg { flex: 1; display: flex; align-items: center; justify-content: center; opacity: .8; padding: 16px; text-align: center; }
</style></head>
<body>
  <div class="bar">
    <span id="addr">Waiting for dev server…</span>
    <button id="reload" title="Reload page">Reload</button>
    <button id="restart" title="Restart dev server">Restart</button>
    <button id="logs" title="Show server output">Logs</button>
    <button id="ext" title="Open in browser">Browser</button>
  </div>
  <div id="msg">Starting…</div>
  <iframe id="app" allow="clipboard-read; clipboard-write; notifications"></iframe>
<script>
  const vscode = acquireVsCodeApi();
  const frame = document.getElementById('app'), msg = document.getElementById('msg'), addr = document.getElementById('addr');
  let url;
  function show(text) { msg.textContent = text; msg.style.display = 'flex'; frame.style.display = 'none'; }
  document.getElementById('reload').onclick = () => { if (url) frame.src = url + (url.includes('?') ? '&' : '?') + '_r=' + Date.now(); };
  document.getElementById('restart').onclick = () => { show('Restarting dev server…'); vscode.postMessage({ type: 'restart' }); };
  document.getElementById('logs').onclick = () => vscode.postMessage({ type: 'logs' });
  document.getElementById('ext').onclick = () => vscode.postMessage({ type: 'external' });
  window.addEventListener('message', (e) => {
    const m = e.data;
    if (m.type === 'status') { show(m.text); addr.textContent = m.text; }
    if (m.type === 'error') { show('⚠ ' + m.text); addr.textContent = 'Error'; }
    if (m.type === 'load') { url = m.url; addr.textContent = url; frame.src = url; frame.style.display = 'block'; msg.style.display = 'none'; }
  });
</script>
</body></html>`;
}

function activate(context) {
  output = vscode.window.createOutputChannel("Habit Ping Preview");
  statusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  statusItem.command = "habitPreview.open";
  setStatus("stopped");

  context.subscriptions.push(
    output,
    statusItem,
    vscode.commands.registerCommand("habitPreview.open", openPreview),
    vscode.commands.registerCommand("habitPreview.restart", restart),
    vscode.commands.registerCommand("habitPreview.stop", () => killTree(server)),
    { dispose: () => killTree(server) },
  );

  if (cfg("openOnStartup")) openPreview();
}

function deactivate() {
  killTree(server);
}

module.exports = { activate, deactivate };
