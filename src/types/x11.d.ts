declare module 'x11' {
  export interface Display {
    client: Client;
    display: number;
    screen: Screen[];
    close(): void;
  }

  export interface Screen {
    root: number;
    width: number;
    height: number;
  }

  export interface Client {
    on(event: string, callback: (event: unknown) => void): void;
    ChangeWindowAttributes(window: number, options: { eventMask?: number }): void;
    ReparentWindow(window: number, parent: number, x: number, y: number): void;
    MapWindow(window: number): void;
    UnmapWindow(window: number): void;
    MoveResizeWindow(window: number, x: number, y: number, width: number, height: number): void;
    GetGeometry(window: number): { x: number; y: number; width: number; height: number; borderWidth: number };
    QueryTree(window: number): { root: number; parent: number; children: number[] };
    GetProperty(delete_: boolean, window: number, property: number, type: number, offset: number, length: number): { type: number; format: number; data: Buffer | null };
    SetInputFocus(window: number, revertTo: number, time: number): void;
    GetAtomName(atom: number): string;
    InternAtom(onlyIfExists: boolean, name: string, callback: (err: any, atom: number) => void): void;
    readonly Atoms: {
      WM_NAME: number;
      [key: string]: number;
    };
  }

  export function openDisplay(display?: string): Promise<Display | null>;
}
