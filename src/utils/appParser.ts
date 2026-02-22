import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { AppMetadata } from '../store/desktopStore';

/**
 * Real implementation to parse .desktop files from system directories.
 * This should only be called from the Main process.
 */
export const parseDesktopFiles = async (): Promise<AppMetadata[]> => {
  const appDirs = [
    '/usr/share/applications',
    path.join(os.homedir(), '.local/share/applications')
  ];

  const apps: AppMetadata[] = [];
  const seenExecs = new Set<string>();

  for (const dir of appDirs) {
    if (!fs.existsSync(dir)) continue;

    try {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        if (!file.endsWith('.desktop')) continue;

        try {
          const filePath = path.join(dir, file);
          const content = fs.readFileSync(filePath, 'utf-8');
          const app = parseDesktopContent(content, file);
          
          if (app && !seenExecs.has(app.command)) {
            apps.push(app);
            seenExecs.add(app.command);
          }
        } catch (err) {
          // Skip files that can't be read or parsed
        }
      }
    } catch (err) {
      console.error(`Error reading directory ${dir}:`, err);
    }
  }

  // Sort apps by name
  return apps.sort((a, b) => a.name.localeCompare(b.name));
};

function parseDesktopContent(content: string, filename: string): AppMetadata | null {
  const lines = content.split('\n');
  let inDesktopEntry = false;
  const data: Record<string, string> = {};

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (trimmed === '[Desktop Entry]') {
      inDesktopEntry = true;
      continue;
    } else if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      inDesktopEntry = false;
      continue;
    }

    if (inDesktopEntry && trimmed.includes('=')) {
      const index = trimmed.indexOf('=');
      const key = trimmed.substring(0, index).trim();
      const value = trimmed.substring(index + 1).trim();
      
      // We only care about the first occurrence of these keys in the [Desktop Entry] section
      if (!data[key]) {
        data[key] = value;
      }
    }
  }

  if (!data.Name || !data.Exec || data.NoDisplay === 'true' || data.Type === 'Directory') {
    return null;
  }

  // Clean up Exec line (remove field codes like %f, %u, %F, %U, etc.)
  // See: https://specifications.freedesktop.org/desktop-entry-spec/desktop-entry-spec-latest.html#exec-variables
  const command = data.Exec.replace(/%[fFuUikne]/g, '').trim();

  return {
    id: filename.replace('.desktop', ''),
    name: data.Name,
    icon: data.Icon || 'Package',
    description: data.Comment || '',
    command: command
  };
}
