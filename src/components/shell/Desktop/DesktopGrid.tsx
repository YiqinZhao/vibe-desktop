import React from 'react';
import { 
  DndContext, 
  DragEndEvent, 
  useSensor, 
  useSensors, 
  PointerSensor,
  Modifier
} from '@dnd-kit/core';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';
import { useDesktopStore } from '../../../store/desktopStore';
import DesktopIcon from './DesktopIcon';
import DesktopContextMenu from './DesktopContextMenu';

const GRID_SIZE = 80;

const snapToGridModifier: Modifier = ({ transform }) => {
  return {
    ...transform,
    x: Math.round(transform.x / GRID_SIZE) * GRID_SIZE,
    y: Math.round(transform.y / GRID_SIZE) * GRID_SIZE,
  };
};

const DesktopGrid: React.FC = () => {
  const { icons, updateIconPosition } = useDesktopStore();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    const iconId = active.id as string;
    const icon = icons.find(i => i.id === iconId);
    
    if (icon) {
      const newX = Math.round((icon.position.x + delta.x) / GRID_SIZE) * GRID_SIZE;
      const newY = Math.round((icon.position.y + delta.y) / GRID_SIZE) * GRID_SIZE;
      
      updateIconPosition(iconId, newX, newY);
    }
  };

  return (
    <DesktopContextMenu>
      <div className="absolute inset-0 z-10 w-full h-full p-4 overflow-hidden">
        <DndContext 
          sensors={sensors} 
          onDragEnd={handleDragEnd}
          modifiers={[restrictToWindowEdges, snapToGridModifier]}
        >
          {icons.map((icon) => (
            <DesktopIcon key={icon.id} icon={icon} />
          ))}
        </DndContext>
      </div>
    </DesktopContextMenu>
  );
};

export default DesktopGrid;
