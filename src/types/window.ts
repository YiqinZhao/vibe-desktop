export interface WindowState {
  id: string;
  title: string;
  position: { x: number; y: number };
  dimensions: { width: number; height: number };
  zIndex: number;
  isFocused: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  icon?: string;
}

export interface WindowStore {
  windows: WindowState[];
  maxZIndex: number;
  addWindow: (window: Omit<WindowState, 'zIndex' | 'isFocused' | 'isMinimized' | 'isMaximized'>) => void;
  removeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindow: (id: string, updates: Partial<Pick<WindowState, 'position' | 'dimensions'>>) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
}
