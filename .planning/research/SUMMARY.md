# Research Summary: Vibe Desktop

**Domain:** Linux Desktop Environment (Chromium-based)
**Researched:** 2026-02-18
**Overall confidence:** MEDIUM

## Executive Summary

Building a Chromium-based Linux desktop environment is viable using Electron as the core framework. The ecosystem has mature tooling, and the approach of combining Electron with Wayland (and XWayland for Linux app compatibility) is proven by existing projects like web-desktop-environment. The key challenges are:

1. **Electron's Wayland support** is improving but still requires workarounds
2. **Running standard Linux GUI apps** requires XWayland or xpra integration
3. **Performance** must be carefully managed to remain "lightweight"

The recommended stack uses Electron 40.x + React + Wayland, with XWayland fallback for Linux app compatibility. This balances modern Linux desktop standards with the ability to run existing GUI applications.

## Key Findings

**Stack:** Electron 40.x + React 19 + Vite + Wayland + XWayland
**Architecture:** Electron as the desktop shell, with Chromium rendering web-based UI. Linux GUI apps run via XWayland or xpra embedding.
**Critical pitfall:** Electron's incomplete native Wayland support requires using X11/XWayland for compatibility, which may impact the "modern" feel.

## Implications for Roadmap

Based on research, suggested phase structure:

1. **Phase 1: Core Shell** - Build minimal Electron app with web-based UI, window management
   - Addresses: Basic desktop UI, window creation/movement
   - Avoids: Over-engineering system integration too early

2. **Phase 2: Display Server Integration** - Integrate with Wayland/X11
   - Addresses: Display server communication, multi-monitor
   - Avoids: Wayland limitations by supporting XWayland fallback

3. **Phase 3: Linux App Compatibility** - Enable running standard Linux GUI apps
   - Addresses: XWayland integration, xpra for embedding apps
   - Avoids: Building app runner from scratch

4. **Phase 4: System Integration** - Notifications, tray, session management
   - Addresses: DBus integration, system services

**Phase ordering rationale:**
- Must establish core rendering before integrating with display server
- Must have working window management before attempting app compatibility
- System integration depends on having stable core and display handling

**Research flags for phases:**
- Phase 2: Wayland vs X11 decision needs validation on target distros
- Phase 3: xpra embedding approach needs deeper research (fewer sources)
- Phase 4: DBus APIs vary by desktop environment

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM | Electron is well-documented; Wayland integration has some unknowns |
| Features | HIGH | Desktop environment components are well-understood |
| Architecture | MEDIUM | Architecture patterns from existing projects apply, but Chromium-specific integration is less documented |
| Pitfalls | MEDIUM | Known Electron Linux issues; less known about building a full DE |

## Gaps to Address

- How Electron behaves as a display manager/login replacement (not just app)
- Performance benchmarks comparing Electron DE vs XFCE/LXQt
- Specific xpra integration patterns for embedding X11 apps in Electron views
- DBus session bus integration patterns for notifications/settings
