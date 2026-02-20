# Feature Research

**Domain:** Linux Desktop Environment
**Researched:** 2026-02-18
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Window Management | Core DE function — move, resize, minimize, maximize, close windows | HIGH | Requires X11/Wayland integration; foundation of desktop experience. Electron BrowserWindow API provides baseline |
| Window Decorations | Title bar, close/min/max buttons for visual identification | LOW | Can use native frame or custom web-based |
| Display Manager / Login | Users expect graphical login; required for session initialization | MEDIUM | Can use existing LightDM/SDDM or implement minimal web-based login |
| Panel/Taskbar | App launcher, window list, system controls — primary navigation | MEDIUM | Web-based UI feasible (validated by DoteWM project) |
| Desktop Surface | Wallpaper + icons — fundamental visual anchor | LOW | Simple web rendering; background image + grid of icons |
| System Tray | Clock, notifications, status icons — ambient info display | LOW | Electron Tray API; clock trivial, notifications need D-Bus |
| App Launcher | Menu to launch applications — primary entry point | LOW | Can parse .desktop files; grid or categorized menu |
| Run Linux GUI Apps | Must execute standard X11/Wayland applications in windows | HIGH | Requires X11 server (Xephyr) or Xwayland; critical for Linux app compatibility |
| Session Management | Start/stop desktop session, handle logout | MEDIUM | systemd user session integration or custom |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Web-Based UI Architecture | Unified theming via CSS, rapid iteration, modern animations | MEDIUM | Core value proposition — all UI uses web stack |
| Chromium Rendering | Leverage Chrome ecosystem, hardware acceleration, modern web standards | HIGH | CEF (Chromium Embedded Framework); similar to DoteWM approach |
| Lightweight Footprint | Target 200-400MB RAM (vs GNOME 1GB+) — appeals to power users | MEDIUM | Minimal dependencies; only essential components |
| Easy Theming | CSS-based theming enables rapid visual customization | LOW | Users can fork CSS themes; web dev familiarity |
| Live UI Updates | Hot reload without restart (Vite HMR) | LOW | Development velocity advantage |
| Native-like Web Apps | Desktop apps are just web apps; same tech stack | LOW | PWA support for installable apps |
| Terminal Emulator | Developer workflow support | MEDIUM | node-pty + xterm.js |
| Extension System | JavaScript plugins instead of compiled extensions | MEDIUM | Lower barrier to community contribution |
| Integrated Browser | Desktop includes browser as first-class app | LOW | Natural fit given Chromium base |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Full GNOME/KDE Feature Parity | Complete desktop appeal | Scope creep; reinvents wheel | Focus on core DE functions first |
| Built-in Office Suite | All-in-one productivity | Bloat; maintenance burden | Integrate OnlyOffice/WebODF as optional app |
| Built-in Media Player | Complete package | Duplication; Linux has excellent players | Don't include; let users choose |
| Complex File Manager | Full desktop experience | Nautilus/Dolphin are massive; scope creep | Simple launcher + file dialogs only |
| Full System Settings GUI | All DEs have settings apps | Large scope; diverges from minimal | CLI config or minimal web UI |
| Print Server | Traditional expectation | Complex CUPS integration | Network print dialog only |
| Bluetooth Manager | Standard tray expectation | Stack complexity | Minimal icon only, delegate to system |
| Custom Display Server | Complete control | Massive undertaking | Use existing X11/Wayland |
| Native Widget Toolkit | Familiar patterns | Defeats web-based value proposition | Pure web components |
| Mobile/Touch Optimization | Cross-device appeal | Different interaction paradigm | Desktop-only input model |

## Feature Dependencies

```
Window Management
    └──requires──> X11 Server / Xwayland
    └──requires──> Session Initialization

Panel/Taskbar
    └──requires──> Window Management (for window list)
    └──enhances──> App Launcher (integrated menu)

Desktop Surface
    └──requires──> Wallpaper Rendering (Chromium surface)

System Tray
    └──requires──> D-Bus session bus (for notifications)

App Launcher
    └──requires──> .desktop file parsing
    └──requires──> Process spawning

Run Linux GUI Apps
    └──requires──> X11 Server (Xephyr or similar)
    └──requires──> Window Management
    └──optional──> bubblewrap/container isolation

Terminal Emulator
    └──requires──> node-pty (pseudo-terminal)
    └──requires──> xterm.js (rendering)
```

### Dependency Notes

- **Window Management is foundational:** All other UI features depend on having working window placement, movement, and focus handling
- **X11 server is critical for running Linux apps:** Vibe Desktop needs to embed or spawn X11 server (Xephyr) to host traditional Linux GUI applications
- **Chromium/CEF enables web UI:** Allows web-based panel/tray without fighting GTK/Qt toolkits
- **Session management requires init integration:** Either systemd user sessions or custom session handling

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] **Window Management** — Basic stacking window manager with move/resize/close/minimize/maximize
- [ ] **Window Decorations** — Title bar with controls (web-based or native frame)
- [ ] **Display Manager** — Minimal login screen (can wrap existing LightDM)
- [ ] **Desktop Surface** — Wallpaper and desktop icons grid
- [ ] **Panel/Taskbar** — App launcher menu + window list
- [ ] **Run Linux Apps** — Launch X11 apps in embedded X server (Xephyr)
- [ ] **System Tray** — Clock + basic status indicator

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] **Terminal Emulator** — node-pty + xterm.js integration
- [ ] **Theming System** — CSS-based theme switching
- [ ] **Extensions API** — JavaScript plugin system
- [ ] **Notifications** — D-Bus notification integration
- [ ] **PWA Support** — Installable web apps as desktop apps

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **Multi-monitor Support** — Extended display via XRandR/Wayland
- [ ] **File Manager** — Web-based file browser
- [ ] **Settings App** — Configuration UI
- [ ] **Containerized Apps** — bubblewrap isolation for security
- [ ] **Wayland Compositor** — Future Wayland support

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Window Management | HIGH | HIGH | P1 |
| Window Decorations | HIGH | LOW | P1 |
| Display Manager/Login | HIGH | MEDIUM | P1 |
| Desktop Surface | HIGH | LOW | P1 |
| Panel/Taskbar | HIGH | MEDIUM | P1 |
| Run Linux GUI Apps | HIGH | HIGH | P1 |
| System Tray | MEDIUM | LOW | P2 |
| App Launcher | MEDIUM | LOW | P2 |
| Session Management | MEDIUM | MEDIUM | P2 |
| Web-Based UI | HIGH | MEDIUM | P1 |
| Lightweight Footprint | HIGH | MEDIUM | P1 |
| Live UI Updates | MEDIUM | LOW | P1 |
| Terminal Emulator | MEDIUM | MEDIUM | P2 |
| Easy Theming | MEDIUM | LOW | P2 |
| Extension System | MEDIUM | MEDIUM | P3 |
| Multi-monitor | MEDIUM | HIGH | P3 |
| File Manager | MEDIUM | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | XFCE | GNOME | KDE Plasma | Vibe Desktop (Our Approach) |
|---------|------|-------|------------|------------------------------|
| Window Management | xfwm4 (compositing) | Mutter | KWin | Custom via Electron/Chromium |
| Window Decorations | GTK theme | libadwaita | KWin decorations | Native or custom web |
| Panel | xfce4-panel | gnome-shell | Plasma panels | Web-based via Chromium |
| File Manager | Thunar | Nautilus | Dolphin | Minimal launcher only |
| Display Manager | LightDM | GDM | SDDM | Minimal or wrap existing |
| Session | xfce4-session | gnome-session | Plasma-session | systemd or custom |
| Theming | GTK themes | GNOME themes | QML themes | CSS themes |
| Resource Usage | ~300MB | ~1GB | ~700MB | Target 200-400MB |
| Tech Base | GTK2/3 | GTK4/libadwaita | Qt | Chromium/Electron |

### Differentiation Strategy

Unlike XFCE (minimal but traditional), GNOME/KDE (full-featured but heavy), Vibe Desktop's differentiation:

1. **Web-first architecture** — All UI in HTML/CSS/JS (unique in Linux DE space; validated by DoteWM project)
2. **Chromium ecosystem** — Hardware acceleration, web standards, extension ecosystem
3. **Lightweight + modern** — Lighter than GNOME/KDE, more modern UI than XFCE
4. **Live development** — HMR for instant UI iteration

## Sources

- ArchWiki: Comparison of desktop environments (2026) — https://wiki.archlinux.org/title/Comparison_of_desktop_environments
- DoteWM project (web-based window manager proof-of-concept) — https://github.com/FoxMoss/DoteWM/
- XFCE, GNOME, KDE feature comparisons (2025)
- x11docker, bubblewrap for containerized GUI apps
- Linux desktop environment component breakdown (Ubuntu OpenBox guide)
- freedesktop.org standards for desktop environments

---
*Feature research for: Linux Desktop Environment*
*Researched: 2026-02-18*
