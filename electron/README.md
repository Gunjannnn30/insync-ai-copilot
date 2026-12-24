# Optional Desktop Wrapper (Electron)

InSync runs in the browser by default, where the Overlay HUD lives **inside the InSync page** (or in an optional Chromium Document PiP answer window).

For a separate OS-level desktop window that can stay above other apps, build the bundle and install Electron locally:

```bash
# 1. Build the web bundle
npm run build

# 2. Install Electron locally as a dev dependency
npm install --save-dev electron

# 3. Launch the desktop shell
npx electron electron/main.cjs
```

## Shortcuts & Behavior

- **Hide / Show window:** `Ctrl/Cmd + Shift + I`
- **Toggle always-on-top:** `Ctrl/Cmd + Shift + T` (enabled by default via `setAlwaysOnTop(true, 'floating')`)
- **Screen-share visibility:** calls `mainWindow.setContentProtection(true)`. This is **best-effort only** — exclusion depends on the OS compositor and meeting client, and is never guaranteed.
- **Security:** `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true` are enforced.
