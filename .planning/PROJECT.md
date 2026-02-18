# Vibe Desktop

## What This Is

A minimal Linux desktop environment built using web technologies, based on the Chromium browser project. The desktop launches at system startup like XFCE or GNOME, provides window management, and allows running Linux GUI applications in separate windows. All UI elements are built with web technologies.

## Core Value

A lightweight, modern Linux desktop experience with web-based UI that leverages the Chromium ecosystem for rendering and application hosting.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Desktop environment launches at system startup
- [ ] Window management (create, move, resize, close windows)
- [ ] Taskbar/panel with application launcher
- [ ] Desktop with wallpaper and icons
- [ ] Ability to run Linux GUI applications in windows
- [ ] System tray with clock and basic utilities

### Out of Scope

- [Full GNOME/KDE feature parity] — Focusing on minimal viable desktop first
- [Mobile/touch optimization] — Desktop-focused input model
- [Wayland compositor] — X11/Chromium-based rendering initially

## Context

- **Tech Base**: Chromium browser project (the open-source foundation of Chrome)
- **Rendering**: All UI rendered via Chromium's web engine
- **Application Model**: Linux GUI apps run in windows, managed by the desktop shell
- **Target Users**: Linux users seeking a lightweight, modern web-tech desktop

## Constraints

- **Tech Stack**: Chromium-based — All UI uses web technologies (HTML/CSS/JS)
- **Compatibility**: Must run standard Linux GUI applications
- **Performance**: Must be lightweight enough to be viable as a desktop environment

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Chromium as base | Leverages mature web rendering, cross-platform support | — Pending |
| Web UI for all components | Enables modern UX, easier theming, rapid development | — Pending |

---
*Last updated: 2026-02-18 after initialization*
