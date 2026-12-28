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
| Run | Automatic with directional input |
| Jump | Space, Z or W. Release early for a shorter jump |
| Drop through a ledge | Hold S or ↓ and press Jump |
| Spin Jump | X or C |
| Cold Brew Dash | Tap Spin in midair from District 2 onward |
| Wall-jump | Lean into brass while falling, then press Jump from District 3 onward |
| Butt-Stomp | S or down arrow in the air |
| Restart | R |
| Pause or resume | Escape |
| Toggle diagnostics | Backquote |

Focus loss pauses play. Resume deliberately and press movement keys again.

## Touch and standard controllers

Hold Down and press Jump on a rooftop or suspended counter to drop to the next surface. Use the same combination with the touch buttons or controller (down + A). Solid streets stay solid. Airborne Down still performs a Butt-Stomp.

On touch devices use the on-screen arrows, Jump, Spin and down buttons. Hold multiple buttons together. The menu checkbox enables the same layout on desktop. Pause from the upper center. Landscape is recommended.

Use the left stick or D-pad, A to jump, B/Y to spin and down to stomp. Start begins Morning Rush, pauses, resumes, retries or replays according to the current screen. Back resets the run. If the browser has not detected a controller yet, press a face button first.

## Morning Rush

- Espresso Quarter mugs patrol steadily. Roastery boilers charge, harbor crabs scuttle in bursts, and Summit sentries fire golden shots.
- Jump onto the striped awnings. Hold jump through contact for a higher bounce. Spin through the side of an enemy to kick it away and keep moving. Land on an enemy while spinning for an extra-high bounce.
- Avoid spills and signs. A blue cream cup absorbs one hit. Orange Double Espresso replaces the shield with eight seconds of speed and immunity. Pits always kill.
- Raise the flag at the start of Act 2. Respawn returns there with elapsed time and collected items intact. R starts a fresh run. Stomp the striped floor for a lower bean pocket.
- Each bean and defeated enemy scores one point. Cups give ten each and the secret exit gives fifteen. Every two full seconds saved against 150 seconds adds one point. Results track the highest score per exit in this browser. Blocked storage falls back to the current session.

## District Map

Click or tap a district tab and select a numbered node. Left and right arrows cycle through stages. Tab to **Play Stage** and press Enter to launch. Escape returns to the menu. On a standard gamepad, Back opens the map from the main menu. Use the D-pad or left stick, A or Start to launch and B to return. Use pointer or keyboard input for the Keystone drawer.

| District | 1 | 2 | 3 | 4 · Secret | 5 |
|---|---|---|---|---|---|
| Espresso Quarter | Morning Rush | Pastry Alley | Cloud Bar | Patio Promenade | Espresso Square |
| The Copper Roastery | Bean Silos | Loading Dock | Pressure Line | Steam Vault | Copper Crown |
| Foghorn Harbor | Foghorn Quay | Tide Market | Midnight Ferry | Undertow | Drydock |
| Summit Turbines | Brass Ascent | Emerald Span | Sunset Turbines | Overdrive Vault | Reserve Summit |

District names appear on first entry. Follow the bell exits through stages 1, 2, 3 and 5. Clear stage 5 to challenge the district boss. In the second stage of each district, look for a brass bean set into the masonry. Press Down when the prompt appears to reveal the district's fourth stage. Its bell also unlocks stage 5. A secret clear leaves the source's standard exit available. Gold lines mark secret paths, dashed lines indicate unmet requirements and solid lines indicate completed links.

## Keystones and saves

Open **Keystones** on the map. Combine any of the following before playing. Active choices also apply to the Morning Rush shortcut. Practice keeps its original rules.

- **Triple Shot Rush** raises run speed by 20% and ground acceleration by 10%.
- **Heavy Roast** raises rising and normal falling gravity and stomp speed by 20%.
- **No Safety Net** removes the checkpoint.
- **Decaf Hazard** speeds up mug patrols by 25% and removes cream shields.

All modified runs are unranked. They still unlock routes and contribute to collection totals. The stage card keeps separate best scores and fastest clears for ranked and modified runs. Map beans sum each stage's best single-run count. Cups are unique across completed runs. Saves and selection are local to the current browser and origin. Storage denial or quota failure leaves the current session playable. No online services are required.

See [architecture](docs/architecture.md), [testing](docs/testing.md), [art direction](docs/art-direction.md), [game design](BaristaRush.md) and [technical design](TECHNICAL_DESIGN.md).

## Phase 4 · The Triple-Sealed Gate

The opening plays on first launch. Press Enter or Space, click or tap to finish a line, then advance. Escape or Skip ends a scene. The map’s **Replay story** toggle repeats scenes on launch for the current session. Launch 1-1 with replay on to revisit the opening.

- **Siren** guards District 1. Jump the sweep and land on the overheated lid with a jump, Spin Jump or Butt-Stomp. Cream absorbs one hit. Double Espresso grants eight seconds of speed and immunity.
- **Express** guards District 2. Hold Jump in a pulsing steam column to rise. Use Spin in midair to dash across a gap or break a cracked crate. After the wall slam, wait for the glowing side valve and dash into it horizontally.
- **Crate-Bot** guards District 3. Hold Jump to latch onto a hook and release on the upswing. Walk up to a crate and use Spin to throw it, or Butt-Stomp it. Send the dropped crates back into the exposed cockpit.
- **Summit Turbines** has diagonal wind tunnels and sticky brass pads. Press Spin as a shot approaches to parry it.
- **The Final Vault** requires all three victories and a clear of 4-5. Spin onto the tail clasp after the clap, counter the flood with crates, then send a Crown Star back at the crown. Win to earn the Champion Crown and roll credits.

## Phase 5 · Ghost races and ranked boards

Choose **Race ghost** on a District Map stage card or the results screen. Auto uses the loaded leader, then your ranked personal best. PB is emerald and #1 is gold. Choose Both or None to override. A new ranked score saves a local replay automatically within the recording limits. Previous scores without replays need a new matching or better run.

Online Top 5 and voluntary **Submit run** use a separately configured [Cloudflare relay](worker/README.md). Submitting shares a public alias, results and input log. Modified runs cannot be submitted. Local play needs no credentials or relay. The landing menu also supports fullscreen where available.

## Phase 6 · Settings and offline play

Open **Settings** on the landing screen or while paused. Music and effects have independent volume controls. Master mute preserves both levels. The first key or tap starts Web Audio. Pausing lowers the music and hiding the tab suspends audio. The kiosk, districts, arenas and ending use original synthesized loops with no audio downloads.

Reduced motion follows your device preference on first use and suppresses camera shake, impact animation and flashing. Screen shake can also be disabled separately. Touch controls support 25–100% opacity. Fullscreen depends on browser support. Preferences use a separate local key, `barista:settings`. Local ghosts retain their original courses and movement rules through br-6.1. New runs use br-7.0.

### Install and update

Visit the HTTPS game in a supported browser and allow the initial load to finish. In Chrome or Edge choose **Install app**. In Safari on iPhone or iPad use **Share → Add to Home Screen**. Launch from the icon and rotate to landscape. Some systems ignore fullscreen or orientation preferences. Offline mode needs the first complete cache and available browser storage. Device scores, progress and local ghosts work without a connection. Online rankings can show their last saved data.

When **Update ready** appears, finish the run, close every tab and installed window for this game, then reopen it. The app never reloads a live run for an update.

### Release checklist

1. Use Node 24. Run `npm ci`, `npm run typecheck` and `npm run test`. Check the [mobile and offline tests](docs/testing.md).
2. Local-only builds need no environment configuration. For online play, follow [the relay instructions](worker/README.md). Verify the data branch and the exact allowed origin (for Pages, `https://reubengre.github.io`). Set the secret only through Wrangler. Verify a ranked submission on a test board before switching traffic. Put only the public HTTPS endpoint in `VITE_LEADERBOARD_URL` at client build time. Omit it to revert to local mode.
3. Run `npm run build` and `npm run preview`. Check the production build on localhost or HTTPS. The development server does not register a service worker. Vite creates a content-versioned `dist/sw.js` after writing the shell and split Three.js assets.
4. Publish the complete contents of `dist/` together at the site root or the Pages project path `/BaristaRush/`. Keep the directory layout intact and serve sw.js as JavaScript with revalidation enabled. Do not copy source, credentials or Worker configuration to Pages. Verify the manifest, offline startup and update behavior on the published origin. Retain the previous complete build for rollback.
