# VibeDesktop

## What This Is

VibeDesktop is a minimal Linux desktop environment (DE) built using web technology (Svelte) and a custom Wayland compositor. It aims to provide a "Deep" integration where native Linux GUI applications are wrapped in web-styled frames (CSS/HTML), allowing for a completely customizable desktop experience that feels like a modern web application but runs native software.

## Core Value

**Infinite Customization:** Every part of the desktop—from window frames to panels—is a Svelte component, allowing users to live-reload and restyle their entire environment using standard web skills (CSS/JS).

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] **Wayland Compositor**: A base compositor (likely wlroots-based) that can manage native surfaces.
- [ ] **Deep Integration**: The ability for the Svelte shell to draw custom title bars and borders around native X11/Wayland applications.
- [ ] **Svelte Shell**: A UI containing a Panel (Taskbar), App Launcher, and Notification system.
- [ ] **Hot Reloading**: The ability to update the Shell UI and CSS without restarting the user session or losing open windows.
- [ ] **System Tray**: Support for standard Linux App Indicators (libappindicator).
- [ ] **Integrated Settings**: A web-based settings app built into the shell to manage theme and behavior.

### Out of Scope

- **Multi-monitor support** — Focusing on a single-screen experience for the v1 prototype to reduce complexity.
- **Virtual Desktops (Workspaces)** — Sticking to a single workspace model for the initial release.
- **Login Manager (GDM/SDDM) Integration** — The project will start manually from a TTY for development convenience.
- **Interactive Wallpapers** — Support will be limited to static images in v1.

## Context

- **Tech Stack**: Wayland (Compositor), Svelte (Shell UI), Chromium/Electron (Browser Bridge).
- **Target User**: Web developers and power users who want a highly personalized Linux desktop.
- **Interaction**: Optimized for Mouse & Keyboard with floating window management.

## Constraints

- **Tech Stack**: Must use Chromium project as the rendering engine.
- **Performance**: The bridge between the Wayland compositor and the Web UI must be efficient enough to avoid window lag.
- **Architecture**: Must handle standard `xdg-shell` protocols for window management.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Wayland | Modern protocol, better control over surfaces and input vs X11 | — Pending |
| Deep Integration | Necessary to achieve "Infinite Customization" of native app windows | — Pending |
| Svelte | High performance, small bundle size, and great developer experience | — Pending |

---
*Last updated: 2026-02-18 after initialization*
