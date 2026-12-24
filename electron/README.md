# Optional Desktop Wrapper (Electron)

InSync runs in the browser by default:
- The **In-page panel** only lives inside the InSync browser tab.
- The **Floating overlay** opens a separate **Chromium Document Picture-in-Picture** window (Chrome/Edge) with live sync, quick actions, and prompt input.

For a **separate OS-level always-on-top desktop window** beside Zoom, Meet, Teams, or any other app:

```bash
# 1. Build the web bundle
npm run build

# 2. Install Electron locally
npm install --save-dev electron

# 3. Launch the desktop shell
npx electron electron/main.cjs
```

## Shortcuts & Permissions

- **Toggle main window:** `Ctrl/Cmd + Shift + I`
- **Toggle separate always-on-top overlay window:** `Ctrl/Cmd + Shift + O`
- **Toggle always-on-top pinning:** `Ctrl/Cmd + Shift + T` (enabled by default via `setAlwaysOnTop(true, 'floating')`)
- **Permissions:** Explicit `setPermissionRequestHandler` and `setPermissionCheckHandler` allow `media` (microphone) and `display-capture` (tab/system audio and screen snap) only. OS-level microphone/screen-recording permission prompts still apply.
- **Screen-share visibility:** calls `setContentProtection(true)` on both windows. This is **best-effort only** — visibility varies by OS compositor and meeting client. Never rely on it as guaranteed exclusion.
- **Security:** `preload.cjs` exposes only `toggleOverlay`, `isOverlayOpen`, and `toggleAlwaysOnTop` over `contextBridge` with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
