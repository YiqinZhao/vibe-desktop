import React from 'react';
import { Rnd } from 'react-rnd';
import { WindowState } from '../types/window';
import { useWindowStore } from '../store/useWindowStore';

interface WindowFrameProps {
  window: WindowState;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ window }) => {
  const { focusWindow, updateWindow } = useWindowStore();

  if (window.isMinimized) return null;

  return (
    <Rnd
      size={{ width: window.dimensions.width, height: window.dimensions.height }}
      position={{ x: window.position.x, y: window.position.y }}
      onDragStop={(e, d) => {
        updateWindow(window.id, { position: { x: d.x, y: d.y } });
      }}
      onResizeStop={(e, direction, ref, delta, position) => {
        updateWindow(window.id, {
          dimensions: {
            width: parseInt(ref.style.width),
            height: parseInt(ref.style.height),
          },
          position,
        });
      }}
      bounds="parent"
      dragHandleClassName="window-drag-handle"
      style={{ zIndex: window.zIndex }}
      className={`absolute flex flex-col bg-slate-800 border border-slate-700 rounded-lg shadow-2xl overflow-hidden transition-shadow ${
        window.isFocused ? 'ring-1 ring-blue-500 shadow-blue-500/20' : ''
      }`}
      onMouseDown={() => focusWindow(window.id)}
    >
      {/* TitleBar placeholder */}
      <div className="window-drag-handle flex items-center justify-between px-4 py-2 bg-slate-700 select-none">
        <span className="text-sm font-medium truncate">{window.title}</span>
        <div className="flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <div className="w-3 h-3 rounded-full bg-red-500" />
        </div>
      </div>
      
      {/* Content Area */}
      <div className="flex-1 overflow-auto bg-slate-900 text-slate-200 p-4">
        {/* Application content will be injected here */}
        <p>Window content for {window.title}</p>
      </div>
    </Rnd>
  );
};
