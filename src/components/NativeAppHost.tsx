import React, { useEffect, useRef, useCallback } from 'react';
import { useNativeWindowStore } from '../store/nativeWindowStore';

interface NativeAppHostProps {
  windowId: string;
  xid: number;
}

export const NativeAppHost: React.FC<NativeAppHostProps> = ({ windowId, xid }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const updateBounds = useNativeWindowStore((state) => state.updateBounds);
  const lastBoundsRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null);

  // Register frame with main process if we have a PID
  useEffect(() => {
    const checkPidAndRegister = async () => {
      const { windows } = (await import('../store/useWindowStore')).useWindowStore.getState();
      const winState = windows.find(w => w.id === windowId);
      
      if (winState && winState.pid && window.electronAPI?.app) {
        console.log(`[NativeAppHost] Registering frame for window ${windowId} (PID: ${winState.pid})`);
        (window.electronAPI.app as any).registerFrame(windowId, winState.pid);
      }
    };
    
    checkPidAndRegister();

    // Listen for swallow completion
    if ((window as any).ipcRenderer) {
      const listener = (_event: any, data: { windowId: string, xid: number }) => {
        if (data.windowId === windowId) {
          console.log(`[NativeAppHost] Successfully swallowed window ${windowId} (XID: ${data.xid})`);
          useNativeWindowStore.getState().addSwallowedWindow(
            windowId,
            data.xid,
            0, // parentXid is managed by main
            { x: 0, y: 0, width: 0, height: 0 }
          );
        }
      };

      (window as any).ipcRenderer.on('app:swallowed', listener);
      return () => {
        (window as any).ipcRenderer.off('app:swallowed', listener);
      };
    }
  }, [windowId]);

  // Send bounds update to main process via IPC
  const sendBoundsUpdate = useCallback(() => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    
    // Check if bounds actually changed
    const newBounds = {
      x: Math.round(rect.left),
      y: Math.round(rect.top),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    };

    // Only send if bounds changed significantly (more than 1px)
    if (
      lastBoundsRef.current &&
      Math.abs(lastBoundsRef.current.x - newBounds.x) < 2 &&
      Math.abs(lastBoundsRef.current.y - newBounds.x) < 2 &&
      Math.abs(lastBoundsRef.current.width - newBounds.width) < 2 &&
      Math.abs(lastBoundsRef.current.height - newBounds.height) < 2
    ) {
      return;
    }

    lastBoundsRef.current = newBounds;

    // Update store
    updateBounds(windowId, newBounds);

    // Send to main process via IPC
    if (window.electronAPI?.x11) {
      window.electronAPI.x11.updateBounds(windowId, newBounds);
    }
  }, [windowId, updateBounds]);

  // Set up ResizeObserver to detect bounds changes
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const rect = entry.target.getBoundingClientRect();
        
        // Store bounds and notify main process
        const newBounds = {
          x: Math.round(rect.left),
          y: Math.round(rect.top),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };

        lastBoundsRef.current = newBounds;
        updateBounds(windowId, newBounds);

        // Send to main process
        if (window.electronAPI?.x11) {
          window.electronAPI.x11.updateBounds(windowId, newBounds);
        }
      }
    });

    resizeObserver.observe(containerRef.current);

    // Also track position changes via IntersectionObserver for better accuracy
    const positionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            sendBoundsUpdate();
          }
        }
      },
      { threshold: 0 }
    );

    positionObserver.observe(containerRef.current);

    // Initial bounds update
    sendBoundsUpdate();

    return () => {
      resizeObserver.disconnect();
      positionObserver.disconnect();
    };
  }, [windowId, updateBounds, sendBoundsUpdate]);

  return (
    <div
      ref={containerRef}
      className="native-app-host"
      data-xid={xid}
      data-window-id={windowId}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        // Make the container transparent but clickable
        backgroundColor: 'transparent',
        pointerEvents: 'auto',
        // Ensure proper stacking
        zIndex: 0,
      }}
    >
      {/* 
        This is the "hole" where the native X11 app will be rendered.
        The X11 window is reparented to this container's X11 parent,
        and we sync bounds to keep it aligned.
      */}
      
      {/* Placeholder content - shown when no native app is connected */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.1)',
          border: '2px dashed rgba(255, 255, 255, 0.2)',
          borderRadius: '4px',
        }}
      >
        <span className="text-slate-500 text-sm">Native App Container</span>
      </div>
    </div>
  );
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    electronAPI?: {
      app?: {
        launch: (command: string, name: string) => Promise<{ pid: number }>;
        getApps: () => Promise<any[]>;
        registerFrame: (windowId: string, pid: number) => Promise<boolean>;
      };
      x11?: {
        updateBounds: (windowId: string, bounds: { x: number; y: number; width: number; height: number }) => void;
        swallow: (targetXid: number, windowId: string) => Promise<boolean>;
        unswallow: (windowId: string) => Promise<boolean>;
        setFocus: (windowId: string) => void;
        hideWindow: (windowId: string) => void;
        showWindow: (windowId: string) => void;
        getWindowList: () => Promise<Array<{ xid: number; name: string }>>;
        onBoundsUpdate: (callback: (data: { windowId: string; bounds: { x: number; y: number; width: number; height: number } }) => void) => void;
        onWindowDestroy: (callback: (data: { windowId: string }) => void) => void;
      };
    };
  }
}
