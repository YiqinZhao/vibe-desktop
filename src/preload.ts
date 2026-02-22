import { contextBridge, ipcRenderer } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})

// --------- Expose X11 API for native window swallowing ---------
contextBridge.exposeInMainWorld('electronAPI', {
  x11: {
    // Swallow a native X11 window into a Vibe window
    swallow: (targetXid: number, windowId: string) => 
      ipcRenderer.invoke('x11:swallow', targetXid, windowId),
    
    // Unswallow a window (return to root)
    unswallow: (windowId: string) => 
      ipcRenderer.invoke('x11:unswallow', windowId),
    
    // Update bounds of a swallowed window
    updateBounds: (windowId: string, bounds: { x: number; y: number; width: number; height: number }) => 
      ipcRenderer.send('x11:update-bounds', windowId, bounds),
    
    // Set focus on a swallowed window
    setFocus: (windowId: string) => 
      ipcRenderer.send('x11:set-focus', windowId),
    
    // Hide a swallowed window
    hideWindow: (windowId: string) => 
      ipcRenderer.send('x11:hide-window', windowId),
    
    // Show a swallowed window
    showWindow: (windowId: string) => 
      ipcRenderer.send('x11:show-window', windowId),
    
    // Get list of available X11 windows
    getWindowList: () => 
      ipcRenderer.invoke('x11:get-window-list'),
    
    // Get native window info
    getNativeWindow: (windowId: string) => 
      ipcRenderer.invoke('x11:get-native-window', windowId),
    
    // Event listeners
    onBoundsUpdate: (callback: (data: { windowId: string; bounds: { x: number; y: number; width: number; height: number } }) => void) => {
      ipcRenderer.on('x11:bounds-update', (_, data) => callback(data));
    },
    onWindowDestroy: (callback: (data: { windowId: string }) => void) => {
      ipcRenderer.on('x11:window-destroy', (_, data) => callback(data));
    },
    onWindowConfigure: (callback: (data: { windowId: string; bounds: { x: number; y: number; width: number; height: number } }) => void) => {
      ipcRenderer.on('x11:window-configure', (_, data) => callback(data));
    },
  },
  app: {
    launch: (command: string, name: string) => 
      ipcRenderer.invoke('app:launch', command, name),
    getApps: () => 
      ipcRenderer.invoke('app:get-apps'),
    registerFrame: (windowId: string, pid: number, xid: number) =>
      ipcRenderer.invoke('app:register-frame', windowId, pid, xid),
  },
  auth: {
    login: (credentials: { username: string; password?: string }) => 
      ipcRenderer.invoke('auth:login', credentials),
  },
  session: {
    logout: () => ipcRenderer.invoke('session:logout'),
    lock: () => ipcRenderer.invoke('session:lock'),
    unlock: () => ipcRenderer.invoke('session:unlock'),
    onLocked: (callback: () => void) => {
      ipcRenderer.on('session:locked', () => callback());
    },
    onUnlocked: (callback: () => void) => {
      ipcRenderer.on('session:unlocked', () => callback());
    },
    save: (data: any) => ipcRenderer.invoke('session:save', data),
    load: () => ipcRenderer.invoke('session:load'),
  },
})
