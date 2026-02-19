import React from 'react';
import { Rnd } from 'react-rnd';
import { WindowState } from '../types/window';
import { useWindowStore } from '../store/useWindowStore';
import { TitleBar } from './TitleBar';

interface WindowFrameProps {
  window: WindowState;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ window }) => {
  const { focusWindow, updateWindow } = useWindowStore();

  if (window.isMinimized) return null;

  const rndProps = window.isMaximized 
    ? {
        size: { width: '100%', height: '100%' },
        position: { x: 0, y: 0 },
        disableDragging: true,
        enableResizing: false,
      }
    : {
        size: { width: window.dimensions.width, height: window.dimensions.height },
        position: { x: window.position.x, y: window.position.y },
      };

  return (
    <Rnd
      {...rndProps}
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
      className={`absolute flex flex-col bg-slate-800 border border-slate-700 rounded-lg shadow-2xl overflow-hidden transition-all duration-200 ${
        window.isFocused ? 'ring-1 ring-blue-500 shadow-blue-500/20' : ''
      } ${window.isMaximized ? '!rounded-none' : ''}`}
      onMouseDown={() => focusWindow(window.id)}
    >
      <TitleBar window={window} />
      
      {/* Content Area */}
      <div className="flex-1 overflow-auto bg-slate-900 text-slate-200 p-4">
        {/* Application content will be injected here */}
        <p>Window content for {window.title}</p>
      </div>
    </Rnd>
  );
};
