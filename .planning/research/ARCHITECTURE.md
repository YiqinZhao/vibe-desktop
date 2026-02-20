# Architecture Research

**Domain:** Linux Desktop Environment
**Researched:** 2026-02-18
**Confidence:** HIGH

## Standard Architecture

### System Overview

Linux desktop environments follow a layered architecture from kernel to user-facing applications:

```
┌─────────────────────────────────────────────────────────────┐
│                    Desktop Environment                       │
│  (GNOME Shell, KDE Plasma, XFCE, Custom - Vibe Desktop)    │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Window       │  │ Panel/       │  │ System       │      │
│  │ Manager      │  │ Dock         │  │ Services     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
├─────────────────────────────────────────────────────────────┤
│                    Compositor / Display Server              │
│  (X11 Server OR Wayland Compositor)                        │
├─────────────────────────────────────────────────────────────┤
│                    Kernel Subsystems                        │
│  (KMS - Kernel Mode Setting, evdev, DRM)                   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|----------------------|
| **Display Server** | Manages graphics output, input devices, and screen rendering | X11 (X.Org) or Wayland compositor |
| **Window Manager** | Controls window placement, sizing, decorations, and focus | Tiling (i3, sway) or stacking (Mutter, KWin) |
| **Compositor** | Composites windows into final frame, handles effects/transparency | Built into DE or standalone (picom, compton) |
| **Panel/Dock** | Provides taskbar, system tray, app launcher | Custom or panel app (xfce4-panel, budgie-desktop) |
| **System Services** | Settings, notifications, session management | D-Bus services, systemd user sessions |
| **Display Manager** | Graphical login screen, session selection | GDM, SDDM, LightDM |

## Vibe Desktop Architecture

### Chromium-Based Approach

Vibe Desktop differs from traditional DEs by using Chromium as the primary rendering engine:

```
┌─────────────────────────────────────────────────────────────┐
│                    Vibe Desktop UI                           │
│  (Web Technologies: HTML/CSS/JS rendered in Chromium)       │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐  │
│  │                Chromium Browser Engine                │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │  │
│  │  │ Desktop UI  │  │ App Windows │  │ System Tray│   │  │
│  │  │ (Web View)  │  │ (Web Views) │  │ (Web View)  │   │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘   │  │
│  └──────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Chromium Browser Process                 │  │
│  │  - Window Management IPC                             │  │
│  │  - Native Window Embedding (X/Wayland)              │  │
│  │  - GPU Process (KMS/DRM via OpenGL/EGL)             │  │
│  │  - Display Server Communication                       │  │
│  └──────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  Display Server (X11 or Wayland) / DRM/KMS                 │
└─────────────────────────────────────────────────────────────┘
```

### Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| **Desktop Shell** | Main UI container, panel, launcher, settings UI | Chromium renderers via IPC |
| **Window Manager** | Manages native window lifecycle, positioning, focus | Chromium browser process |
| **App Host** | Spawns/manages Linux app windows in separate Chromium instances | System apps via X11/Wayland |
| **System Bridge** | D-Bus integration, notifications, session management | System D-Bus, systemd |
| **Display Adapter** | Screen configuration, multi-monitor handling | KMS/DRM, display server |

### Data Flow

**User Interaction Flow:**
```
[User Input: Click/Typing]
    ↓
[Input Device → Kernel evdev]
    ↓
[Display Server / Wayland Compositor]
    ↓
[Chromium Browser Process]
    ↓
[Desktop Shell Renderer (Web)]
    ↓
[UI Response Rendered]
```

**Application Launch Flow:**
```
[User clicks app icon]
    ↓
[Desktop Shell (Web UI) → IPC → Browser Process]
    ↓
[Window Manager: Creates native window]
    ↓
[Linux App (external process) → Display Server]
    ↓
[App Window embedded or shown separately]
```

## Recommended Project Structure

```
vibe-desktop/
├── src/
│   ├── core/                    # Core Chromium integration
│   │   ├── browser/             # Browser process, window management
│   │   ├── gpu/                 # GPU process, display integration
│   │   └── ipc/                 # Inter-process communication
│   ├── ui/                      # Web-based UI components
│   │   ├── shell/               # Desktop shell (panel, launcher)
│   │   ├── components/          # Reusable UI components
│   │   └── styles/              # CSS/theming
│   ├── services/                # Backend services
│   │   ├── dbus/                # D-Bus integration
│   │   ├── display/             # Display/monitor management
│   │   └── session/             # Session management
│   ├── apps/                    # Application hosting
│   │   ├── host/                # Linux app window host
│   │   └── launcher/            # App discovery/launching
│   └── main/                    # Entry point, initialization
├── resources/                   # Static assets, icons
└── build/                       # Build configuration
```

### Structure Rationale

- **core/browser/:** Chromium browser process code - handles window lifecycle, IPC routing
- **ui/shell/:** The web-based desktop shell - panel, launcher, desktop - built with web technologies
- **services/:** System integration - D-Bus, display configuration, session management
- **apps/:** Linux application hosting - spawning apps in windows, managing them

## Architectural Patterns

### Pattern 1: Chromium as Display Server

**What:** Use Chromium's multi-process architecture to replace traditional X11/Wayland compositor roles
**When to use:** When building web-based desktop environments
**Trade-offs:**
- Pros: Modern rendering, web ecosystem, GPU acceleration, familiar dev experience
- Cons: Memory overhead from multiple Chromium instances, complexity of window embedding

**Example:**
```
// Desktop shell runs in main Chromium instance
// Apps run in separate Chromium instances or native windows
// Main instance controls window positions via IPC
```

### Pattern 2: Web UI + Native Bridge

**What:** Desktop UI built with web technologies, system access via native bridge
**When to use:** When UI needs web technologies but must integrate with Linux system
**Trade-offs:**
- Pros: Rapid UI development, web ecosystem, modern styling
- Cons: Native bridge complexity, potential latency in system calls

### Pattern 3: X/Window Embedding

**What:** Embed external Linux application windows into Chromium-managed desktop
**When to use:** When running standard Linux GUI applications
**Trade-offs:**
- Pros: Full Linux app compatibility
- Cons: Platform complexity, X11 vs Wayland differences

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Single user, single monitor | Basic Chromium + display server integration |
| Single user, multi-monitor | KMS/DRM multi-monitor support, window positioning |
| Multiple users, shared session | D-Bus session bus, systemd user session |

### Scaling Priorities

1. **Window management:** Managing multiple application windows efficiently
2. **Display integration:** Multi-monitor, hotplug, resolution changes
3. **Memory optimization:** Reducing Chromium overhead for multiple windows

## Anti-Patterns

### Anti-Pattern 1: Rebuilding Everything in Web

**What people do:** Trying to implement all desktop functionality in JavaScript within Chromium
**Why it's wrong:** Loses access to Linux desktop ecosystem, reinventing wheel, performance issues
**Do this instead:** Use Chromium for UI rendering, leverage existing Linux components for system integration (D-Bus, display server)

### Anti-Pattern 2: Ignoring Display Server

**What people do:** Building desktop without understanding X11/Wayland fundamentals
**Why it's wrong:** Display server is fundamental - windowing, input, output all depend on it
**Do this instead:** Decide on X11 vs Wayland target early, understand compositor requirements

### Anti-Pattern 3: Single Chromium Instance for Everything

**What people do:** Running all apps in same Chromium process
**Why it's wrong:** Security isolation issues, crash isolation problems, resource contention
**Do this instead:** Use Chromium's multi-process architecture properly - separate processes for shell, apps

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| X11 Server | X11 protocol via Chromium's X11 support | Legacy, but widely compatible |
| Wayland Compositor | Wayland protocol, DRM/KMS | Modern, better security |
| D-Bus | D-Bus IPC for system services | Notifications, settings, power |
| systemd | User session management | Startup, lifecycle |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Shell UI ↔ Browser Process | Chromium IPC (Mojo) | UI events, window commands |
| Browser Process ↔ Display Server | X11/Wayland protocol | Window management, input |
| App Host ↔ Linux Apps | X11/Wayland windows | App window embedding |

## Build Order Dependencies

```
1. Display Server Integration (X11 or Wayland)
   ↓ Required for: Window management
2. Chromium Browser Process Setup
   ↓ Required for: Desktop shell rendering
3. Desktop Shell (Web UI)
   ↓ Required for: UI, but needs:
4. Window Manager
   ↓ Requires: Display server
5. Application Hosting
   ↓ Requires: Window manager, display server
6. System Services (D-Bus, notifications)
   ↓ Independent, can parallel
```

## Sources

- [Wayland Architecture Documentation](https://wayland.freedesktop.org/docs/html/ch03.html) - HIGH
- [Arch Linux Wiki: Comparison of Desktop Environments](https://wiki.archlinux.org/title/Comparison_of_desktop_environments) - HIGH
- [X vs Wayland Architecture](https://wayland.freedesktop.org/architecture.html) - HIGH
- [Understanding Linux Desktop Components](https://thamizhelango.medium.com/understanding-linux-desktop-components-display-servers-compositors-window-managers-and-desktop-environments-e07c9c45dcce) - MEDIUM

---

*Architecture research for: Linux Desktop Environment*
*Researched: 2026-02-18*
