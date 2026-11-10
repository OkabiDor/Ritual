// Gives the page one safe call: bring the desktop window back (used when a notification is clicked).
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ritualDesktop", {
  show: () => ipcRenderer.send("ritual:show"),
});
