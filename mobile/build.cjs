// Builds the Android app (mobile/dist/Ritual-<version>.apk):
// 1. a static build of the web app (RITUAL_TARGET=android, see ../vite.config.ts) into www/,
// 2. copies it into the Android project (npx cap sync), and
// 3. Gradle builds the APK, with the widget and notification code in android/app/src/main/java.
const cp = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.resolve(__dirname, "..");
const android = path.join(__dirname, "android");
const { version } = require("./package.json");
const run = (cmd, cwd, env = {}) => {
  console.log(`\n> ${cmd}`);
  cp.execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

// The Android SDK: ANDROID_HOME, or where Android Studio / the command-line tools put it.
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT ||
  (process.platform === "win32" ? path.join(process.env.LOCALAPPDATA || "", "Android", "Sdk") : path.join(os.homedir(), "Android", "Sdk"));
if (!fs.existsSync(path.join(sdk, "platforms"))) {
  console.error(`Android SDK not found at ${sdk}. Install it (see mobile/README.md) or set ANDROID_HOME.`);
  process.exit(1);
}
// Gradle reads forward slashes on every platform, so no escaping is needed.
fs.writeFileSync(path.join(android, "local.properties"), "sdk.dir=" + sdk.split(path.sep).join("/") + "\n");

// 1. Static web app.
fs.rmSync(path.join(root, "dist"), { recursive: true, force: true });
run("npx vite build", root, { RITUAL_TARGET: "android" });
const www = path.join(__dirname, "www");
fs.rmSync(www, { recursive: true, force: true });
fs.cpSync(path.join(root, "dist", "client"), www, { recursive: true });
if (!fs.existsSync(path.join(www, "index.html"))) throw new Error("The web build has no index.html (SPA shell).");

// 2 + 3. Android project and APK.
run("npx cap sync android", __dirname);
const gradlew = path.join(android, process.platform === "win32" ? "gradlew.bat" : "gradlew");
run(`"${gradlew}" assembleDebug`, android, { ANDROID_HOME: sdk });

const out = path.join(__dirname, "dist");
fs.mkdirSync(out, { recursive: true });
const apk = path.join(out, `Ritual-${version}.apk`);
fs.copyFileSync(path.join(android, "app", "build", "outputs", "apk", "debug", "app-debug.apk"), apk);
console.log(`\nDone: ${apk}`);
