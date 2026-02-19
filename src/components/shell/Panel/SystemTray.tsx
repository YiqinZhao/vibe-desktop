import React from 'react';
import { Volume2, Wifi, Monitor } from 'lucide-react';
import { useWindowStore } from '../../../store/useWindowStore';

export const SystemTray: React.FC = () => {
  const minimizeAll = useWindowStore((state) => state.minimizeAll);

  return (
    <div className="flex items-center h-full gap-2 px-2">
      {/* Tray Icons */}
      <div className="flex items-center gap-3 px-3 h-full hover:bg-white/5 transition-colors cursor-default text-white/70">
        <Volume2 size={16} />
        <Wifi size={16} />
      </div>

      {/* Show Desktop Divider */}
      <div className="w-[1px] h-6 bg-white/10 mx-1" />

      {/* Show Desktop Button */}
      <button
        onClick={minimizeAll}
        className="w-10 h-full flex items-center justify-center hover:bg-white/10 transition-colors group"
        title="Show Desktop"
      >
        <Monitor size={16} className="text-white/50 group-hover:text-white/90" />
      </button>
    </div>
  );
};
