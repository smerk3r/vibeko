# Vibeko

Vibeko is an independent Windows desktop gaming-platform prototype with original branding. It is not affiliated with Roblox.

## Important limitations

This is an early interface prototype, not a production multiplayer platform. Accounts and data are stored locally on one computer and are not shared across devices. The human-check is a demo checkbox, not secure CAPTCHA. The owner role and admin actions are client-side demo behavior and are not secure until a trusted backend is added. Real multiplayer servers, cross-device chat, voice chat, secure bans, game uploads, and the full Vibeko Studio editor are not implemented yet.

Do not use the prototype for real user accounts or sensitive data.

## Requirements

- Node.js 20+
- npm

## Run the desktop app

```bash
npm install
npm run desktop
```

## Build a Windows installer

Run on Windows:

```bash
npm install
npm run dist
```

The installer will be placed in the release directory.

## Structure

- src/App.jsx — React UI and demo interactions
- src/style.css — Vibeko visual design
- electron/main.cjs — Electron desktop window
- package.json — dependencies and Windows packaging
