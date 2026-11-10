# Ritual desktop app

Runs Ritual in its own window and keeps it running in the system tray after you close
the window, so check-in notifications still arrive (like WhatsApp Desktop).

- **X** hides the window; Ritual keeps running in the tray (the hidden-icons area by the clock).
- **Tray icon:** click to open. Right-click for *Start with Windows* and *Quit Ritual*.
- **Notifications** are normal Windows notifications; clicking one brings the window back.
- Everything stays on this computer. The app is served by the local dev server on
  `localhost:8080`; if that isn't already running, Ritual starts it and stops it on quit.

## Setup

```powershell
powershell -ExecutionPolicy Bypass -File desktop\install.ps1
```

This installs Electron into `desktop/node_modules` (one-time download) and adds **Ritual**
to the Start menu. The main project's packages are untouched.

## Notes

- The desktop app keeps its own saved data, separate from a browser or the VS Code preview.
- It needs the project folder and its `node_modules` (run `npm install` in the project once).
