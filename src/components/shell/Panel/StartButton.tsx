import React from 'react';
import { Command } from 'lucide-react';
import { useDesktopStore } from '../../../store/desktopStore';

export const StartButton: React.FC = () => {
  const { isLauncherOpen, toggleLauncher } = useDesktopStore();

  return (
    <button
      onClick={() => toggleLauncher()}
      className={`h-full w-12 flex items-center justify-center transition-colors hover:bg-white/10 ${
        isLauncherOpen ? 'bg-white/10 text-blue-400' : 'text-white/70 hover:text-white'
      }`}
      title="Start"
    >
      <Command size={20} />
    </button>
  );
};
