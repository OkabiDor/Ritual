// Puts the Ritual icon and name on Ritual.exe. electron-builder's own step for this needs a
// download that fails to unpack on Windows without admin rights, so it is turned off
// ("signAndEditExecutable": false) and done here with rcedit from electron-builder's cache.
// If rcedit isn't found the app still works; it just shows Electron's default icon.
const fs = require("fs");
const path = require("path");
const cp = require("child_process");

function findRcedit() {
  const cache = path.join(process.env.LOCALAPPDATA || "", "electron-builder", "Cache", "winCodeSign");
  if (!fs.existsSync(cache)) return null;
  for (const dir of fs.readdirSync(cache)) {
    const exe = path.join(cache, dir, "rcedit-x64.exe");
    if (fs.existsSync(exe)) return exe;
  }
  return null;
}

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== "win32") return;
  const rcedit = findRcedit();
  if (!rcedit) return console.warn("  • rcedit not found; Ritual.exe keeps the default icon");
  const exe = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const icon = path.resolve(__dirname, "..", "public", "favicon.ico");
  const version = context.packager.appInfo.version;
  cp.execFileSync(rcedit, [
    exe,
    "--set-icon", icon,
    "--set-version-string", "ProductName", "Ritual",
    "--set-version-string", "FileDescription", "Ritual",
    "--set-file-version", version,
    "--set-product-version", version,
  ]);
  console.log("  • set Ritual icon and name on", path.basename(exe));
};
