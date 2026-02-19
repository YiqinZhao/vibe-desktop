import { AppMetadata } from '../store/desktopStore';

/**
 * Mock helper to parse .desktop files.
 * In a real implementation, this would read from /usr/share/applications
 * or similar directories via Electron's main process.
 */
export const parseDesktopFiles = async (): Promise<AppMetadata[]> => {
  // Mocking the delay of reading files
  await new Promise(resolve => setTimeout(resolve, 100));

  return [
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
  ];
};
