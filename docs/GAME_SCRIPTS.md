# Vibeko game scripting

Vibeko's desktop shell and interface are written in JavaScript (React + Electron).
The repository also includes a Lua game-script template at `games/template/main.lua`.

## Languages

- **JavaScript** — platform UI, desktop client, and client-side game-session helpers.
- **Lua** — example game logic and a starting point for creator scripts.

## Important runtime status

The Lua file is currently a source template, not an executable in-app scripting feature.
To run creator Lua safely, Vibeko still needs a sandboxed Lua runtime, a permission model,
resource limits, and server-side validation. Never execute uploaded Lua scripts directly
on a user's machine or on a trusted server without isolation.
