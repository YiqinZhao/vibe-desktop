import { create } from 'zustand';

export interface NativeWindowInfo {
  windowId: string;
  xid: number;
  parentXid: number;
  isSwallowed: boolean;
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

interface NativeWindowStore {
  nativeWindows: Map<string, NativeWindowInfo>;
  
  // Add a swallowed window
  addSwallowedWindow: (windowId: string, xid: number, parentXid: number, bounds: NativeWindowInfo['bounds']) => void;
  
  // Remove a swallowed window
  removeSwallowedWindow: (windowId: string) => void;
  
  // Update bounds for a native window
  updateBounds: (windowId: string, bounds: Partial<NativeWindowInfo['bounds']>) => void;
  
  // Get native window info
  getNativeWindow: (windowId: string) => NativeWindowInfo | undefined;
  
  // Check if window is native
  isNative: (windowId: string) => boolean;
  
  // Get all native windows
  getAllNativeWindows: () => NativeWindowInfo[];
}

export const useNativeWindowStore = create<NativeWindowStore>((set, get) => ({
  nativeWindows: new Map(),

  addSwallowedWindow: (windowId, xid, parentXid, bounds) => 
    set((state) => {
      const newMap = new Map(state.nativeWindows);
      newMap.set(windowId, {
        windowId,
        xid,
        parentXid,
        isSwallowed: true,
        bounds,
      });
      return { nativeWindows: newMap };
    }),

  removeSwallowedWindow: (windowId) => 
    set((state) => {
      const newMap = new Map(state.nativeWindows);
      newMap.delete(windowId);
      return { nativeWindows: newMap };
    }),

  updateBounds: (windowId, bounds) => 
    set((state) => {
      const existing = state.nativeWindows.get(windowId);
      if (!existing) return state;
      
      const newMap = new Map(state.nativeWindows);
      newMap.set(windowId, {
        ...existing,
        bounds: { ...existing.bounds, ...bounds },
      });
      return { nativeWindows: newMap };
    }),

  getNativeWindow: (windowId) => get().nativeWindows.get(windowId),

  isNative: (windowId) => get().nativeWindows.has(windowId),

  getAllNativeWindows: () => Array.from(get().nativeWindows.values()),
}));
