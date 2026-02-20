# Pitfalls Research

**Domain:** Linux Desktop Environment (Chromium-based)
**Researched:** 2026-02-18
**Confidence:** MEDIUM-HIGH

---

## Critical Pitfalls

### Pitfall 1: Wayland Compositor Integration Failures

**What goes wrong:**
Chromium/Electron applications frequently fail to render correctly on Wayland. Known issues include transparent windows, segfaults on GNOME 46+, graphical glitches during window maximization, and complete rendering failures.

**Why it happens:**
Chromium's Ozone Wayland platform has ongoing bugs with modern Wayland compositors. The Linux desktop ecosystem has incomplete Wayland support in Chromium, and each compositor (GNOME, KDE, Sway) has different quirks. Major distributions are transitioning to Wayland as default, making this increasingly critical.

**How to avoid:**
- Implement X11 fallback path as primary, with Wayland as progressive enhancement
- Use `--ozone-platform` flags to control rendering backend
- Test on multiple compositor implementations (GNOME, KDE, Sway, wlroots)
- Monitor Chromium upstream issues for Wayland fixes (`issues.chromium.org`)
- Consider using rootless X11 with XWayland as default for maximum compatibility

**Warning signs:**
- Transparent or blank windows in Chromium apps
- Random segfaults during compositor restarts
- GPU process crashes in logs
- Test failures only on Wayland sessions but not X11

**Phase to address:**
- Foundation Phase (Phase 1-2): Establish display server strategy

---

### Pitfall 2: D-Bus Session Bus Integration Failures

**What goes wrong:**
Electron/Chromium apps frequently freeze or fail to start due to D-Bus issues. Problems include: connection timeouts, incorrect `DBUS_SESSION_BUS_ADDRESS` handling (Chromium sets it to `disabled:`), service discovery failures, and random freezes inside containers without D-Bus sockets.

**Why it happens:**
Chromium's assumption that D-Bus is always available doesn't hold in all environments (containers, minimal systems). The D-Bus session bus is shared across the user's graphical session, and failures cascade. Electron's internal D-Bus handling conflicts with desktop environment expectations.

**How to avoid:**
- Implement D-Bus service activation with proper fallbacks
- Handle missing D-Bus gracefully — don't block startup
- Use `--disable-gpu-sandbox` cautiously and with proper seccomp-bpf
- Test in containerized environments without D-Bus
- Implement retry/backoff for D-Bus connection failures

**Warning signs:**
- Application hangs during startup with D-Bus errors in logs
- `--enable-logging` shows `bus.cc` errors
- Freezes only occur in specific environments (containers, SSH sessions)
- `DBUS_SESSION_BUS_ADDRESS=disabled` appearing in environment

**Phase to address:**
- Foundation Phase (Phase 2): System integration layer

---

### Pitfall 3: Memory Leak Accumulation

**What goes wrong:**
Desktop environment shell processes (gnome-shell, plasmashell) are frequently OOM-killed due to memory leaks that accumulate over hours of use. Chromium-based environments compound this because each hosted application adds memory pressure. Multi-monitor setups exacerbate memory leaks significantly.

**Why it happens:**
Desktop environments accumulate state in process memory over time. Common leak sources include: cached rendering buffers, event listener accumulation, incomplete cleanup on window destruction, and compositor state growth. Chromium's multi-process architecture amplifies memory management complexity.

**How to avoid:**
- Implement memory monitoring and aggressive cleanup for long-running sessions
- Limit cached resources and implement LRU eviction
- Process isolation: keep user applications in separate processes from UI shell
- Set up automatic recovery/restart for UI shell without losing user session
- Test with extended uptime (4+ hours) on multi-monitor setups

**Warning signs:**
- Memory usage grows linearly over time in monitoring tools
- Shell restart (`Alt+F2` → `r` in GNOME) temporarily fixes slowness
- OOM killer invokes in system logs after extended use
- Multi-monitor users report faster degradation

**Phase to address:**
- Foundation Phase (Phase 2): Memory management architecture

---

### Pitfall 4: GPU Acceleration and Rendering Pipeline Breakage

**What goes wrong:**
Chromium on Linux has inconsistent GPU acceleration support. Problems include: stuttering framerates, broken VSync, inconsistent driver support (especially NVIDIA), and WebGL rendering failures. The default Linux build ignores platform-specific optimizations.

**Why it happens:**
Chromium's Linux build defaults are optimized for Google's own Chrome, not upstream Chromium. GPU process sandboxing has issues with open-source drivers. Different kernel versions and driver combinations produce different behavior. Hardware acceleration must be disabled in some configurations to get stable operation.

**How to avoid:**
- Implement GPU acceleration detection and graceful fallback
- Test across multiple GPU configurations (Intel, AMD, NVIDIA)
- Use `libva` and `EGL` properly for hardware acceleration
- Provide user-controllable GPU settings (enable/disable acceleration)
- Monitor driver-specific quirks and maintain workarounds

**Warning signs:**
- `--ignore-gpu-blocklist` being used as a workaround
- Inconsistent frame rates in animations
- WebGL applications failing to render
- Different behavior across distributions with same hardware

**Phase to address:**
- Foundation Phase (Phase 2): Graphics pipeline

---

### Pitfall 5: XDG Desktop Environment Detection Failures

**What goes wrong:**
Electron applications incorrectly set `XDG_CURRENT_DESKTOP` for child processes, causing launched applications to detect wrong desktop environment. This leads to: incorrect theming, missing desktop integration, and file picker dialogs using wrong toolkit (GTK vs Qt).

**Why it happens:**
Electron overrides `XDG_CURRENT_DESKTOP` globally instead of letting child processes inherit the correct value. This affects application launching, system dialog integration, and theme selection.

**How to avoid:**
- Ensure child processes inherit correct `XDG_CURRENT_DESKTOP`
- Set desktop environment identification before spawning processes
- Test application launching with different desktop environments (GNOME, KDE, XFCE)
- Use `xdg-desktop-portal` for system dialog integration

**Warning signs:**
- GTK file chooser appearing in Qt-based desktop environments
- Incorrect theme application in launched applications
- `XDG_CURRENT_DESKTOP` differs between parent and child processes

**Phase to address:**
- Foundation Phase (Phase 2): Desktop environment detection

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Using X11 only | Simpler compatibility | Wayland becoming default, missing modern features | Never — must support both |
| Disabling Chromium sandbox | Easier debugging, works in containers | Security vulnerability, CVE risk | Only in development |
| Ignoring D-Bus errors | Faster initial development | Missing system integration, freezes in production | Never |
| Single-process architecture | Simpler code | Memory leaks crash entire desktop | Never for production |
| Hardcoded display server choice | Simpler initial implementation | Doesn't adapt to user environment | Only for initial prototype |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| systemd | Not implementing logind session management | Use systemd-logind for session tracking, seat management |
| D-Bus | Blocking on D-Bus connection | Async connection with timeouts and fallbacks |
| XDG Base Directory | Ignoring XDG_CONFIG_HOME, XDG_DATA_HOME | Respect freedesktop.org standards for config locations |
| PulseAudio/Pipewire | Not handling audio server availability | Graceful fallback when no audio server present |
| udev | Not monitoring device changes | Use libudev for hotplug detection (monitors, input devices) |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Per-window GPU processes | High memory usage with many windows | Limit GPU process spawning | 10+ windows open |
| Unbounded event queue | Event listener accumulation | Clear handlers on window close | Extended session time |
| Heavy web UI animations | CPU spiking during animations | Use CSS transforms, limit compositor repaints | Low-end hardware, many windows |
| Inefficient IPC | Latency in window management | Batch IPC messages, use shared memory | Many concurrent applications |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Running Chromium without sandbox | Privilege escalation, arbitrary code execution | Enable sandbox with proper seccomp-bpf |
| Overly permissive D-Bus access | Desktop environment secrets exposure | Use explicit D-Bus policy, restrict method calls |
| No process isolation | One compromised app compromises all | Chromium's multi-process model, separate browser/engine |
| Storing secrets in web storage | Credentials exposed to all web content | Use keyring integration via D-Bus secret service |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No graceful degradation | Application fails completely | Fallback to X11 if Wayland fails, disable GPU if unstable |
| Missing system tray | Can't minimize to tray | Implement tray icon with proper lifecycle |
| No window snapping | Poor multi-tasking | Implement basic window tiling (halves, quarters) |
| Inconsistent file dialogs | UX fragmentation | Use xdg-desktop-portal for native dialogs |
| No session restoration | Lost work on crash | Implement session state persistence |

---

## "Looks Done But Isn't" Checklist

- [ ] **Display server:** Works on X11 but Wayland has rendering bugs — verify both
- [ ] **Memory management:** Appears stable in short tests but leaks over hours — test 4+ hour sessions
- [ ] **D-Bus integration:** Appears to work but handles missing D-Bus poorly — test in containers
- [ ] **Multi-monitor:** Works with single monitor but crashes with multiple — test 2+ monitors
- [ ] **GPU acceleration:** Works on Intel but fails on NVIDIA — test multiple GPU configurations
- [ ] **App launching:** Launches apps but with wrong environment variables — verify child process environment
- [ ] **Session management:** Logs in successfully but doesn't handle session destruction — test logout/reboot

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|-----------------|
| Memory leak (OOM) | MEDIUM | Restart shell process, preserve session via systemd |
| Wayland rendering failure | LOW | Detect failure, restart with X11 backend |
| D-Bus freeze | LOW | Detect timeout, retry connection, continue with degraded features |
| GPU crash | LOW | Detect crash, disable GPU acceleration user |

---

##, notify Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Wayland compositor failures | Phase 1: Core Infrastructure | Test on GNOME, KDE, Sway; verify rendering |
| D-Bus integration | Phase 2: System Integration | Test in container, verify timeout handling |
| Memory leaks | Phase 2: System Integration | Extended uptime test, memory profiling |
| GPU acceleration | Phase 2: Graphics Pipeline | Test across GPU vendors, verify fallback |
| XDG detection | Phase 2: Desktop Integration | Launch apps, verify environment variables |
| Session management | Phase 2: System Integration | Test logout, suspend, resume cycles |

---

## Sources

- [Chromium Issue #329678163](https://issues.chromium.org/issues/329678163) — Transparent windows on Wayland
- [Launchpad Bug #2063336](https://bugs.launchpad.net/bugs/2063336) — Chromium fails to render on Wayland
- [NixOS Issue #334175](https://github.com/NixOS/nixpkgs/issues/334175) — EGL errors with Ozone Wayland
- [systemd issue #11385](https://github.com/systemd/systemd/issues/11385) — udev prevents Electron on WSL
- [Electron #31981](https://github.com/electron/electron/issues/31981) — DBUS_SESSION_BUS_ADDRESS=disabled
- [Electron #47414](https://github.com/electron/electron/issues/47414) — XDG_CURRENT_DESKTOP override
- [OpenSourceFeed — Wayland Common Problems](https://www.opensourcefeed.org/insights/wayland-common-problems-fixes/)
- [ArchWiki — GNOME Troubleshooting](https://wiki.archlinux.org/title/GNOME/Troubleshooting)
- [systemd.io — Desktop Environment Integration](https://systemd.io/DESKTOP_ENVIRONMENTS/)
- [Reddit r/linux — D-Bus issues discussion](https://www.reddit.com/r/linux/comments/1pnwfer/dbus_is_a_disgrace_to_the_linux_desktop/)

---

*Pitfalls research for: Linux Desktop Environment (Chromium-based)*
*Researched: 2026-02-18*
