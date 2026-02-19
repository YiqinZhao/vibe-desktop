import React from 'react';
import { useWindowStore } from '../../../store/useWindowStore';
import { Layout } from 'lucide-react';

export const Taskbar: React.FC = () => {
  const { windows, focusWindow, toggleMinimize } = useWindowStore();

  const handleTaskClick = (id: string, isFocused: boolean) => {
    if (isFocused) {
      toggleMinimize(id);
    } else {
      focusWindow(id);
    }
  };

  return (
    <div className="flex items-center h-full px-2 gap-1 overflow-x-auto no-scrollbar">
      {windows.map((window) => (
        <button
          key={window.id}
          onClick={() => handleTaskClick(window.id, window.isFocused)}
          className={`
            flex items-center max-w-[160px] min-w-[40px] h-[36px] px-3 gap-2 rounded-md transition-all duration-200
            ${window.isFocused 
              ? 'bg-white/20 border-b-2 border-white' 
              : 'hover:bg-white/10 border-b-2 border-transparent'}
            ${window.isMinimized ? 'opacity-60' : 'opacity-100'}
          `}
          title={window.title}
        >
          <div className="flex-shrink-0 w-4 h-4 text-white/70">
            <Layout size={16} />
          </div>
          <span className="text-xs text-white/90 truncate font-medium">
            {window.title}
          </span>
        </button>
      ))}
    </div>
  );
};
