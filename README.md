# The Elevator

[Play The Elevator](https://timmyrow.github.io/The-Elevator/)

Cross a collapsing sky bridge, ride through three shuffled challenge floors, and defeat the Warden. Spend coins between floors on extra health, blaster damage, or jump height. Your best completion time is stored in your browser.

## Controls

Move with WASD, look with the mouse or arrow keys, jump with Space, and fire with left click or F. Press P to pause. Touchscreens have a movement stick and jump and fire buttons. Drag to look around.

## Development

Use Node.js 22.12 or newer and run `npm ci`, then `npm run dev`. The local game runs at http://127.0.0.1:5201/.

- `npm test` runs gameplay simulations.
- `npx playwright install chromium` installs the browser for testing.
- `npm run test:browser` checks desktop and touch layouts with the dev server running.
- `npm run build -- --outDir docs` regenerates the standalone game. GitHub Pages serves `docs/index.html` from the main branch.
