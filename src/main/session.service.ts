import { ipcMain, BrowserWindow, app } from 'electron';
import * as dbus from 'dbus-next';
import * as fs from 'node:fs';
import * as path from 'node:path';

export class SessionService {
  private bus: dbus.MessageBus | null = null;
  private manager: any = null;
  private session: any = null;
  private sessionId: string | null = null;
  private initialized = false;
  private sessionFilePath = path.join(app.getPath('userData'), 'session.json');

  constructor() {
    this.initialize();
  }

  private async initialize() {
    try {
      this.bus = dbus.systemBus();
      const login1Obj = await this.bus.getProxyObject('org.freedesktop.login1', '/org/freedesktop/login1');
      this.manager = login1Obj.getInterface('org.freedesktop.login1.Manager');
      
      try {
        this.sessionId = await this.manager.GetSessionByPID(process.pid);
        console.log(`[Session] Found current session ID: ${this.sessionId}`);
        
        const sessionPath = await this.manager.GetSession(this.sessionId);
        const sessionObj = await this.bus.getProxyObject('org.freedesktop.login1', sessionPath);
        this.session = sessionObj.getInterface('org.freedesktop.login1.Session');

        // Listen for signals
        this.session.on('Lock', () => {
          console.log('[Session] Received Lock signal from logind');
          this.broadcastToWindows('session:locked');
        });

        this.session.on('Unlock', () => {
          console.log('[Session] Received Unlock signal from logind');
          this.broadcastToWindows('session:unlocked');
        });

      } catch (err) {
        console.warn('[Session] Could not find session for current PID. Maybe not running in a systemd session?');
      }

    } catch (err: any) {
      console.warn('[Session] Failed to connect to system D-Bus, session management will be limited:', err.message);
    }
    this.initialized = true;
  }

  private broadcastToWindows(channel: string, ...args: any[]) {
    BrowserWindow.getAllWindows().forEach(win => {
      win.webContents.send(channel, ...args);
    });
  }

  async logout() {
    console.log('[Session] Logout requested');
    if (this.session) {
      try {
        await this.session.Terminate();
        return { success: true };
      } catch (err) {
        console.error('[Session] Terminate call failed:', err);
        if (this.manager && this.sessionId) {
          try {
            await this.manager.TerminateSession(this.sessionId);
            return { success: true };
          } catch (mErr) {
            console.error('[Session] Manager TerminateSession failed:', mErr);
          }
        }
      }
    }
    
    // Fallback: if we can't terminate via logind, we just exit the app
    // which might not be a full logout but is better than nothing in dev
    console.log('[Session] Falling back to app exit for logout');
    setTimeout(() => {
      process.exit(0);
    }, 500);
    return { success: true };
  }

  async lock() {
    console.log('[Session] Lock requested');
    if (this.session) {
      try {
        await this.session.Lock();
        return { success: true };
      } catch (err) {
        console.error('[Session] Lock call failed:', err);
      }
    }
    return { success: false, error: 'Lock not supported' };
  }

  async unlock() {
    console.log('[Session] Unlock requested');
    if (this.session) {
      try {
        await this.session.Unlock();
        return { success: true };
      } catch (err) {
        console.error('[Session] Unlock call failed:', err);
      }
    }
    return { success: false, error: 'Unlock not supported' };
  }

  async saveSession(data: any) {
    try {
      fs.writeFileSync(this.sessionFilePath, JSON.stringify(data, null, 2));
      console.log(`[Session] Session saved to ${this.sessionFilePath}`);
      return true;
    } catch (err) {
      console.error('[Session] Failed to save session:', err);
      return false;
    }
  }

  async loadSession() {
    try {
      if (fs.existsSync(this.sessionFilePath)) {
        const data = fs.readFileSync(this.sessionFilePath, 'utf-8');
        return JSON.parse(data);
      }
    } catch (err) {
      console.error('[Session] Failed to load session:', err);
    }
    return null;
  }

  cleanup() {
    if (this.bus) {
      this.bus.disconnect();
      this.bus = null;
    }
  }
}

export const sessionService = new SessionService();

export function setupSessionIPCHandlers() {
  ipcMain.handle('session:logout', async () => {
    return sessionService.logout();
  });

  ipcMain.handle('session:lock', async () => {
    return sessionService.lock();
  });

  ipcMain.handle('session:unlock', async () => {
    return sessionService.unlock();
  });

  ipcMain.handle('session:save', async (event, data) => {
    return sessionService.saveSession(data);
  });

  ipcMain.handle('session:load', async () => {
    return sessionService.loadSession();
  });
}
