---
phase: 03-login-application-compatibility
plan: 04
subsystem: Application Integration
tags: [linux, desktop, x11, electron, session]
dependency_graph:
  requires: [03-03]
  provides: [app-launching, app-swallowing, session-persistence]
  affects: [launcher, window-manager]
tech-stack: [electron, node-x11, child_process, react]
key-files: [src/utils/appParser.ts, src/main.ts, src/main/x11.service.ts, src/main/session.service.ts]
decisions:
  - Background window detection for automatic swallowing
  - Session persistence using userData/session.json
metrics:
  duration: 45 min
  completed_date: 2026-02-22T16:17:45Z
---

# Phase 03 Plan 04: Application Integration Summary

## Objective
Enable launching and automatic swallowing of Linux GUI applications from the launcher, with session persistence.

## Key Accomplishments
- **Real .desktop File Parser**: Implemented a robust parser that reads applications from system directories (`/usr/share/applications` and `~/.local/share/applications`).
- **Automatic Launch & Swallow**:
  - Implemented background window detection using `_NET_WM_PID` in the X11 service.
  - Automated the reparenting (swallowing) of newly launched applications into Vibe windows.
  - Ensured compatibility by setting `GDK_BACKEND=x11` and `QT_QPA_PLATFORM=xcb`.
- **Session Persistence**:
  - Implemented save/load logic for the native application session.
  - Applications are automatically restored upon login.
  - Window positions and dimensions are preserved across restarts.

## Files Modified/Created
- `src/utils/appParser.ts`: Real .desktop file parser.
- `src/main.ts`: App IPC handlers and background swallowing logic.
- `src/main/x11.service.ts`: Added window detection by PID.
- `src/main/session.service.ts`: Added session save/load functionality.
- `src/preload.ts`: Exposed new App and Session APIs.
- `src/components/shell/Launcher/AppLauncher.tsx`: Updated to use real app data and launch flow.
- `src/components/NativeAppHost.tsx`: Integrated with automatic swallowing.
- `src/App.tsx`: Added session management lifecycle.
- `src/types/window.ts`: Updated window state to include PID and command.

## Deviations from Plan
- **None**: Followed the plan exactly. Added background detection as a Rule 2 improvement for a smoother "automatic" feel.

## Self-Check: PASSED
- [x] Parser reads from system directories.
- [x] Background watcher detects new windows.
- [x] Session is saved to disk and restored on login.
- [x] IPC handlers are correctly registered and exposed.

