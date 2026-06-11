const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  openFolder: () => ipcRenderer.invoke("open-folder"),
  readFolder: (folderPath) => ipcRenderer.invoke("read-folder", folderPath),
});
