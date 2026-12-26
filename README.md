# Barista Rush · The Great Decaf Lockout

A 2.5D pixel-art café platformer. Explore 20 stages across four districts, collect 60 Golden Cups and try four optional Keystone challenges. The original practice course remains available.

## Run locally

Use Node.js 24 and npm. From this directory run `npm ci`, then `npm run dev`. Open the URL printed by Vite in a WebGL 2 browser and select **District Map**. The Morning Rush shortcut and practice course are also on the menu.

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

On touch devices use the on-screen arrows, Run, Jump, Spin and down buttons. Hold multiple buttons together. The menu checkbox enables the same layout on desktop. Pause from the upper center. Landscape is recommended.

Use the left stick or D-pad, A to jump, B/Y to spin, X/RB/RT to run and down to stomp. Start begins Morning Rush, pauses, resumes, retries or replays according to the current screen. Back resets the run. If the browser has not detected a controller yet, press a face button first.

## Morning Rush

- Jump onto the striped awnings. Hold jump through contact for a higher bounce. Land on patrolling mugs from above to defeat them. Spin onto a rooftop mug for the extra lift needed to reach the cup pocket.
- Avoid spills, signs and steam. A blue cream cup absorbs one hit. Orange Double Espresso replaces the shield with eight seconds of speed and immunity. Pits always kill.
- Raise the flag at the start of Act 2. Respawn returns there with elapsed time and collected items intact. R starts a fresh run. Stomp the striped floor for a lower bean pocket or the high green hatch for the secret finish.
- Each bean and defeated mug scores one point. Cups give ten each and the secret exit gives fifteen. Every two full seconds saved against 150 seconds adds one point. Results track the highest score per exit in this browser. Blocked storage falls back to the current session.

## District Map

Click or tap a district tab and select a numbered node. Left and right arrows cycle through stages. Tab to **Play Stage** and press Enter to launch. Escape returns to the menu. On a standard gamepad, Back opens the map from the main menu. Use the D-pad or left stick, A or Start to launch and B to return. Use pointer or keyboard input for the Keystone drawer.

| District | 1 | 2 | 3 | 4 · Secret | 5 |
|---|---|---|---|---|---|
| Morning Market | Morning Rush | Pastry Alley | Patio Promenade | Cloud Bar | Espresso Square |
| Roastery District | Loading Dock | Bean Silos | Pressure Line | Steam Vault | Copper Crown |
| Cold Brew Docks | Tide Market | Dry Dock | Foghorn Quay | Undertow | Midnight Ferry |
| Reserve Spire | Brass Ascent | Sunset Turbines | Emerald Span | Overdrive Vault | Reserve Summit |

Follow the bell exits through stages 1, 2, 3 and 5. Stage 5 opens the next district. Stomp the green rooftop hatch in 1-1, 2-2, 3-2 or 4-2 to reveal the district's fourth stage. Its bell also unlocks stage 5. A secret clear leaves the source's standard exit available. Gold lines mark secret paths, dashed lines indicate unmet requirements and solid lines indicate completed links.

## Keystones and saves

Open **Keystones** on the map. Combine any of the following before playing. Active choices also apply to the Morning Rush shortcut. Practice keeps its original rules.

- **Triple Shot Rush** raises both speed caps by 20% and ground acceleration by 10%.
- **Heavy Roast** raises rising and normal falling gravity and stomp speed by 20%.
- **No Safety Net** removes the checkpoint.
- **Decaf Hazard** speeds up mug patrols by 25% and removes cream shields.

All modified runs are unranked. They still unlock routes and contribute to collection totals. The stage card keeps separate best scores and fastest clears for ranked and modified runs. Map beans sum each stage's best single-run count. Cups are unique across completed runs. Saves and selection are local to the current browser and origin. Storage denial or quota failure leaves the current session playable. No online services are required.

See [architecture](docs/architecture.md), [testing](docs/testing.md), [art direction](docs/art-direction.md), [game design](BaristaRush.md) and [technical design](TECHNICAL_DESIGN.md).

## Phase 4 · The Triple-Sealed Gate

Choose **District Map** to meet Shon. Press Enter or Space, click or tap to finish a line, then advance. Escape or Skip ends a scene. Finished and skipped introductions stay dismissed on this browser. The existing campaign save upgrades automatically.

Each of the first three districts opens a boss fight as soon as you reach it. Use the gate buttons above the routes in any order. Dodge the orange warnings, then land on the green hatch. After the Siren slams, use Spin Jump or a heavy dive. A diamond in the boss bar indicates cream protection. Decaf Hazard removes it. Losing or restarting resets the encounter.

Break three unique seals to enter the tower. Win there to earn the Champion crown, see credits and review your collection. Replaying the finale lets you see the ending again.

## Phase 5 · Ghost races and ranked boards

Choose **Race ghost** on a District Map stage card or the results screen. Auto uses the loaded leader, then your ranked personal best. PB is emerald and #1 is gold. Choose Both or None to override. A new ranked score saves a local replay automatically within the recording limits. Previous scores without replays need a new matching or better run.

Online Top 5 and voluntary **Submit run** use a separately configured [Cloudflare relay](worker/README.md). Submitting shares a public alias, results and input log. Modified runs cannot be submitted. Local play needs no credentials or relay. The landing menu also supports fullscreen where available.
