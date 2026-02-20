import React from 'react';
import { Rnd } from 'react-rnd';
import { motion, AnimatePresence } from 'framer-motion';
import { WindowState } from '../types/window';
import { useWindowStore } from '../store/useWindowStore';
import { TitleBar } from './TitleBar';
import { NativeAppHost } from './NativeAppHost';
import { useNativeWindowStore } from '../store/nativeWindowStore';

interface WindowFrameProps {
  window: WindowState;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ window: windowState }) => {
  const { focusWindow, updateWindow } = useWindowStore();
  const isNative = useNativeWindowStore((state) => state.isNative(windowState.id));
  const getNativeWindow = useNativeWindowStore((state) => state.getNativeWindow);

  const rndProps = windowState.isMaximized 
    ? {
        size: { width: '100%', height: '100%' },
        position: { x: 0, y: 0 },
        disableDragging: true,
        enableResizing: false,
      }
    : {
        size: { width: windowState.dimensions.width, height: windowState.dimensions.height },
        position: { x: windowState.position.x, y: windowState.position.y },
      };

  // Handle focus - sync to swallowed X11 window
  const handleFocus = () => {
    focusWindow(windowState.id);
    
    // If this is a native window, sync focus to X11
    const globalWindow = globalThis as unknown as { electronAPI?: typeof window.electronAPI };
    if (isNative && globalWindow.electronAPI?.x11) {
      globalWindow.electronAPI.x11.setFocus(windowState.id);
    }
  };

  // Handle minimize - hide the swallowed X11 window
  const handleMinimize = () => {
    const globalWindow = globalThis as unknown as { electronAPI?: typeof window.electronAPI };
    if (isNative && globalWindow.electronAPI?.x11) {
      globalWindow.electronAPI.x11.hideWindow(windowState.id);
    }
  };

  // Get native window info if this is a native window
  const nativeWindow = isNative ? getNativeWindow(windowState.id) : null;

  return (
    <AnimatePresence>
      {!windowState.isMinimized && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.2 }}
          style={{ 
            zIndex: windowState.zIndex,
            position: 'absolute',
            width: '100%',
            height: '100%',
            pointerEvents: 'none' // Let Rnd handle events
          }}
        >
          <Rnd
            {...rndProps}
            onDragStop={(e, d) => {
              updateWindow(windowState.id, { position: { x: d.x, y: d.y } });
            }}
            onResizeStop={(e, direction, ref, delta, position) => {
              updateWindow(windowState.id, {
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
              zIndex: windowState.zIndex,
              pointerEvents: 'auto'
            }}
            className={`absolute flex flex-col bg-slate-800/90 backdrop-blur-xl border border-slate-700/50 rounded-lg shadow-2xl overflow-hidden transition-[border-radius,box-shadow] duration-200 ${
              windowState.isFocused ? 'ring-1 ring-blue-500/50 shadow-blue-500/20' : 'shadow-black/40'
            } ${windowState.isMaximized ? '!rounded-none' : ''}`}
            onMouseDown={handleFocus}
          >
            <TitleBar window={windowState} />
            
            {/* Content Area - Native or Standard */}
            <div className="flex-1 overflow-auto bg-slate-900/50 text-slate-200 p-4">
              {isNative && nativeWindow ? (
                /* Native X11 app container */
                <NativeAppHost 
                  windowId={windowState.id} 
                  xid={nativeWindow.xid}
                />
              ) : (
                /* Standard window content */
                <>
                  <p className="text-slate-400 text-sm mb-4 italic">Application: {windowState.title}</p>
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-800 rounded w-3/4 animate-pulse" />
                    <div className="h-4 bg-slate-800 rounded w-1/2 animate-pulse" />
                    <div className="h-4 bg-slate-800 rounded w-5/6 animate-pulse" />
                  </div>
                </>
              )}
            </div>
          </Rnd>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
