import { app, BrowserWindow, ipcMain, screen } from 'electron'
import path from 'node:path'
import { x11Service } from './main/x11.service'
import { setupAuthIPCHandlers } from './main/auth.service'
import { sessionService, setupSessionIPCHandlers } from './main/session.service'

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.js
// │
const DIST = path.join(__dirname, '../dist')
const VITE_PUBLIC = app.isPackaged ? DIST : path.join(DIST, '../public')

process.env.DIST = DIST
process.env.VITE_PUBLIC = VITE_PUBLIC


let win: BrowserWindow | null

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date()).toLocaleString())
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(DIST, 'index.html'))
  }
}

// Initialize X11 service when app is ready
app.whenReady().then(async () => {
  // Initialize X11 service
  const x11Initialized = await x11Service.initialize();
  if (x11Initialized) {
    console.log('[Main] X11 service initialized successfully');
  } else {
    console.log('[Main] X11 service not available (not running on X11?)');
  }

  // Set up X11 IPC handlers
  setupX11IPCHandlers();
  
  // Set up Auth IPC handlers
  setupAuthIPCHandlers();

  // Set up Session IPC handlers
  setupSessionIPCHandlers();

  createWindow();
});

// IPC handlers for X11 operations
function setupX11IPCHandlers() {
  // Swallow a native X11 window
  ipcMain.handle('x11:swallow', async (event, targetXid: number, windowId: string) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;

    // Get the native X11 window handle for the BrowserWindow
    const parentXid = win.getNativeWindowHandle();
    // Convert Buffer to number (X11 XID)
    const parentXidNum = parentXid.readUInt32LE(0);

    return x11Service.swallow(targetXid, parentXidNum, windowId);
  });

  // Unswallow a window
  ipcMain.handle('x11:unswallow', async (event, windowId: string) => {
    return x11Service.unswallow(windowId);
  });

  // Update bounds of a swallowed window
  ipcMain.on('x11:update-bounds', (event, windowId: string, bounds: { x: number; y: number; width: number; height: number }) => {
    // Convert screen coordinates to X11 root coordinates
    const display = screen.getPrimaryDisplay();
    const scaleFactor = display.scaleFactor;
    
    // Account for Electron's content bounds vs window bounds
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      const windowBounds = win.getBounds();
      // Adjust bounds relative to the BrowserWindow
      bounds.x = bounds.x + windowBounds.x;
      bounds.y = bounds.y + windowBounds.y;
    }

    x11Service.updateWindowBounds(windowId, bounds);
  });

  // Set focus on a swallowed window
  ipcMain.on('x11:set-focus', (event, windowId: string) => {
    x11Service.setFocus(windowId);
  });

  // Hide a swallowed window
  ipcMain.on('x11:hide-window', (event, windowId: string) => {
    x11Service.hideWindow(windowId);
  });

  // Show a swallowed window
  ipcMain.on('x11:show-window', (event, windowId: string) => {
    x11Service.showWindow(windowId);
  });

  // Get list of available X11 windows
  ipcMain.handle('x11:get-window-list', async () => {
    return x11Service.getWindowList();
  });

  // Get native window info
  ipcMain.handle('x11:get-native-window', async (event, windowId: string) => {
    const swallowed = x11Service.getSwallowedWindows().get(windowId);
    if (!swallowed) return null;
    return {
      xid: swallowed.xid,
      parentXid: swallowed.parentXid,
      bounds: swallowed.lastBounds,
    };
  });

  // Set up X11 event forwarding to renderer
  x11Service.on('configure', (data) => {
    const windows = BrowserWindow.getAllWindows();
    for (const win of windows) {
      win.webContents.send('x11:window-configure', data);
    }
  });

  x11Service.on('destroy', (data) => {
    const windows = BrowserWindow.getAllWindows();
    for (const win of windows) {
      win.webContents.send('x11:window-destroy', data);
    }
  });
}

app.on('window-all-closed', () => {
  // Cleanup services before quitting
  x11Service.cleanup();
  sessionService.cleanup();
  
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
