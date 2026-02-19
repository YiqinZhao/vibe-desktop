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
    <div className="window-drag-handle flex items-center justify-between px-4 py-2 bg-slate-700/80 backdrop-blur-md select-none border-b border-slate-600/50">
      <div className="flex items-center space-x-2 overflow-hidden">
        {window.icon && <img src={window.icon} alt="" className="w-4 h-4" />}
        <span className="text-sm font-medium text-slate-200 truncate">{window.title}</span>
      </div>
      
      <div className="flex items-center space-x-1">
        <button
          onClick={(e) => handleAction(e, () => toggleMinimize(window.id))}
          className="p-1.5 hover:bg-slate-600 rounded-md transition-colors text-slate-400 hover:text-slate-200"
          title="Minimize"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={(e) => handleAction(e, () => toggleMaximize(window.id))}
          className="p-1.5 hover:bg-slate-600 rounded-md transition-colors text-slate-400 hover:text-slate-200"
          title={window.isMaximized ? "Restore" : "Maximize"}
        >
          {window.isMaximized ? <Square size={12} /> : <Maximize2 size={14} />}
        </button>
        <button
          onClick={(e) => handleAction(e, () => removeWindow(window.id))}
          className="p-1.5 hover:bg-red-500/80 rounded-md transition-colors text-slate-400 hover:text-white"
          title="Close"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};
