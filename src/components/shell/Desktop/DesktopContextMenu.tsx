import React from 'react';
import * as ContextMenu from '@radix-ui/react-context-menu';
import { Monitor, Settings, Plus, Terminal } from 'lucide-react';
import { useWindowStore } from '../../../store/useWindowStore';

interface DesktopContextMenuProps {
  children: React.ReactNode;
}

const DesktopContextMenu: React.FC<DesktopContextMenuProps> = ({ children }) => {
  const { addWindow, windows } = useWindowStore();

  const spawnTerminal = () => {
    addWindow({
      id: Math.random().toString(36).substring(7),
      title: 'Terminal',
      position: { x: 100 + windows.length * 40, y: 100 + windows.length * 40 },
      dimensions: { width: 600, height: 400 },
    });
  };

  const spawnSettings = () => {
    addWindow({
      id: Math.random().toString(36).substring(7),
      title: 'Settings',
      position: { x: 150 + windows.length * 40, y: 150 + windows.length * 40 },
      dimensions: { width: 500, height: 600 },
    });
  };

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>
        {children}
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content 
          className="min-w-[160px] bg-slate-800/90 backdrop-blur-xl border border-slate-700/50 rounded-lg p-1 shadow-2xl z-[1000] animate-in fade-in zoom-in-95 duration-100"
        >
          <ContextMenu.Item 
            className="flex items-center px-2 py-1.5 text-xs text-slate-200 outline-none cursor-default hover:bg-blue-600 hover:text-white rounded"
            onSelect={spawnTerminal}
          >
            <Terminal className="w-3.5 h-3.5 mr-2" />
            New Terminal
          </ContextMenu.Item>
          
          <ContextMenu.Item 
            className="flex items-center px-2 py-1.5 text-xs text-slate-200 outline-none cursor-default hover:bg-blue-600 hover:text-white rounded"
            onSelect={spawnSettings}
          >
            <Settings className="w-3.5 h-3.5 mr-2" />
            System Settings
          </ContextMenu.Item>

          <ContextMenu.Separator className="h-px bg-slate-700 my-1" />

          <ContextMenu.Item className="flex items-center px-2 py-1.5 text-xs text-slate-200 outline-none cursor-default hover:bg-blue-600 hover:text-white rounded">
            <Monitor className="w-3.5 h-3.5 mr-2" />
            Change Wallpaper
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
};

export default DesktopContextMenu;
