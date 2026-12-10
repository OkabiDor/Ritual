# Ritual desktop app

Runs Ritual in its own window and keeps it running in the system tray after you close
the window, so check-in notifications still arrive (like WhatsApp Desktop).

- **X** hides the window; Ritual keeps running in the tray (the hidden-icons area by the clock).
- **Tray icon:** click to open. Right-click for *Start with Windows* and *Quit Ritual*.
- **Notifications** are normal Windows notifications; clicking one brings the window back.
- **Sync with the Android app** over your Wi-Fi (off until you turn it on, on the page with **+**
  under *Sync*). It then listens on port 48614 on your local network, protected by a 6-digit
  code. If Windows asks whether Ritual may use the network, allow it on private networks.
- Nothing connects to the internet: everything stays on this computer, and on your phone if you sync.

## Installer (.exe)

```powershell
cd desktop
npm install      # first time only
npm run dist
```

This makes `desktop/dist/Ritual Setup <version>.exe`. Run it to install Ritual with a
Desktop and Start menu shortcut. The installed app needs no project folder: it carries its
own copy of the app and serves it on `127.0.0.1:48613` (this computer only).

After changing the app, run `npm run dist` again and reinstall. Saved habits are kept.

## Running from the project folder

```powershell
powershell -ExecutionPolicy Bypass -File desktop\install.ps1
```

This adds a Start menu shortcut that runs the app from the project, using the dev server on
`localhost:8080` (started automatically if it isn't running).

## Notes

- Each way of running Ritual (installed app, project shortcut, browser, VS Code preview) keeps
  its own saved data.
- The installer isn't signed, so Windows may show "Windows protected your PC" the first time.
  Click **More info → Run anyway**.
