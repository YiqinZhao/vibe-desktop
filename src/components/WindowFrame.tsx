import React from 'react';
import { Rnd } from 'react-rnd';
import { motion, AnimatePresence } from 'framer-motion';
import { WindowState } from '../types/window';
import { useWindowStore } from '../store/useWindowStore';
import { TitleBar } from './TitleBar';

interface WindowFrameProps {
  window: WindowState;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ window }) => {
  const { focusWindow, updateWindow } = useWindowStore();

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
    <AnimatePresence>
      {!window.isMinimized && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.2 }}
          style={{ 
            zIndex: window.zIndex,
            position: 'absolute',
            width: '100%',
            height: '100%',
            pointerEvents: 'none' // Let Rnd handle events
          }}
        >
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
            style={{ 
              zIndex: window.zIndex,
              pointerEvents: 'auto'
            }}
            className={`absolute flex flex-col bg-slate-800/90 backdrop-blur-xl border border-slate-700/50 rounded-lg shadow-2xl overflow-hidden transition-[border-radius,box-shadow] duration-200 ${
              window.isFocused ? 'ring-1 ring-blue-500/50 shadow-blue-500/20' : 'shadow-black/40'
            } ${window.isMaximized ? '!rounded-none' : ''}`}
            onMouseDown={() => focusWindow(window.id)}
          >
            <TitleBar window={window} />
            
            {/* Content Area */}
            <div className="flex-1 overflow-auto bg-slate-900/50 text-slate-200 p-4">
              <p className="text-slate-400 text-sm mb-4 italic">Application: {window.title}</p>
              <div className="space-y-4">
                <div className="h-4 bg-slate-800 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-slate-800 rounded w-1/2 animate-pulse" />
                <div className="h-4 bg-slate-800 rounded w-5/6 animate-pulse" />
              </div>
            </div>
          </Rnd>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
