import React from 'react';
import * as ContextMenu from '@radix-ui/react-context-menu';
import { ExternalLink, Edit2, Trash2, Info } from 'lucide-react';
import { useDesktopStore, DesktopIcon } from '../../../store/desktopStore';
import { useWindowStore } from '../../../store/useWindowStore';

interface IconContextMenuProps {
  icon: DesktopIcon;
  children: React.ReactNode;
}

const IconContextMenu: React.FC<IconContextMenuProps> = ({ icon, children }) => {
  const { removeIcon } = useDesktopStore();
  const { addWindow, windows } = useWindowStore();

  const handleOpen = () => {
    addWindow({
      id: Math.random().toString(36).substring(7),
      title: icon.name,
      position: { x: 100 + windows.length * 40, y: 100 + windows.length * 40 },
      dimensions: { width: 500, height: 400 },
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
            className="flex items-center px-2 py-1.5 text-xs text-slate-200 font-semibold outline-none cursor-default hover:bg-blue-600 hover:text-white rounded"
            onSelect={handleOpen}
          >
            <ExternalLink className="w-3.5 h-3.5 mr-2" />
            Open
          </ContextMenu.Item>
          
          <ContextMenu.Separator className="h-px bg-slate-700 my-1" />

          <ContextMenu.Item className="flex items-center px-2 py-1.5 text-xs text-slate-200 outline-none cursor-default hover:bg-blue-600 hover:text-white rounded">
            <Edit2 className="w-3.5 h-3.5 mr-2" />
            Rename
          </ContextMenu.Item>

          <ContextMenu.Item 
            className="flex items-center px-2 py-1.5 text-xs text-red-400 outline-none cursor-default hover:bg-red-600 hover:text-white rounded"
            onSelect={() => removeIcon(icon.id)}
          >
            <Trash2 className="w-3.5 h-3.5 mr-2" />
            Delete
          </ContextMenu.Item>

          <ContextMenu.Separator className="h-px bg-slate-700 my-1" />

          <ContextMenu.Item className="flex items-center px-2 py-1.5 text-xs text-slate-200 outline-none cursor-default hover:bg-blue-600 hover:text-white rounded">
            <Info className="w-3.5 h-3.5 mr-2" />
            Properties
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
};

export default IconContextMenu;
