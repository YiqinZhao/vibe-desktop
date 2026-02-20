# Stack Research

**Domain:** Linux Desktop Environment (Chromium-based)
**Researched:** 2026-02-18
**Confidence:** MEDIUM

## Recommended Stack

### Core Rendering Engine

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Electron | 40.x | Chromium runtime for desktop app | Most mature solution for Chromium-based desktop apps; powers VS Code, Slack, Discord. Supports Linux with Wayland (via flags). |
| CEF (Chromium Embedded Framework) | 5845+ | Direct Chromium embedding | More control than Electron; used by commercial apps; requires more setup but offers finer-grained control |
| WebKit2GTK | Latest | Lightweight alternative | Used by htmshell project; lighter than Chromium but not Chromium-based |

**Recommendation:** Use **Electron 40.x** as the primary approach. It's the most mature, has the best tooling, and the community is actively addressing Wayland issues (electron#39732, electron#44607). CEF is a viable alternative if you need deeper Chromium integration.

### Display Server / Compositor

| Technology | Purpose | Why |
|------------|---------|-----|
| Wayland (via Weston or Sway) | Modern display server protocol | Chromium has excellent Wayland support via exo/wayland components. Wayland is the future of Linux desktop. |
| X11 (X.org) | Legacy display server | Still widely used; XWayland provides compatibility. Electron defaults to X11 on Linux. |

**Recommendation:** Target **Wayland** as primary with **X11/XWayland** fallback for compatibility. Electron's native Wayland support is improving but still requires workarounds (use `--enable-features=UseOzonePlatform --ozone-platform=wayland`).

### Window Management

| Technology | Purpose | When to Use |
|------------|---------|-------------|
| bspwm | Tiling window manager | Lightweight, scriptable; pairs well with web-based DE |
| Sway | Wayland tiling WM | If going pure Wayland; i3-compatible |
| xdotool/xwininfo | X11 window control | For X11-based architecture |

**Recommendation:** Build custom window management in JavaScript using Electron's BrowserWindow API. For system-level window management (tiling, etc.), consider integrating with **bspwm** or **sway** as the underlying compositor.

### System Integration (Running Linux GUI Apps)

| Technology | Purpose | Why Recommended |
|------------|---------|----------------|
| Xpra | Run X11 apps remotely/embedded | Can embed X11 apps in web view; used by web-desktop-environment project |
| XWayland | X11 on Wayland | Provides compatibility for running standard Linux GUI apps |
| xpra + Electron | Combined approach | web-desktop-environment demonstrates this pattern successfully |

**Recommendation:** Use **XWayland** for running standard Linux GUI applications. For embedding GUI apps in the desktop, consider **xpra** (Xpra headless mode) combined with Electron's web views.

### Frontend Stack (UI)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React | 19.x | UI framework | Most mature web-based UI ecosystem; good for complex desktop UIs |
| Vite | 6.x | Build tool | Fast HMR, well-supported |
| TypeScript | 5.x | Type safety | Essential for maintainability |
| TailwindCSS | 4.x | Styling | Modern, efficient styling for desktop UIs |

**Recommendation:** **React 19 + Vite + TypeScript + TailwindCSS**. This is the industry standard for web-based desktop UIs.

### IPC / Communication

| Technology | Purpose | Why |
|------------|---------|-----|
| Electron IPC | Main/renderer communication | Built-in, reliable |
| socket.io / ws | Real-time communication | If building web-based architecture (like web-desktop-environment) |
| node-pty | PTY for terminal emulation | For building terminal apps in the desktop |

### Build & Packaging

| Technology | Purpose | Why |
|------------|---------|-----|
| electron-builder | App packaging | Industry standard; produces AppImage, deb, rpm |
| electron-forge | Alternative packaging | More modular approach |

**Recommendation:** **electron-builder** for packaging.

## Supporting Libraries

| Library | Purpose | When to Use |
|---------|---------|-------------|
| xdotool | Window manipulation | Need low-level X11 control |
| wmctrl | Window manager control | For managing window states |
| node-pty | Terminal emulation | Building terminal apps |
| xrandr | Display configuration | Multi-monitor support |
| dbus | System bus communication | System notifications, session management |
| udev | Device management | Hardware detection |

## Installation

```bash
# Core dependencies
npm install electron@40 --save-dev

# Frontend
npm install react@19 react-dom@19
npm install -D vite @vitejs/plugin-react typescript tailwindcss postcss autoprefixer

# Build
npm install -D electron-builder

# Optional: Terminal support
npm install node-pty

# For running Linux GUI apps
# Install Xpra: sudo apt install xpra xorg
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Electron | CEF | Need finer-grained Chromium control; willing to handle more setup |
| Electron | WebKit2GTK | Need lighter weight (non-Chromium); ok with WebKit |
| React | Vue/Svelte | Team preference; simpler use cases |
| Wayland | X11 only | Need maximum compatibility; Wayland issues unresolved |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Raw Chromium (not CEF/Electron) | No easy way to embed; requires building from source | Electron or CEF |
| Qt WebEngine | Not Chromium-based (WebKit); different ecosystem | Electron |
| Old Electron versions (<33) | Security vulnerabilities; missing Wayland improvements | Electron 40.x |
| GTK3-based CEF client | Outdated; GTK4 is the future | CEF with custom frontend |

## Stack Patterns by Variant

**If targeting maximum Linux app compatibility:**
- Use Electron + XWayland + xpra for embedding
- Accept X11 as fallback

**If targeting modern Wayland-native experience:**
- Use Electron with `--enable-features=UseOzonePlatform --ozone-platform=wayland`
- Accept that some X11 apps need XWayland

**If building from scratch (no Electron):**
- Use CEF directly with a custom C++ shell
- Target Wayland using Chromium's exo/wayland components directly

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| Electron 40 | Node 20.x LTS | Uses Node 20 runtime |
| React 19 | Vite 5+, TypeScript 5+ | Use @vitejs/plugin-react |
| electron-builder 25+ | Node 18+ | For building Linux packages |

## Sources

- Electron GitHub Issues #39732, #44607 — Wayland support status (MEDIUM confidence)
- htmshell GitHub — Web-based Linux DE proof-of-concept (MEDIUM confidence)
- web-desktop-environment GitHub — Electron + xpra approach (HIGH confidence)
- Chromium exo/wayland source code — chromium.googlesource.com (HIGH confidence)
- Phoronix — CEF Wayland Progress (2025-01-31) (MEDIUM confidence)
- Electron 40 release notes — 2026-02 (HIGH confidence)

---

*Stack research for: Linux Desktop Environment (Chromium-based)*
*Researched: 2026-02-18*
