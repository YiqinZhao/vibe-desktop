import React from 'react';
import { useWindowStore } from '../store/useWindowStore';
import { WindowFrame } from './WindowFrame';

export const Desktop: React.FC = () => {
  const windows = useWindowStore((state) => state.windows);

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden">
      {/* Wallpaper/Background could go here */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-emerald-950 opacity-50" />
      
      {/* Windows Layer */}
      <div className="relative z-10 w-full h-full">
        {windows.map((window) => (
          <WindowFrame key={window.id} window={window} />
        ))}
      </div>
    </div>
  );
};
