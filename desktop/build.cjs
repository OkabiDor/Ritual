// Builds the Windows installer (desktop/dist/Ritual Setup <version>.exe):
// 1. a production build of the app that runs on plain Node (into ../.output), then
// 2. electron-builder packages Electron + that build into an NSIS installer.
const cp = require("child_process");
const path = require("path");

const root = path.resolve(__dirname, "..");
const run = (cmd, cwd, env = {}) => {
  console.log(`\n> ${cmd}`);
  cp.execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

// Lovable's config builds for Cloudflare by default; NITRO_PRESET picks a Node server instead.
run("npx vite build", root, { NITRO_PRESET: "node-server" });
run("npx electron-builder --win nsis", __dirname);
