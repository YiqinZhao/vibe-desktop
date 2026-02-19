# Phase 2: Desktop Shell UI - Research

**Researched:** 2026-02-19
**Domain:** Electron Web Shell / Desktop UI
**Confidence:** HIGH

## Summary

Phase 2 focuses on transforming the window manager into a full desktop environment. This involves implementing the visual layers that surround windows: the desktop background (wallpaper), an interactive icon grid, a persistent system panel (taskbar), and an application launcher.

The primary technical challenge is managing the spatial layout and interactivity of desktop icons alongside the existing window management system. Using modern React libraries for drag-and-drop and accessible UI primitives is critical to avoid "UI jank" and complex state management bugs.

**Primary recommendation:** Use `@dnd-kit/core` for the desktop icon grid and `@radix-ui/react-context-menu` for all shell-level right-click interactions.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@dnd-kit/core` | ^6.1.0 | Desktop Icon Drag & Drop | Modular, lightweight, and supports complex collision/snapping logic better than legacy solutions. |
| `@radix-ui/react-context-menu` | ^2.1.5 | Shell Context Menus | Industry standard for accessible, robust, and easily themed context menus. |
| `date-fns` | ^3.6.0 | Clock Formatting | Lightweight and reliable for local time/date display. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `lucide-react` | ^0.363.0 | System Icons | Use for Start button, Tray icons (Volume, WiFi), and default app icons. |
| `framer-motion` | ^11.0.24 | Menu Transitions | Use for App Launcher slide-in and Taskbar hover effects. |

**Installation:**
```bash
npm install @dnd-kit/core @radix-ui/react-context-menu date-fns
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── shell/
│   │   ├── Desktop/           # Wallpaper and Icon Grid
│   │   │   ├── DesktopIcon.tsx
│   │   │   ├── DesktopGrid.tsx
│   │   │   └── Wallpaper.tsx
│   │   ├── Panel/             # Bottom Taskbar Area
│   │   │   ├── Taskbar.tsx
│   │   │   ├── StartButton.tsx
│   │   │   ├── Clock.tsx
│   │   │   └── SystemTray.tsx
│   │   └── Launcher/          # App Launcher / Start Menu
│   │       ├── AppLauncher.tsx
│   │       └── SearchBar.tsx
```

### Pattern 1: Multi-Layer Z-Index Strategy
To ensure consistent stacking across windows, menus, and the panel, a strict z-index scale must be followed:

| Layer | Z-Index | Component |
|-------|---------|-----------|
| Wallpaper | -1 | `Wallpaper.tsx` |
| Desktop | 10 | `DesktopGrid.tsx` |
| Windows | 100-999 | Managed by `useWindowStore.maxZIndex` |
| Panel | 1000 | `Panel.tsx` |
| Overlays | 1100 | `AppLauncher.tsx` |
| Context/Menus| 2000 | Radix Context Menus |

### Pattern 2: Icon Snapping (dnd-kit)
Desktop icons should snap to a grid. Use `@dnd-kit` with a custom `snapToGrid` modifier.
```typescript
// Source: https://docs.dndkit.com/api-documentation/modifiers#snap-to-grid
const gridSize = 80;
const snapToGridModifier = createSnapModifier(gridSize);
```

### Anti-Patterns to Avoid
- **Global `window.onclick` for menus:** Use Radix UI primitives which handle outside clicks and escape keys out-of-the-box.
- **Absolute pixel positioning for all icons in state:** Use a grid coordinate system (row/col) in the store to make it responsive, then map to pixels in the renderer.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Drag & Drop Collision | Custom mouse offset logic | `@dnd-kit` | Handles touch, pointer events, and multiple collision algorithms (rect, center, etc). |
| Context Menu Portals | `absolute` positioned divs | Radix Context Menu | Radix handles viewport collisions (menu opening off-screen) and focus trapping. |

## Common Pitfalls

### Pitfall 1: Event Bubbling on Desktop
**What goes wrong:** Right-clicking an icon triggers both the icon context menu and the desktop background context menu.
**How to avoid:** Use `e.stopPropagation()` in the icon's context menu trigger, or rely on Radix's nested trigger handling.

### Pitfall 2: App Launcher Focus
**What goes wrong:** When the launcher opens, the search bar is not focused, requiring an extra click.
**How to avoid:** Use `autoFocus` on the input and ensure the launcher uses a focus-trap (Radix `Dialog` or `FocusScope` is recommended).

## Code Examples

### App Launcher Transition (Framer Motion)
```typescript
// Source: https://www.framer.com/motion/animate-presence/
<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 300 }}
      className="absolute bottom-16 left-4 w-96 h-[500px] bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl"
    >
      <AppLauncherContent />
    </motion.div>
  )}
</AnimatePresence>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `react-draggable` | `@dnd-kit` | 2023+ | Better performance, modular architecture, hook-based. |
| Custom Menu Portals | Radix UI / Headless UI | 2022+ | Guaranteed accessibility and better developer experience. |

## Open Questions

1. **Native OS Tray Integration:** Do we need to mirror the Electron app's native tray icon into the web-based shell tray? 
   - *Recommendation:* Keep them separate for now. The shell tray is for internal "Vibe" status, while the OS tray is for the "Vibe" process itself.
2. **Icon Persistence:** Should icon positions be saved to disk immediately?
   - *Recommendation:* Add a `persist` middleware to the Zustand store in Phase 3 or late Phase 2.

## Sources

### Primary (HIGH confidence)
- [dnd-kit docs](https://dndkit.com/) - Collision detection and modifiers.
- [Radix UI docs](https://www.radix-ui.com/primitives/docs/components/context-menu) - Context menu implementation.
- [Framer Motion docs](https://www.framer.com/motion/) - Layout and presence animations.

### Secondary (MEDIUM confidence)
- [Electron Shell community patterns](https://github.com/search?q=electron+desktop+shell+react) - Observation of similar open-source projects (e.g., EmuOS, Dust).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Libraries are mature and widely used.
- Architecture: HIGH - Stacking and layering is standard for WM/Shells.
- Pitfalls: MEDIUM - Based on common React/Electron shell development experience.

**Research date:** 2026-02-19
**Valid until:** 2026-03-21
