# The Elevator

[Play The Elevator](https://timmyrow.github.io/The-Elevator/)

[Start the Skyline chapter at floor 26](https://timmyrow.github.io/The-Elevator/?chapter=2) with a separate save.

Climb 50 floors. Collect crystals, race collapsing bridges, dodge laser gates and fight the Warden. Floor 17 is Deep Dive: time the claw to bring up treasure without hitting mines. Floor 21, Alpine Run, has three downhill slaloms; steer by dragging, tapping or using the arrow keys. First-person courses alternate with arcade challenges, from stacking a skyscraper and slipping past guards to steering a lunar lander. Beyond the Warden, solve mirrored mazes, catch lightning on camera and launch a rocket in a five-stage finale. Start with three hearts. Hearts carry over between floors and checkpoints. Retrying restores only the health you entered that section with. One Heart Cell costs 32 coins and adds one current and one maximum heart, up to four. Spend coins on Heart Cells, damage or jump height. The current floor, checkpoint, inventory, best finish time and personal bests for each floor are stored in this browser. Floor times add together the successful sections, excluding pauses and failed attempts. After clearing a floor, pause and select Replay a floor to try for a better time without affecting campaign progress or coins.

## Score

Each successful section (checkpoint or floor finish) banks 100 points plus 10 per coin earned in that section. A failed attempt adds nothing. Spending coins doesn't reduce your score. The pause and results screens show your current and highest score. Restarting or completing a run resets only the current score. Each campaign saves its own scores in this browser. Replays are separate and cannot change them.

## Controls

Move with WASD, look with the mouse or arrow keys, jump with Space, and fire with left click or F. Press P to pause. Touchscreens have a movement stick and jump and fire buttons. Drag to look around. On arcade floors, tap or drag directly on the scene. Arrow keys also work on movement boards, and Space works for timing challenges. On Twin Suns, swipe once per step, tap a tile or use the arrows. The center button or Z undoes both suns together. Pause to retry the current challenge without restarting the run.

## Development

Use Node.js 22.12 or newer and run `npm ci`, then `npm run dev`. The local game runs at http://127.0.0.1:5201/.

- `npm test` runs gameplay simulations.
- `npx playwright install chromium` installs the browser for testing.
- `node tests/suns.mjs` checks both Twin Suns puzzles with simulated touch against the dev server.
- `npm run test:browser` checks desktop and touch layouts with the dev server running.
- `npm run build -- --outDir docs` regenerates the standalone game. GitHub Pages serves `docs/index.html` from the main branch.

## CrazyGames

Run `npm run build:crazygames` and zip the resulting `crazygames/index.html` at the archive root. This is a Basic Launch build: SDK v3 gameplay events are included; no ads are requested. The GitHub Pages build never loads the SDK.

An optional midgame hook is gated by the build variable `VITE_CG_ADS=true` for later review, not enabled by default. It runs only when riding up after a completed floor (starting at floor 5), while the game is paused. Before Full Launch, confirm platform save requirements and test the integration in the CrazyGames developer preview.
