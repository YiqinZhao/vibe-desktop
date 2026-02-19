# Phase 1: Core Shell & Window Management - Research

**Researched:** 2026-02-19
**Domain:** Web-based Desktop Environment Shell & Window Management
**Confidence:** HIGH

## Summary

Phase 1 establishes the foundational "Web-based Shell" for the Vibe Desktop. The primary technical challenge is implementing a robust window management system (WMS) within a single Chromium instance (via Electron) that behaves like a traditional desktop environment. 

Research indicates that a "Single Fullscreen Window" approach using React and specialized windowing libraries is the most efficient and themeable method. This approach allows for total control over window decorations (DEC-01 to DEC-03) and z-order (WM-07) using standard web technologies. For native app integration, a "Composite Manager" pattern will be required in later phases, but the Phase 1 architecture must support "Internal Window" abstractions that can later host either web content or native app streams.

**Primary recommendation:** Use **Electron** with **React** and **Zustand** for state management, leveraging **react-rnd** for the heavy lifting of dragging and resizing logic.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Electron | Latest (33.x+) | Application Runtime | Industry standard for "Chromium as base" desktop apps. |
| React | 18.x/19.x | UI Library | Mature ecosystem for component-based window management. |
| Zustand | 5.x | State Management | Low-boilerplate, high-performance state management ideal for rapid window updates. |
| TypeScript | 5.x | Language | Essential for managing complex window state and types. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| react-rnd | 10.x | Drag & Resize | Standard for resizable/draggable React components with bounds and grids. |
| Tailwind CSS | 3.x/4.x | Styling | Perfect for ensuring "consistent visual theme" (DEC-03) via utility classes. |
| Framer Motion | 11.x | Animations | Standard for smooth minimize/maximize and focus transitions. |
| Lucide React | Latest | Icons | High-quality, consistent icon set for window controls (DEC-02). |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| react-rnd | react-draggable | `react-draggable` doesn't handle resizing; would require hand-rolling resize logic. |
| Redux | Context API | Context API can lead to unnecessary re-renders in high-frequency scenarios (dragging). |
| Native Windows | Frameless Windows | Managing multiple Electron windows is resource-heavy and makes consistent cross-window theming harder. |

**Installation:**
```bash
npm install react-rnd zustand framer-motion lucide-react clsx tailwind-merge
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── desktop/         # Main container and wallpaper
│   ├── shell/           # Taskbar, Panels, Menu
│   └── window/          # Window Frame, TitleBar, ResizeHandles
├── store/
│   └── useWindowStore.ts # Centralized window state (Zustand)
├── hooks/
│   └── useWindowManager.ts # Window focus/z-index logic
└── types/
    └── window.ts        # WindowState and App types
```

### Pattern 1: Centralized Window Registry (Zustand)
**What:** Maintain an array of window objects in a global store. Each window tracks its own dimensions, position, and state (minimized, maximized, focused).
**When to use:** Always. Essential for WM-01 to WM-07.
**Example:**
```typescript
interface WindowState {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  isFocused: boolean;
}
```

### Anti-Patterns to Avoid
- **Hardcoded Z-Indexes:** Never use static z-index values. Use a dynamic "bring to front" system that increments or reorders an array.
- **Direct DOM Manipulation for Resizing:** Let `react-rnd` handle the state updates to avoid syncing issues between React and the DOM.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Dragging/Resizing | Custom MouseEvents | `react-rnd` | Edge cases like bounds, multi-corner resizing, and performance optimization are solved. |
| Iconography | Custom SVGs | `lucide-react` | Ensures DEC-02 requirements (close/min/max buttons) look professional and consistent. |
| State Synchronization | Custom Event Bus | `Zustand` | Built-in selector optimization prevents desktop-wide re-renders. |

**Key insight:** Resizing a window while maintaining a consistent visual frame and handling constraints (min width/height) is deceptively complex. `react-rnd` handles the math and performance optimizations (using transforms).

## Common Pitfalls

### Pitfall 1: Event Bubbling in Window Frames
**What goes wrong:** Clicking the "Close" button also triggers a "Focus" event on the window, or dragging the window moves the content underneath.
**Why it happens:** Standard DOM event bubbling.
**How to avoid:** Use `e.stopPropagation()` in title bar buttons and use `dragHandle` prop in `react-rnd` to restrict dragging to the title bar only.

### Pitfall 2: Memory Leaks with Many Windows
**What goes wrong:** Closing a window doesn't fully unmount or clear state.
**Why it happens:** Leftover references in the global state or event listeners.
**How to avoid:** Ensure `removeWindow` correctly filters the state and triggers component unmounting.

### Pitfall 3: Z-Index Saturation
**What goes wrong:** Z-index values grow infinitely.
**Why it happens:** Simple "max(zIndex) + 1" logic.
**How to avoid:** Normalize z-indexes occasionally or use an array-index based z-order.

## Code Examples

Verified patterns for Phase 1:

### 1. Simple Window Store (Zustand)
```typescript
import { create } from 'zustand';

export const useWindowStore = create((set) => ({
  windows: [],
  focusWindow: (id) => set((state) => ({
    windows: state.windows.map(w => ({
      ...w,
      isFocused: w.id === id,
      zIndex: w.id === id ? Math.max(...state.windows.map(win => win.zIndex)) + 1 : w.zIndex
    }))
  })),
  // ... addWindow, removeWindow, updateWindow
}));
```

### 2. Window Component with react-rnd
```tsx
import { Rnd } from 'react-rnd';

export const WindowFrame = ({ window }) => {
  return (
    <Rnd
      size={{ width: window.width, height: window.height }}
      position={{ x: window.x, y: window.y }}
      dragHandleClassName="window-drag-handle"
      bounds="parent"
      enableResizing={!window.isMaximized}
      onDragStop={(e, d) => updateWindow(window.id, { x: d.x, y: d.y })}
      onResizeStop={(e, direction, ref, delta, position) => {
        updateWindow(window.id, {
          width: ref.offsetWidth,
          height: ref.offsetHeight,
          ...position,
        });
      }}
      style={{ zIndex: window.zIndex }}
    >
      <div className="window-decoration flex flex-col h-full border border-gray-700 rounded-t-lg overflow-hidden shadow-xl">
        <div className="window-drag-handle bg-gray-800 p-2 flex justify-between items-center cursor-default">
          <span className="text-sm font-medium">{window.title}</span>
          <div className="flex gap-2">
             <MinimizeButton onClick={() => minimize(window.id)} />
             <MaximizeButton onClick={() => maximize(window.id)} />
             <CloseButton onClick={() => close(window.id)} />
          </div>
        </div>
        <div className="flex-1 bg-white overflow-auto">
          {/* Window Content */}
        </div>
      </div>
    </Rnd>
  );
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Multi-Window Electron | Single-Window + React MDI | ~2020 | Significant memory savings; better animation control. |
| Global Redux Store | Zustand / Jotai | ~2022 | Reduced boilerplate; faster development. |
| Float-based layout | CSS Grid / Flexbox | ~2018 | Easier window positioning and taskbar management. |

## Open Questions

1. **Native App Hosting Strategy**
   - What we know: Running native apps requires a bridge (X11/Wayland).
   - What's unclear: The best way to "capture" these windows into a React component.
   - Recommendation: Research **Xwayland + GreenField** or **Xvfb + node-x11** in Phase 2. Phase 1 should use "Placeholder" components.
2. **Persistence**
   - What we know: Users expect windows to be in the same place after restart.
   - What's unclear: Should this be in Phase 1?
   - Recommendation: Add a basic `localStorage` persistence for window positions to the store in Phase 1.

## Sources

### Primary (HIGH confidence)
- [React-Rnd Documentation](https://github.com/bokuweb/react-rnd) - Comprehensive resize/drag capabilities.
- [Zustand Documentation](https://zustand-demo.pmnd.rs/) - State management patterns.
- [Electron Docs](https://www.electronjs.org/docs/latest) - Linux specific configurations.

### Secondary (MEDIUM confidence)
- [GreenField Project](https://github.com/udevbe/greenfield) - Reference for Web-based Wayland compositors (relevant for native apps).
- [Dustin Brett's daedalOS](https://github.com/DustinBrett/daedalOS) - State of the art example of a React-based desktop environment.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Very stable technologies.
- Architecture: HIGH - Proven pattern for web desktops.
- Pitfalls: MEDIUM - Mostly implementation details that require care.

**Research date:** 2026-02-19
**Valid until:** 2026-03-20
