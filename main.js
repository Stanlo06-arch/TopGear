const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const { autoUpdater } = require("electron-updater");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1500,
    height: 950,
    minWidth: 900,
    minHeight: 620,
    frame: false,
    transparent: true,
    resizable: true,
    backgroundColor: "#00000000",
    icon: path.join(__dirname, "assets", "topgear-rounded.ico"),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile("index.html");

  setupAutoUpdater(win);

  win.once("ready-to-show", () => win.show());
}

function setupAutoUpdater(win) {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on("update-available", async (info) => {
    const result = await dialog.showMessageBox(win, {
      type: "info",
      title: "Top Gear Update verfügbar",
      message: `Eine neue Version (${info.version}) ist verfügbar.`,
      detail: "Möchtest du das Update jetzt herunterladen?",
      buttons: ["Jetzt aktualisieren", "Später"],
      defaultId: 0,
      cancelId: 1
    });
    if (result.response === 0) autoUpdater.downloadUpdate().catch(() => {});
  });
  autoUpdater.on("update-downloaded", async () => {
    const result = await dialog.showMessageBox(win, {
      type: "info",
      title: "Update bereit",
      message: "Das Top Gear Update wurde heruntergeladen.",
      detail: "Jetzt neu starten und Update installieren?",
      buttons: ["Jetzt neu starten", "Später"],
      defaultId: 0,
      cancelId: 1
    });
    if (result.response === 0) autoUpdater.quitAndInstall();
  });
  setTimeout(() => autoUpdater.checkForUpdates().catch(() => {}), 4000);
}

app.whenReady().then(createWindow);

ipcMain.on("window-minimize", (event) => {
  BrowserWindow.fromWebContents(event.sender)?.minimize();
});

ipcMain.on("window-maximize", (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  win.isMaximized() ? win.unmaximize() : win.maximize();
});

ipcMain.on("window-close", (event) => {
  BrowserWindow.fromWebContents(event.sender)?.close();
});

ipcMain.handle("get-app-version", () => app.getVersion());

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
