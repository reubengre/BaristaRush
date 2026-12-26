# Barista Rush · The Great Decaf Lockout

A keyboard platforming prototype set on a sunlit café strip. Guide the barista over the gap and up the two steps, then drop down to the cup sign. Phase 1 contains one short development course, dev-test-01.

## Run locally

Use Node.js 24 and npm. From this directory run `npm ci`, then `npm run dev`. Open the URL printed by Vite in a WebGL 2 browser and select **Start run**.

| Command | Purpose |
| --- | --- |
| npm run typecheck | Check strict TypeScript |
| npm run test | Run the Vitest suite once |
| npm run build | Typecheck and build into dist with relative asset URLs |
| npm run preview | Serve the existing build locally |

## Keyboard

| Action | Keys |
| --- | --- |
| Move | A / D or left / right arrows |
| Sprint | Hold Shift while moving |
| Jump | Space, Z or W. Release early for a shorter jump |
| Spin Jump | X or C |
| Butt-Stomp | S or down arrow in the air |
| Restart | R |
| Pause or resume | Escape |
| Toggle diagnostics | Backquote |

Focus loss pauses play. Resume deliberately and press movement keys again.

## Scope and limitations

Static rectangular platforms, procedural graphics and keyboard input only. No campaign, audio, progress saving, controller or touch support. Movement tuning is preliminary. Slow devices may drop simulation time when catch-up exceeds five ticks per frame.

See [architecture](docs/architecture.md), [testing](docs/testing.md), [game design](BaristaRush.md) and [technical design](TECHNICAL_DESIGN.md).
