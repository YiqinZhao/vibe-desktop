import { ipcMain } from 'electron';

export class AuthService {
  private pam: any = null;
  private initialized = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    try {
      // @ts-ignore
      this.pam = await import('node-linux-pam');
      console.log('[Auth] node-linux-pam loaded successfully');
    } catch (e) {
      console.warn('[Auth] node-linux-pam not available, using mock authentication');
    }
    this.initialized = true;
  }

  async authenticate(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    // Wait for initialization if called too early
    if (!this.initialized) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    if (this.pam) {
      return new Promise((resolve) => {
        try {
          this.pam.authenticate({ username, password }, (err: any) => {
            if (err) {
              resolve({ success: false, error: err.message || 'Authentication failed' });
            } else {
              resolve({ success: true });
            }
          });
        } catch (error: any) {
          console.error('[Auth] PAM error:', error);
          resolve({ success: false, error: error.message || 'Internal PAM error' });
        }
      });
    } else {
      // Mock authentication for development
      console.log(`[Auth] Mock authentication for ${username}`);
      // Simple rule: any non-empty username/password works in mock mode
      if (username && password) {
        return { success: true };
      }
      return { success: false, error: 'Username and password are required' };
    }
  }
}

export const authService = new AuthService();

export function setupAuthIPCHandlers() {
  ipcMain.handle('auth:login', async (_event, { username, password }) => {
    return authService.authenticate(username, password);
  });
}
