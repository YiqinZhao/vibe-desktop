# State: Vibe Desktop

## Project Reference

**Core Value:** A lightweight, modern Linux desktop experience with web-based UI that leverages the Chromium ecosystem for rendering and application hosting.

**Current Focus:** Roadmap creation - deriving phases from requirements

## Current Position

- **Phase:** 03-login-application-compatibility
- **Plan:** 03-04 (Application Integration)
- **Status:** Complete
- **Progress:** [██████████] 100%

## Performance Metrics

| Metric | Value | Notes |
|--------|-------|-------|
| Requirements | 37 v1 | All mapped to 3 phases |
| Research | Complete | SUMMARY.md informs phase structure |
| Coverage | 100% | No orphaned requirements |
| Phase 01 P01 | 15 min | 2 tasks, 15 files |
| Phase 01 P02 | 12 min | 2 tasks, 5 files |
| Phase 01-core-shell-window-management P03 | 20 min | 3 tasks | 6 files |
| Phase 02-desktop-shell-ui P01 | 3 min | 3 tasks | 8 files |
| Phase 02-desktop-shell-ui P02 | 15 min | 3 tasks | 7 files |
| Phase 02-desktop-shell-ui P03 | 3 min | 3 tasks | 6 files |
| Phase 03-login-application-compatibility P01 | 15 min | 3 tasks | 7 files |
| Phase 03-login-application-compatibility P02 | TBD | | |
| Phase 03-login-application-compatibility P03 | 10 min | 3 tasks | 9 files |
| Phase 03-login-application-compatibility P02 | 10 min | 2 tasks | 3 files |
| Phase 03 P04 | 45 | 3 tasks | 12 files |

## Accumulated Context

### Key Decisions

| Decision | Rationale |
|----------|-----------|
| Chromium as base | Leverages mature web rendering |
| Web UI for all components | Modern UX, easier theming |
| 3-phase structure | Natural delivery boundaries from requirements |
| vite-plugin-electron | Simplified Electron+Vite integration |
| Centralized Window Store | Consistent state across shell components |
| Used react-rnd for window interactions | Leverages mature handling of drag/resize boundaries |
| Framer Motion transitions | Provides modern desktop feel for window state changes |
| Hidden state for minimized windows | Maintains lifecycle while hiding from desktop |
| Used @dnd-kit for desktop icons | Allows for easier grid snapping and custom drag-and-drop logic for surface elements |
| Radix UI Context Menus | Provides accessible and customizable right-click menus for the shell |
| Added minimizeAll to WindowStore | Support Show Desktop functionality centrally and consistently |
| Integrated launcher state into desktopStore | Centralized UI management for basic shell components |
| Used framer-motion for launcher | Provides smooth, modern desktop transitions |
| Used x11 npm package | X11 client library for native window reparenting |
| Implemented Sync-Layer pattern | ResizeObserver → IPC → X11 for position sync |
| Mock fallback for PAM | Supports development in environments without system headers |
| Zustand for Auth | Centralized authentication state management |
| dbus-next for session | Handled systemd-logind integration for session lifecycle |
| Fallback logout | Implemented process.exit(0) for non-systemd environments |
| Background window detection | Used _NET_WM_PID for automatic swallowing |
| Session persistence | Saved to userData/session.json for app restoration |

### Phase Structure Rationale

- **Phase 1:** Window management is foundation - everything else depends on it
- **Phase 2:** Shell UI components are interdependent (desktop, panel, launcher, tray)
- **Phase 3:** Login/session enable actual user workflow; Linux app compatibility builds on window management

### Research Flags

- Phase 1: Low risk - window management is well-understood
- Phase 2: Low risk - UI components are standard patterns
- Phase 3: Medium - Wayland vs X11 needs validation; xpra integration needs deeper research

## Session Continuity

**Last update:** 2026-02-20

**Stopped at:** Completed 03-04 (Application Integration) plan

**Next step:** Ready for next plan in Phase 03 or next phase.

---

*State updated: 2026-02-22 after 03-01 completion*
