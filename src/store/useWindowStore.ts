import { create } from 'zustand';
import { WindowStore, WindowState } from '../types/window';

export const useWindowStore = create<WindowStore>((set) => ({
  windows: [],
  maxZIndex: 10,

  addWindow: (windowData) => set((state) => {
    const newZIndex = state.maxZIndex + 1;
    const newWindow: WindowState = {
      ...windowData,
      zIndex: newZIndex,
      isFocused: true,
      isMinimized: false,
      isMaximized: false,
    };

    // Unfocus all other windows
    const updatedWindows = state.windows.map(w => ({ ...w, isFocused: false }));
    
    return {
      windows: [...updatedWindows, newWindow],
      maxZIndex: newZIndex
    };
  }),

  removeWindow: (id) => set((state) => ({
    windows: state.windows.filter((w) => w.id !== id),
  })),

  focusWindow: (id) => set((state) => {
    const windowToFocus = state.windows.find(w => w.id === id);
    if (!windowToFocus || windowToFocus.isFocused) return state;

    const newZIndex = state.maxZIndex + 1;
    return {
      windows: state.windows.map((w) =>
        w.id === id
          ? { ...w, isFocused: true, zIndex: newZIndex, isMinimized: false }
          : { ...w, isFocused: false }
      ),
      maxZIndex: newZIndex,
    };
  }),

  updateWindow: (id, updates) => set((state) => ({
    windows: state.windows.map((w) =>
      w.id === id ? { ...w, ...updates } : w
    ),
  })),

  toggleMinimize: (id) => set((state) => ({
    windows: state.windows.map((w) =>
      w.id === id ? { ...w, isMinimized: !w.isMinimized, isFocused: !w.isMinimized ? true : false } : w
    ),
  })),

  toggleMaximize: (id) => set((state) => ({
    windows: state.windows.map((w) =>
      w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
    ),
  })),
}));
