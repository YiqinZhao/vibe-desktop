# Phase 3: Login & Application Compatibility - Research

**Researched:** 2026-02-19
**Domain:** Linux Desktop Integration, X11/Wayland Embedding, PAM Authentication, Session Management
**Confidence:** HIGH (X11/Auth), MEDIUM (Wayland Embedding)

## Summary
Phase 3 focuses on turning the Electron-based shell into a functional Linux desktop environment. This requires two major technical pillars: **System Session Management** (Login, Auth, Lifecycle) and **Application Embedding** (swallowing native X11/Wayland apps into the web-based UI).

The research confirms that for X11, "swallowing" is best achieved via `XReparentWindow`, which allows moving a native window into a sub-window controlled by Electron. Wayland apps are more challenging as they don't support reparenting; the recommended path is using XWayland for compatibility or a "layered" window approach. Authentication is standard via PAM, and session lifecycle is managed through `systemd-logind` via D-Bus.

**Primary recommendation:** Use the `x11` npm package for low-level window manipulation and `dbus-next` for systemd integration. Implement a "Sync-Layer" pattern where the Electron renderer provides bounds for a "hole" and the main process positions native windows accordingly.

## User Constraints
(No CONTEXT.md provided for this phase, so no locked decisions or deferred ideas to list.)

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `x11` | 2.3.0 | X11 Protocol Client | Pure JS, supports all extensions (Shape, Composite, etc.) |
| `dbus-next` | 0.1.15 | D-Bus Communication | Modern, high performance, replaces older `dbus-native` |
| `node-linux-pam` | 0.2.1 | PAM Authentication | Reliable bindings for Linux Pluggable Authentication Modules |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node-x11-hash` | 1.0.2 | Password Hashing | If custom local auth is needed (rare) |
| `child_process` | Built-in | App Spawning | For launching `.desktop` commands |
| `fs-extra` | 11.0.0 | Parsing `.desktop` files | Reading app metadata from `/usr/share/applications` |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `XReparentWindow` | `Xpra` | Xpra is more robust for remote apps but adds latency for local apps. |
| `XReparentWindow` | Layered Windows | Simpler to implement but harder to keep in sync during rapid movement. |
| `node-linux-pam` | `authenticate-pam` | `node-linux-pam` supports async better. |

**Installation:**
```bash
npm install x11 dbus-next node-linux-pam
```

## Architecture Patterns

### Sync-Layer Pattern (Application Embedding)
Because Electron's renderer cannot directly host an X11 window in the DOM, we use a "Sync-Layer":
1.  **Renderer:** Creates a placeholder `div`. Reports its absolute screen coordinates to the Main process via IPC.
2.  **Main Process:** Creates a sub-window of the Electron `BrowserWindow` or a separate borderless window.
3.  **X11 Manager:** Uses `XReparentWindow` to move the target app into this sub-window.
4.  **Event Loop:** When the `div` moves/resizes (via `react-rnd`), the new bounds are sent to X11 to `XMoveResizeWindow`.

### Recommended Project Structure
```
src/
├── main/
│   ├── services/
│   │   ├── auth.service.ts      # PAM integration
│   │   ├── session.service.ts   # logind/D-Bus integration
│   │   └── x11.service.ts       # Window swallowing logic
│   └── window-manager.ts        # Coordinates native window positions
├── renderer/
│   ├── components/
│   │   └── NativeAppHost.tsx    # React component for "swallowed" apps
│   └── store/
│       └── nativeWindowStore.ts # Tracks XIDs and their UI bounds
```

### Anti-Patterns to Avoid
- **Direct setuid:** Never try to `setuid` the Electron process. Spawn session-specific children instead.
- **Polling for Windows:** Don't poll `xwininfo`. Use X11 event listeners (`MapNotify`, `CreateNotify`) with `SubstructureRedirect` on the root window.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Password Validation | Regex/Shadow file parsing | `PAM` | Security, support for biometric/LDAP/2FA |
| Session Lifecycle | Custom process tracking | `systemd-logind` | Handles seat management, power events, and inhibitors |
| D-Bus Protocol | Manual Socket handling | `dbus-next` | Complexity of marshaling types and introspection |

## Common Pitfalls

### Pitfall 1: Coordinate Mismatch
**What goes wrong:** Swallowed window appears in the wrong place or is offset.
**Why it happens:** Electron coordinates are relative to the window/screen, while X11 coordinates might include window manager decorations or be relative to the root.
**How to avoid:** Always translate coordinates using `win.getContentBounds()` and ensure the swallowed window is reparented to the content area, not the frame.

### Pitfall 2: Focus Fighting
**What goes wrong:** Keyboard input stops working in the Electron UI when a swallowed app is active.
**Why it happens:** X11 focus and Chromium focus are separate.
**How to avoid:** Use `XSetInputFocus` explicitly and handle the `FocusIn`/`FocusOut` events to sync state.

### Pitfall 3: Wayland Incompatibility
**What goes wrong:** Apps like Firefox (native Wayland) won't swallow.
**Why it happens:** Wayland does not allow reparenting for security reasons.
**How to avoid:** Force `GDK_BACKEND=x11` or `QT_QPA_PLATFORM=xcb` for swallowed apps to ensure they run through XWayland.

## Code Examples

### PAM Authentication
```typescript
import pam from 'node-linux-pam';

async function authenticate(username, password) {
  return new Promise((resolve, reject) => {
    pam.authenticate(username, password, (err) => {
      if (err) resolve(false);
      else resolve(true);
    });
  });
}
```

### X11 Window Swallowing (Reparenting)
```typescript
import x11 from 'x11';

// Get Electron XID from Buffer
const electronXid = win.getNativeWindowHandle().readUint32LE();

x11.createClient((err, display) => {
  const X = display.client;
  // Reparent targetXid into electronXid
  X.ReparentWindow(targetXid, electronXid, x, y);
  X.MapWindow(targetXid);
  X.MoveResizeWindow(targetXid, x, y, width, height);
});
```

### D-Bus Session Locking
```typescript
import { MessageBus } from 'dbus-next';
const bus = MessageBus.sessionBus();

async function lockSession() {
  const obj = await bus.getProxyObject('org.freedesktop.login1', '/org/freedesktop/login1/session/self');
  const iface = obj.getInterface('org.freedesktop.login1.Session');
  await iface.Lock();
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `dbus-native` | `dbus-next` | ~2020 | Better TypeScript support and performance |
| Manual Shadow parsing | PAM | - | Industry standard for 20+ years |
| VNC/RDP for Local | XReparent | - | Zero-latency local embedding |

## Open Questions

1.  **Multi-Monitor Support:**
    - What we know: Electron handles multiple screens via `screen` API.
    - What's unclear: How X11 reparenting behaves when moving between screens with different scaling factors.
    - Recommendation: Implement a "Screen Change" listener to recalibrate X11 bounds.

2.  **Native Wayland Shell:**
    - What we know: `vibe-desktop` is Electron.
    - What's unclear: Can we act as a true Wayland compositor?
    - Recommendation: No. Stay as an X11 client/manager for Phase 3. Re-evaluate Wayland Compositor (via `wlroots` bindings) for a future phase.

## Sources

### Primary (HIGH confidence)
- [Electron Docs](https://www.electronjs.org/docs/latest/api/browser-window#wingetnativewindowhandle) - Native handles
- [node-x11](https://github.com/sidorares/node-x11) - Protocol implementation
- [dbus-next](https://github.com/dbus-js/node-dbus-next) - D-Bus interaction

### Secondary (MEDIUM confidence)
- [Systemd Logind API](https://www.freedesktop.org/wiki/Software/systemd/logind/) - Session management

## Metadata
**Confidence breakdown:**
- Standard stack: HIGH - Libraries are mature.
- Architecture: MEDIUM - Syncing JS to Native X11 has known jitter.
- Pitfalls: HIGH - Common in Linux desktop dev.

**Research date:** 2026-02-19
**Valid until:** 2026-03-19
