// Gives the page a few safe calls: bring the desktop window back, fit the window to the page,
// show a check-in notification, and the window buttons for its own (hover) title bar.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ritualDesktop", {
  show: () => ipcRenderer.send("ritual:show"),
  fit: (width, height) => ipcRenderer.send("ritual:fit", Number(width), Number(height)),
  notify: (title, body) => ipcRenderer.send("ritual:notify", String(title), String(body)),
  window: (action) => ipcRenderer.send("ritual:window", String(action)),
  onTopHover: (cb) => {
    const listener = (_e, atTop) => cb(Boolean(atTop));
    ipcRenderer.on("ritual:top-hover", listener);
    return () => ipcRenderer.removeListener("ritual:top-hover", listener);
  },
});
