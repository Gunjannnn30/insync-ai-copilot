# Optional Desktop Wrapper (Electron)

InSync runs natively as a zero-install web application (and PWA-style browser workspace). If you want an OS-level always-on-top window with `setContentProtection(true)` and global hide/show hotkeys:

```bash
# 1. Build the web bundle
npm run build

# 2. Install Electron locally as a dev dependency
npm install --save-dev electron

# 3. Launch the desktop shell
npx electron electron/main.cjs
```

- **Global Hide / Show:** `Ctrl/Cmd + Shift + I`
- **Screen-share privacy:** Enabled via `mainWindow.setContentProtection(true)` (best-effort; depends on OS compositor and meeting client filtering).
- **Security:** `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true` are strictly enforced.
