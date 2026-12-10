// Gives the page a few safe calls: bring the desktop window back, fit the window to the page,
// show a check-in notification, the window buttons for its own (hover) title bar, and sync
// with the Android app (turn it on/off, and answer the phone's requests with merged data).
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
  sync: {
    get: () => ipcRenderer.invoke("ritual:sync-get"),
    set: (enabled) => ipcRenderer.invoke("ritual:sync-set", Boolean(enabled)),
    newCode: () => ipcRenderer.invoke("ritual:sync-new-code"),
    onState: (cb) => {
      const listener = (_e, state) => cb(state);
      ipcRenderer.on("ritual:sync-state", listener);
      return () => ipcRenderer.removeListener("ritual:sync-state", listener);
    },
    onRequest: (handler) => {
      const listener = async (_e, id, data) => {
        try {
          ipcRenderer.send("ritual:sync-response", id, true, await handler(data));
        } catch (err) {
          ipcRenderer.send("ritual:sync-response", id, false, String((err && err.message) || err));
        }
      };
      ipcRenderer.on("ritual:sync-request", listener);
      return () => ipcRenderer.removeListener("ritual:sync-request", listener);
    },
  },
});
