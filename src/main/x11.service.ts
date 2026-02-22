import { BrowserWindow, screen } from 'electron';
import X from 'x11';

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface SwallowedWindow {
  xid: number;
  windowId: string;
  parentXid: number;
  lastBounds: WindowBounds;
}

class X11Service {
  private display: X.Display | null = null;
  private client: X.Client | null = null;
  private rootWindow: number = 0;
  private swallowedWindows: Map<string, SwallowedWindow> = new Map();
  private xidToWindowId: Map<number, string> = new Map();
  private eventListeners: Map<string, (data: unknown) => void> = new Map();
  private isInitialized = false;
  private netWmPidAtom: number = 0;

  async initialize(): Promise<boolean> {
    if (this.isInitialized) return true;

    try {
      this.display = await X.openDisplay();
      if (!this.display) {
        console.error('[X11] Failed to open display');
        return false;
      }

      this.client = this.display.client;
      this.rootWindow = this.display.screen[0].root;
      
      // Intern atoms we need
      await new Promise<void>((resolve) => {
        this.client!.InternAtom(false, '_NET_WM_PID', (_err: any, atom: number) => {
          this.netWmPidAtom = atom;
          resolve();
        });
      });

      this.isInitialized = true;

      console.log('[X11] Service initialized successfully');
      console.log(`[X11] Display: ${this.display.display}`);
      console.log(`[X11] Root window: ${this.rootWindow}`);

      // Set up event listener for swallowed windows
      this.setupEventListeners();

      return true;
    } catch (error) {
      console.error('[X11] Failed to initialize:', error);
      return false;
    }
  }

  private setupEventListeners(): void {
    if (!this.client || !this.rootWindow) return;

    // Listen for structure notify events on root window to track window changes
    this.client.on('Event', (event: unknown) => {
      const ev = event as { type: number; window?: number };
      
      // Handle DestroyNotify
      if (ev.type === 17) { // DestroyNotify
        const destroyedXid = (event as { window: number }).window;
        this.handleWindowDestroy(destroyedXid);
      }
      
      // Handle ConfigureNotify for tracked windows
      if (ev.type === 22) { // ConfigureNotify
        const configEvent = event as { window: number; x: number; y: number; width: number; height: number };
        this.handleWindowConfigure(configEvent.window, configEvent);
      }
    });

    // Select structure notify on root to catch window events
    this.client.ChangeWindowAttributes(this.rootWindow, {
      eventMask: 0xFFFFFFFF // SubstructureNotifyMask | SubstructureRedirectMask
    });
  }

  private handleWindowDestroy(xid: number): void {
    const windowId = this.xidToWindowId.get(xid);
    if (windowId) {
      console.log(`[X11] Swallowed window destroyed: ${xid} (${windowId})`);
      this.swallowedWindows.delete(windowId);
      this.xidToWindowId.delete(xid);
      
      const listener = this.eventListeners.get('destroy');
      if (listener) listener({ xid, windowId });
    }
  }

  private handleWindowConfigure(xid: number, event: { x: number; y: number; width: number; height: number }): void {
    const windowId = this.xidToWindowId.get(xid);
    if (windowId) {
      const swallowed = this.swallowedWindows.get(windowId);
      if (swallowed) {
        swallowed.lastBounds = {
          x: event.x,
          y: event.y,
          width: event.width,
          height: event.height
        };
        
        const listener = this.eventListeners.get('configure');
        if (listener) listener({ xid, windowId, bounds: swallowed.lastBounds });
      }
    }
  }

  /**
   * Swallow a native X11 window into a Vibe window
   * @param targetXid The X11 window ID to swallow
   * @param parentXid The X11 window ID of the Vibe frame (to reparent into)
   * @param windowId The Vibe window ID (string)
   */
  async swallow(targetXid: number, parentXid: number, windowId: string): Promise<boolean> {
    if (!this.isInitialized || !this.client) {
      console.error('[X11] Service not initialized');
      return false;
    }

    try {
      // Get current window geometry
      const geometry = this.getWindowGeometry(targetXid);
      
      console.log(`[X11] Swallowing window ${targetXid} into parent ${parentXid}`);
      console.log(`[X11] Current geometry:`, geometry);

      // Reparent the window
      this.client.ReparentWindow(targetXid, parentXid, geometry.x, geometry.y);

      // Map the window (make it visible in the new parent)
      this.client.MapWindow(targetXid);

      // Store the mapping
      const swallowed: SwallowedWindow = {
        xid: targetXid,
        windowId,
        parentXid,
        lastBounds: geometry
      };
      
      this.swallowedWindows.set(windowId, swallowed);
      this.xidToWindowId.set(targetXid, windowId);

      // Select input events on the swallowed window
      this.client.ChangeWindowAttributes(targetXid, {
        eventMask: 0xFFFFFFFF // StructureNotifyMask
      });

      console.log(`[X11] Successfully swallowed window ${targetXid} as ${windowId}`);
      return true;
    } catch (error) {
      console.error('[X11] Failed to swallow window:', error);
      return false;
    }
  }

  /**
   * Unswallow a window (return it to root window)
   */
  async unswallow(windowId: string): Promise<boolean> {
    if (!this.isInitialized || !this.client) return false;

    const swallowed = this.swallowedWindows.get(windowId);
    if (!swallowed) {
      console.warn(`[X11] Window ${windowId} not found in swallowed windows`);
      return false;
    }

    try {
      // Reparent back to root
      this.client.ReparentWindow(swallowed.xid, this.rootWindow, 0, 0);
      
      // Clean up tracking
      this.swallowedWindows.delete(windowId);
      this.xidToWindowId.delete(swallowed.xid);

      console.log(`[X11] Unswallowed window ${swallowed.xid}`);
      return true;
    } catch (error) {
      console.error('[X11] Failed to unswallow window:', error);
      return false;
    }
  }

  /**
   * Update the bounds of a swallowed window
   */
  updateWindowBounds(windowId: string, bounds: WindowBounds): boolean {
    if (!this.isInitialized || !this.client) return false;

    const swallowed = this.swallowedWindows.get(windowId);
    if (!swallowed) {
      console.warn(`[X11] Window ${windowId} not found for bounds update`);
      return false;
    }

    try {
      // Move and resize the window using X MoveResizeWindow
      // The flags indicate which parameters to use
      // (1<<0) | (1<<1) | (1<<2) | (1<<3) = 0xF = CWX | CWY | CWWidth | CWHeight
      const flags = 0xF;
      this.client.ChangeWindowAttributes(swallowed.xid, {});
      this.client.MoveResizeWindow(
        swallowed.xid,
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height
      );

      swallowed.lastBounds = bounds;
      return true;
    } catch (error) {
      console.error('[X11] Failed to update window bounds:', error);
      return false;
    }
  }

  /**
   * Set focus on a swallowed window
   */
  setFocus(windowId: string): boolean {
    if (!this.isInitialized || !this.client) return false;

    const swallowed = this.swallowedWindows.get(windowId);
    if (!swallowed) return false;

    try {
      // XSetInputFocus(display, focus, revert_to, time)
      // RevertToNone = 0, RevertToPointerRoot = 1, RevertToParent = 2
      this.client.SetInputFocus(swallowed.xid, 0, 0);
      return true;
    } catch (error) {
      console.error('[X11] Failed to set focus:', error);
      return false;
    }
  }

  /**
   * Hide a swallowed window (unmap)
   */
  hideWindow(windowId: string): boolean {
    if (!this.isInitialized || !this.client) return false;

    const swallowed = this.swallowedWindows.get(windowId);
    if (!swallowed) return false;

    try {
      this.client.UnmapWindow(swallowed.xid);
      return true;
    } catch (error) {
      console.error('[X11] Failed to hide window:', error);
      return false;
    }
  }

  /**
   * Show a swallowed window (map)
   */
  showWindow(windowId: string): boolean {
    if (!this.isInitialized || !this.client) return false;

    const swallowed = this.swallowedWindows.get(windowId);
    if (!swallowed) return false;

    try {
      this.client.MapWindow(swallowed.xid);
      return true;
    } catch (error) {
      console.error('[X11] Failed to show window:', error);
      return false;
    }
  }

  /**
   * Get geometry of a window
   */
  private getWindowGeometry(xid: number): WindowBounds {
    if (!this.client) {
      return { x: 0, y: 0, width: 100, height: 100 };
    }

    try {
      const geom = this.client.GetGeometry(xid);
      return {
        x: geom.x,
        y: geom.y,
        width: geom.width,
        height: geom.height
      };
    } catch {
      return { x: 0, y: 0, width: 100, height: 100 };
    }
  }

  /**
   * Get list of all X11 windows (for debugging/swallowing)
   */
  async getWindowList(): Promise<Array<{ xid: number, name: string }>> {
    if (!this.isInitialized || !this.client) return [];

    const windows: Array<{ xid: number, name: string }> = [];
    
    try {
      // Query tree to get all children of root
      const queryTree = this.client.QueryTree(this.rootWindow);
      const children = queryTree.children || [];
      
      for (const xid of children) {
        try {
          const name = this.getWindowName(xid);
          // Filter out some known system windows
          if (name && !name.includes('x11') && !name.includes('MIT')) {
            windows.push({ xid, name });
          }
        } catch {
          // Skip windows we can't query
        }
      }
    } catch (error) {
      console.error('[X11] Failed to get window list:', error);
    }

    return windows;
  }

  /**
   * Get window name (WM_NAME or _NET_WM_NAME)
   */
  private getWindowName(xid: number): string | null {
    if (!this.client) return null;

    try {
      // GetProperty(delete, window, property, type, offset, length)
      const prop = this.client.GetProperty(false, xid, this.client.Atoms.WM_NAME, 0, 0, 100);
      if (prop && prop.data) {
        return prop.data.toString();
      }
    } catch {
      // Try alternate approach
    }
    return null;
  }

  /**
   * Get the root window XID
   */
  getRootWindow(): number {
    return this.rootWindow;
  }

  /**
   * Get all swallowed windows
   */
  getSwallowedWindows(): Map<string, SwallowedWindow> {
    return this.swallowedWindows;
  }

  /**
   * Add event listener
   */
  on(event: string, callback: (data: unknown) => void): void {
    this.eventListeners.set(event, callback);
  }

  /**
   * Remove event listener
   */
  off(event: string): void {
    this.eventListeners.delete(event);
  }

  /**
   * Check if X11 is available
   */
  isAvailable(): boolean {
    return this.isInitialized;
  }

  /**
   * Find a window XID by its process ID
   */
  async findWindowByPid(pid: number): Promise<number | null> {
    if (!this.client || !this.isInitialized || !this.netWmPidAtom) return null;

    try {
      const tree = this.client.QueryTree(this.rootWindow);
      const children = tree.children || [];

      for (const xid of children) {
        try {
          const prop = this.client.GetProperty(false, xid, this.netWmPidAtom, 0, 0, 1);
          if (prop && prop.data && prop.data.length >= 4) {
            const windowPid = prop.data.readUInt32LE(0);
            if (windowPid === pid) {
              return xid;
            }
          }
        } catch {
          // Skip windows that fail to query
        }
      }
    } catch (error) {
      console.error('[X11] Failed to query window tree:', error);
    }

    return null;
  }

  /**
   * Wait for a window with a specific PID to appear
   */
  async waitForWindowByPid(pid: number, timeoutMs: number = 10000): Promise<number | null> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const xid = await this.findWindowByPid(pid);
      if (xid) return xid;
      // Wait a bit before next check
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    return null;
  }

  /**
   * Cleanup
   */
  async cleanup(): Promise<void> {
    // Unswallow all windows
    for (const windowId of this.swallowedWindows.keys()) {
      await this.unswallow(windowId);
    }

    if (this.display) {
      try {
        this.display.close();
      } catch {
        // Ignore cleanup errors
      }
    }

    this.isInitialized = false;
    this.client = null;
    this.display = null;
  }
}

export const x11Service = new X11Service();
