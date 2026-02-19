import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import * as Icons from 'lucide-react';
import { useWindowStore } from '../../../store/useWindowStore';
import { DesktopIcon as DesktopIconType } from '../../../store/desktopStore';
import IconContextMenu from './IconContextMenu';

interface DesktopIconProps {
  icon: DesktopIconType;
}

const DesktopIcon: React.FC<DesktopIconProps> = ({ icon }) => {
  const { addWindow, windows } = useWindowStore();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: icon.id,
    data: icon,
  });

  const IconComponent = (Icons as any)[icon.icon] || Icons.File;

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    addWindow({
      id: Math.random().toString(36).substring(7),
      title: icon.name,
      position: { x: 100 + windows.length * 40, y: 100 + windows.length * 40 },
      dimensions: { width: 500, height: 400 },
    });
  };

  return (
    <IconContextMenu icon={icon}>
      <div
        ref={setNodeRef}
        style={{
          ...style,
          position: 'absolute',
          left: icon.position.x,
          top: icon.position.y,
          opacity: isDragging ? 0.5 : 1,
        }}
        className={`flex flex-col items-center justify-center w-20 h-24 rounded-lg cursor-pointer transition-colors hover:bg-white/10 ${
          isDragging ? 'z-50' : 'z-20'
        }`}
        onDoubleClick={handleDoubleClick}
        {...listeners}
        {...attributes}
      >
        <div className="flex items-center justify-center w-12 h-12 mb-1 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl border border-white/10 shadow-lg backdrop-blur-sm">
          <IconComponent className="w-8 h-8 text-white drop-shadow-md" strokeWidth={1.5} />
        </div>
        <span className="text-[11px] font-medium text-white text-center px-1 drop-shadow-sm line-clamp-2 leading-tight">
          {icon.name}
        </span>
      </div>
    </IconContextMenu>
  );
};

export default DesktopIcon;
