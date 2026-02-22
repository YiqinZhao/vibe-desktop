# Vibe Desktop Roadmap

## Overview

A minimal Linux desktop environment built using web technologies (Electron/Chromium). The roadmap delivers a complete desktop experience in 3 phases: core window management → shell UI components → login/session/app compatibility.

## Phases

### Phase 1: Core Shell & Window Management
**Goal:** Users can create, move, resize, and manage application windows with decorated frames

**Dependencies:** None (foundation)

**Requirements:** WM-01, WM-02, WM-03, WM-04, WM-05, WM-06, WM-07, DEC-01, DEC-02, DEC-03

**Success Criteria:**
1. User can create new application windows that display in the desktop environment
2. User can drag windows by title bar to reposition them on screen
3. User can resize windows by dragging edges or corners
4. User can minimize windows to hide them, maximize to fill screen, and close to terminate
5. Windows maintain proper layering (z-order) when interacted with
6. Each title window displays a bar with application name and window control buttons
7. All window decorations follow a consistent visual theme

**Plans:** 3 plans
- [x] 01-01-PLAN.md — Scaffold project (Electron, React, Tailwind) and implement window store logic.
- [x] 01-02-PLAN.md — Implement Desktop UI and WindowFrame component with title bar decorations.
- [x] 01-03-PLAN.md — Finalize window management logic (focus, maximize/minimize) and visual polish.

---

### Phase 2: Desktop Shell UI
**Goal:** Users can interact with a complete desktop environment including wallpaper, icons, panel, and app launcher

**Dependencies:** Phase 1 (requires window management to function)

**Requirements:** DESK-01, DESK-02, DESK-03, DESK-04, PNL-01, PNL-02, PNL-03, PNL-04, PNL-05, LCHR-01, LCHR-02, LCHR-03, LCHR-04, TRAY-01, TRAY-02, TRAY-03

**Success Criteria:**
1. Desktop displays a wallpaper background on screen load
2. Desktop displays icons in a grid layout that users can arrange
3. Double-clicking desktop icons launches the associated application
4. Panel displays at screen edge with consistent positioning
5. Panel shows list of open windows; clicking brings window to foreground
6. Panel displays current time in system tray area
7. Panel provides accessible app launcher menu
8. App launcher displays list of installed applications parsed from .desktop files
9. Clicking application in launcher starts the application
10. System tray shows clock with current time and basic system status indicators

**Plans:** 3 plans
- [x] 02-01-PLAN.md — Implement Desktop surface with wallpaper, icon grid, and context menus.
- [x] 02-02-PLAN.md — Implement shell panel, taskbar with window list, and system tray.
- [x] 02-03-PLAN.md — Implement app launcher with search and panel integration.

---

### Phase 3: Login & Application Compatibility
**Goal:** Users can authenticate, start a session, run Linux GUI applications, and log out cleanly

**Dependencies:** Phase 2 (requires shell to display login and host apps)

**Requirements:** LOGN-01, LOGN-02, LOGN-03, LOGN-04, LAPP-01, LAPP-02, LAPP-03, LAPP-04, SESS-01, SESS-02, SESS-03

**Success Criteria:**
1. Desktop displays login screen on system startup
2. User can enter credentials to authenticate
3. Session starts and displays desktop after successful authentication
4. User can log out to return to login screen
5. User can launch standard Linux GUI applications from desktop/launcher
6. Linux applications run in their own windows managed by the desktop
7. Linux applications display with proper visual theming
8. Multiple Linux applications can run simultaneously
9. Desktop session initializes properly after login
10. User session persists if desktop shell restarts
11. Session terminates cleanly on logout without orphaned processes

**Plans:** 4 plans
- [x] 03-01-PLAN.md — Setup dependencies and implement PAM authentication with Login UI.
- [x] 03-02-PLAN.md — Implement session lifecycle management using systemd-logind via D-Bus.
- [x] 03-03-PLAN.md — Implement X11 window swallowing foundation and Sync-Layer positioning.
- [x] 03-04-PLAN.md — Implement real .desktop parsing and automatic launch-and-swallow flow.

---

## Progress

| Phase | Goal | Requirements | Status |
|-------|------|--------------|--------|
| 1 - Core Shell | Window management foundation | 10 | Complete |
| 2 - Desktop Shell | Complete UI environment | 16 | Complete |
| 3 - Login & Apps | Auth, session, Linux app compatibility | 11 | Complete |

---

## Coverage

- **Total v1 requirements:** 37
- **Mapped to phases:** 37 ✓
- **Unmapped:** 0 ✓

---

*Roadmap created: 2026-02-18*
