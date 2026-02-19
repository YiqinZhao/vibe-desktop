import React from 'react';
import { useWindowStore } from '../store/useWindowStore';
import { WindowFrame } from './WindowFrame';
import Wallpaper from './shell/Desktop/Wallpaper';
import DesktopGrid from './shell/Desktop/DesktopGrid';

export const Desktop: React.FC = () => {
  const { windows } = useWindowStore();

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden select-none">
      {/* Wallpaper Layer */}
      <Wallpaper />
      
      {/* Desktop UI Layer (Icons, Grid) */}
      <DesktopGrid />
      
      {/* Windows Layer */}
      <div className="relative z-[100] w-full h-full pointer-events-none">
        {windows.map((window) => (
          <div key={window.id} className="pointer-events-auto">
            <WindowFrame window={window} />
          </div>
        ))}
      </div>

      {/* Note: Taskbar/Panel will be implemented in future plans and will have higher z-index */}
    </div>
  );
};
