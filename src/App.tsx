import { useEffect } from 'react'
import { Desktop } from './components/Desktop'
import { Panel } from './components/shell/Panel/Panel'
import { AppLauncher } from './components/shell/Launcher/AppLauncher'
import { LoginScreen } from './components/LoginScreen'
import { useWindowStore } from './store/useWindowStore'
import { useAuthStore } from './store/authStore'

function App() {
  const { windows, addWindow } = useWindowStore(state => ({ 
    windows: state.windows, 
    addWindow: state.addWindow 
  }));
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  // Restore session on login
  useEffect(() => {
    if (isAuthenticated) {
      (async () => {
        const session = await (window as any).electronAPI.session.load();
        if (session && session.apps && session.apps.length > 0) {
          console.log(`[App] Restoring ${session.apps.length} apps from session`);
          for (const app of session.apps) {
            const result = await (window as any).electronAPI.app.launch(app.command, app.name);
            if (result && result.pid) {
              addWindow({
                id: `app-${result.pid}-${Date.now()}`,
                title: app.name,
                type: 'native',
                pid: result.pid,
                command: app.command,
                position: app.position || { x: 150, y: 150 },
                dimensions: app.dimensions || { width: 800, height: 600 }
              });
            }
          }
        } else {
          // Seed some test windows only if no session to restore
          addWindow({
            id: 'welcome',
            title: 'Welcome',
            position: { x: 100, y: 100 },
            dimensions: { width: 400, height: 300 }
          });
        }
      })();
    }
  }, [isAuthenticated, addWindow]);

  // Save session when windows change
  useEffect(() => {
    if (isAuthenticated) {
      const nativeApps = windows
        .filter(w => w.type === 'native' && w.pid && w.command)
        .map(w => ({
          command: w.command,
          name: w.title,
          position: w.position,
          dimensions: w.dimensions
        }));
      
      if (nativeApps.length > 0) {
        (window as any).electronAPI.session.save({ apps: nativeApps });
      }
    }
  }, [windows, isAuthenticated]);

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#1a1a1a]">
      <Desktop />
      <AppLauncher />
      <Panel />
    </div>
  )
}

export default App
