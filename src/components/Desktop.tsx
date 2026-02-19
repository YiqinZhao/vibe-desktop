import React from 'react';
import { useWindowStore } from '../store/useWindowStore';
import { WindowFrame } from './WindowFrame';

export const Desktop: React.FC = () => {
  const { windows, addWindow, focusWindow } = useWindowStore();

  const spawnWindow = () => {
    const id = Math.random().toString(36).substring(7);
    addWindow({
      id,
      title: `Window ${windows.length + 1}`,
      position: { x: 50 + windows.length * 40, y: 50 + windows.length * 40 },
      dimensions: { width: 400, height: 300 },
    });
  };

  const minimizedWindows = windows.filter(w => w.isMinimized);

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden">
      {/* Wallpaper/Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-emerald-950 opacity-50" />
      
      {/* Desktop Icons / UI Layer */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-4">
        <button 
          onClick={spawnWindow}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded shadow-lg transition-colors"
        >
          Spawn Window
        </button>

        {minimizedWindows.length > 0 && (
          <div className="flex flex-col gap-2 p-2 bg-slate-800/50 rounded backdrop-blur-sm border border-slate-700">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-1">Minimized</h3>
            {minimizedWindows.map(w => (
              <button
                key={w.id}
                onClick={() => focusWindow(w.id)}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-sm text-left truncate max-w-[150px]"
              >
                {w.title}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {/* Windows Layer */}
      <div className="relative z-10 w-full h-full">
        {windows.map((window) => (
          <WindowFrame key={window.id} window={window} />
        ))}
      </div>
    </div>
  );
};
