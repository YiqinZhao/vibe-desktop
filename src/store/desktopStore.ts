import { create } from 'zustand';

export interface DesktopIcon {
  id: string;
  name: string;
  icon: string;
  position: { x: number; y: number };
  command: string;
}

export interface AppMetadata {
  id: string;
  name: string;
  icon: string;
  description: string;
  command: string;
}

interface DesktopStore {
  icons: DesktopIcon[];
  apps: AppMetadata[];
  isLauncherOpen: boolean;
  updateIconPosition: (id: string, x: number, y: number) => void;
  addIcon: (icon: Omit<DesktopIcon, 'id'>) => void;
  removeIcon: (id: string) => void;
  renameIcon: (id: string, newName: string) => void;
  toggleLauncher: (open?: boolean) => void;
  fetchApps: () => Promise<void>;
}

export const useDesktopStore = create<DesktopStore>((set) => ({
  icons: [
    // ... (keep existing icons)
    {
      id: 'terminal',
      name: 'Terminal',
      icon: 'Terminal',
      position: { x: 20, y: 20 },
      command: 'terminal',
    },
    {
      id: 'settings',
      name: 'Settings',
      icon: 'Settings',
      position: { x: 20, y: 120 },
      command: 'settings',
    },
    {
      id: 'browser',
      name: 'Browser',
      icon: 'Globe',
      position: { x: 20, y: 220 },
      command: 'browser',
    },
  ],
  apps: [
    {
      id: 'terminal',
      name: 'Terminal',
      icon: 'Terminal',
      description: 'System terminal emulator',
      command: 'terminal',
    },
    {
      id: 'browser',
      name: 'Web Browser',
      icon: 'Globe',
      description: 'Browse the internet',
      command: 'browser',
    },
    {
      id: 'files',
      name: 'Files',
      icon: 'Folder',
      description: 'Manage your files',
      command: 'files',
    },
    {
      id: 'settings',
      name: 'Settings',
      icon: 'Settings',
      description: 'System configuration',
      command: 'settings',
    },
    {
      id: 'editor',
      name: 'Text Editor',
      icon: 'FileText',
      description: 'Edit text files',
      command: 'editor',
    },
  ],
  isLauncherOpen: false,

  updateIconPosition: (id, x, y) => set((state) => ({
    icons: state.icons.map((icon) =>
      icon.id === id ? { ...icon, position: { x, y } } : icon
    ),
  })),

  addIcon: (icon) => set((state) => ({
    icons: [
      ...state.icons,
      { ...icon, id: Math.random().toString(36).substring(7) },
    ],
  })),

  removeIcon: (id) => set((state) => ({
    icons: state.icons.filter((icon) => icon.id !== id),
  })),

  renameIcon: (id, newName) => set((state) => ({
    icons: state.icons.map((icon) =>
      icon.id === id ? { ...icon, name: newName } : icon
    ),
  })),

  toggleLauncher: (open) => set((state) => ({
    isLauncherOpen: open === undefined ? !state.isLauncherOpen : open
  })),

  fetchApps: async () => {
    try {
      const apps = await (window as any).electronAPI.app.getApps();
      if (apps) {
        set({ apps });
      }
    } catch (error) {
      console.error('Failed to fetch apps:', error);
    }
  },
}));
