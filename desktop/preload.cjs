// Gives the page two safe calls: bring the desktop window back (used when a notification is
// clicked), and fit the window to the page's size.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ritualDesktop", {
  show: () => ipcRenderer.send("ritual:show"),
  fit: (width, height) => ipcRenderer.send("ritual:fit", Number(width), Number(height)),
});
