import React from 'react';
import { Clock } from './Clock';
import { Taskbar } from './Taskbar';

export const Panel: React.FC = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-12 bg-black/40 backdrop-blur-md border-t border-white/10 flex items-center justify-between px-2 z-[1000] select-none">
      <div className="flex-1 flex items-center h-full overflow-hidden">
        <Taskbar />
      </div>
      <div className="flex items-center h-full">
        {/* Task 3 will add SystemTray here */}
        <Clock />
      </div>
    </div>
  );
};
