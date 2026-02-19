import React from 'react';
import { Minus, Square, X, Maximize2 } from 'lucide-react';
import { WindowState } from '../types/window';
import { useWindowStore } from '../store/useWindowStore';

interface TitleBarProps {
  window: WindowState;
}

export const TitleBar: React.FC<TitleBarProps> = ({ window }) => {
  const { toggleMinimize, toggleMaximize, removeWindow } = useWindowStore();

  const handleAction = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    action();
  };

  return (
    <div className={`window-drag-handle flex items-center justify-between px-4 py-2 select-none border-b transition-colors duration-200 ${
      window.isFocused 
        ? 'bg-slate-700/90 backdrop-blur-md border-slate-600/50' 
        : 'bg-slate-800/80 backdrop-blur-sm border-slate-700/30'
    }`}>
      <div className="flex items-center space-x-2 overflow-hidden">
        <div className={`w-2 h-2 rounded-full transition-colors ${window.isFocused ? 'bg-blue-400' : 'bg-slate-500'}`} />
        <span className={`text-sm font-medium truncate transition-colors ${window.isFocused ? 'text-slate-100' : 'text-slate-400'}`}>
          {window.title}
        </span>
      </div>
      
      <div className="flex items-center space-x-1">
        <button
          onClick={(e) => handleAction(e, () => toggleMinimize(window.id))}
          className="p-1.5 hover:bg-slate-600/50 rounded-md transition-all text-slate-400 hover:text-slate-200 active:scale-90"
          title="Minimize"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={(e) => handleAction(e, () => toggleMaximize(window.id))}
          className="p-1.5 hover:bg-slate-600/50 rounded-md transition-all text-slate-400 hover:text-slate-200 active:scale-90"
          title={window.isMaximized ? "Restore" : "Maximize"}
        >
          {window.isMaximized ? <Square size={12} /> : <Maximize2 size={14} />}
        </button>
        <button
          onClick={(e) => handleAction(e, () => removeWindow(window.id))}
          className="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-md transition-all text-slate-400 active:scale-90"
          title="Close"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};
