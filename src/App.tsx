import { useEffect } from 'react'
import { Desktop } from './components/Desktop'
import { Panel } from './components/shell/Panel/Panel'
import { AppLauncher } from './components/shell/Launcher/AppLauncher'
import { useWindowStore } from './store/useWindowStore'

function App() {
  const addWindow = useWindowStore(state => state.addWindow);

  useEffect(() => {
    // Seed some test windows
    addWindow({
      id: 'welcome',
      title: 'Welcome',
      position: { x: 100, y: 100 },
      dimensions: { width: 400, height: 300 }
    });

    addWindow({
      id: 'settings',
      title: 'Settings',
      position: { x: 550, y: 150 },
      dimensions: { width: 350, height: 450 }
    });
  }, [addWindow]);

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#1a1a1a]">
      <Desktop />
      <AppLauncher />
      <Panel />
    </div>
  )
}

export default App
