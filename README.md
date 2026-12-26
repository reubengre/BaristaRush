# Barista Rush · The Great Decaf Lockout

A 2.5D café platformer with one complete level, **1-1 Morning Rush**, and the original Phase 1 practice course. Sprint to the counter bell or find the hidden hatch. There are 36 beans and three Golden Cups across the sidewalk and rooftop routes.

## Run locally

Use Node.js 24 and npm. From this directory run `npm ci`, then `npm run dev`. Open the URL printed by Vite in a WebGL 2 browser and select **1-1 Morning Rush** or **Practice course**.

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

## Touch and standard controllers

On touch devices use the on-screen arrows, Run, Jump, Spin and down buttons. Hold multiple buttons together. The menu checkbox enables the same layout on desktop. Pause from the upper right. Landscape is recommended.

Use the left stick or D-pad, A to jump, B/Y to spin, X/RB/RT to run and down to stomp. Start begins Morning Rush, pauses, resumes, retries or replays according to the current screen. Back resets the run. If the browser has not detected a controller yet, press a face button first.

## Morning Rush

- Jump onto red stripes. Hold jump through contact for a higher bounce. Land on red mugs from above to defeat them. Spin onto a rooftop mug for the extra lift needed to reach the cup pocket.
- Avoid spills, signs and steam. A blue cream cup absorbs one hit. Orange Double Espresso replaces the shield with eight seconds of speed and immunity. Pits always kill.
- Raise the flag at the start of Act 2. Respawn returns there with elapsed time and collected items intact. R starts a fresh run. Stomp the striped floor for a lower bean pocket or the high green hatch for the secret finish.
- Each bean and defeated mug scores one point. Cups give ten each and the secret exit gives fifteen. Every two full seconds saved against 150 seconds adds one point. Results track the highest score per exit in this browser. Blocked storage falls back to the current session.

## Scope and limitations

Phase 2 stops at the results screen. There is no campaign, online service or persistent state beyond personal bests. Controller support uses standard mapping. Course pacing and device performance still need playtesting.

See [architecture](docs/architecture.md), [testing](docs/testing.md), [game design](BaristaRush.md) and [technical design](TECHNICAL_DESIGN.md).
