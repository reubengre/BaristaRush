# Verification

Use Node 24. Run npm ci, npm run typecheck, npm run test and npm run build. Run npm run dev for development or npm run preview after building.

Vitest runs in Node without WebGL. physics.test.ts exercises acceleration, speed caps, gravity, sweeps, grace and buffer boundaries, variable jump, spin and stomp. game.test.ts checks clock discard and refresh schedules, logical edges, visibility, listener disposal, state transitions, pause, death, reset, loop ownership and a complete traversal using the shipped geometry.

## Phase 1 practice course checklist

1. Open the local URL in a WebGL 2 browser. Check the console, resize and confirm the canvas fills the viewport. Select Practice course. Backquote should reveal diagnostics.
2. Walk in both directions and hold Shift. Check speed magnitudes 5 and 8. Compare tapped and held Space near spawn. Jump beneath the canopy at X 4. Feet should stop at Y 1.1.
3. Spin with X, press S in midair and hold it through landing. Check the brief freeze and vertical drop. Jump again without releasing S and check for no repeated stomp.
4. Pause during a jump. Verify frozen tick, pose and timer. Resume by button or Escape. Switch tabs and return. Check that play remains paused until resumed.
5. Walk right into the gap. Check death and press R. Repeat during play and pause. Verify spawn, camera, zeroed run time, cleared keys and a single response per Escape press.
6. Hold right at walking speed. Start a full jump around X 9, land across the gap and walk into the wall at X 17. Jump up the wall and the next step, releasing and pressing jump again between jumps. Drop to the lower street and reach the cup sign. Verify a single completion, frozen time and a fresh run on restart.
7. Compare the GDD against the starting branch with git diff main -- BaristaRush.md.

## Phase 2 automated coverage

Run npm run test. The original two suites continue to cover the practice level. morning.test.ts checks schema, quotas, patrol schedules, pickups, swept contacts, branching lanes, the spin pocket, power durations, respawn and scoring. routes.test.ts uses logical keyboard presses at fixed ticks from spawn to both exits and checks terminal idempotence. adapters.test.ts covers storage fallback, touch identity and cancellation, controller deadzone, disconnect and pressed edges. These suites use Node without a browser.

## Morning Rush playtest checklist

1. Start 1-1. Verify Act 1, zero beans, three empty cup slots and a moving timer. Run with Shift. Compare landing on the striped canopy with and without Space held.
2. Follow the sidewalk, then retry on the terrace for Cup 1. Jump on a red mug. Compare a side hit at base tier to one after collecting cream. Confirm shield loss, temporary protection, then death on another hit.
3. Cross the flag at X 120. Die and select Respawn. Check position, empty movement buffers and preserved time and pickups. Press R and check a fresh start.
4. In Act 2 sprint under the counter, jump the sign and stomp the striped grate to collect the two sunken beans. On a second run bounce up to the rooftop and Spin Jump on the mug near X 175 to reach Cup 2.
5. Ride the high awning near X 193, turn back on the chimney ledge and stand at X 201. Check for the Down prompt. A stomp landing must leave the level running. Tap Down once. Check Secret Exit Found, the 15-point bonus, count-up and stored record. Replay and bypass the seal.
6. In Act 3 take Double Espresso near X 272. Check faster movement and contact immunity until the bar runs out. Reach the third cup above the mug on the last ridge. Jump the remaining gaps to the bell. Check Standard Clear, personal best separation and Main menu. Reload, repeat and confirm ties do not award new records.
7. Try simultaneous right, Run and Jump touches, then pointer cancellation and focus loss. Check that controls clear. Repeat with a standard controller using A, B/Y, X/RB/RT, down, Start and Back. Disconnect while moving. Confirm no stuck actions. Verify keyboard-only play with the overlay disabled.
8. Test with storage blocked and confirm both results, replay and menu remain usable. Compare the protected files using git diff phase-1 -- BaristaRush.md PHASE_1.md.

## Phase 3 checks

Run npm run typecheck, npm run test and npm run build. All simulation and campaign tests use Node. allStagesSchema checks registry size, stable IDs, bounds, floor support, quotas and gap lengths. It drives the 19 new courses with logical inputs from spawn and tests all three new secret exits. routes.test.ts covers both Morning Rush exits. Campaign graph tests cover standard and secret paths, shortcuts, the initial lock state and invalid transitions. Keystone tests cover rule copies, active physics, shield removal, checkpoint suppression and rank tags. Save tests cover persistence, invalid input and session fallback.

1. In a fresh browser profile open District Map. Confirm only 1-1 is playable. Inspect locked nodes with arrow keys or touch. Check all district tabs at desktop and phone widths.
2. Follow a standard clear to 1-2. Use the high seal on 1-1 for Cloud Bar. Confirm each exit unlocks only the matching path. Clear 1-4 to reach 1-5 early. Verify each district handoff and the secret sources in the README.
3. Check district palettes, platform edges, alternate upper routes, spring compression and the brass seal. Use Spin Jump on an elevated mug, hold jump through chained awnings, and Butt-Stomp a striped pocket for its cup.
4. Enable each Keystone and retry with combinations. Check raised speeds, heavier falls, missing flag and missing shields. Verify R keeps the selected modifiers without stacking them again. Check the unranked badge on both the stage card and results. Switch all four off and replay for ranked records.
5. Return to the map and reload. Verify the same stage, toggles, PB categories, unique cups and best bean counts. Repeat in a storage-denied browser. Check that the session remains playable.
6. Check the practice shortcut, pause, restart and both original Morning Rush paths. On a physical controller test Back from the menu, left/right selection, A to launch and B to leave the map.

## Phase 4 checks

Run the three npm checks above. bossSystem.test.ts compares deterministic attack traces, checks arena geometry and contacts and plays all four fights from spawn with logical inputs. storyFlow.test.ts covers migration, reload, gate order, completion, clock suspension and input clearing.

1. Use a separate browser profile with a Phase 3 save. Compare stage records, collected items and Keystones before and after opening District Map and reloading.
2. Test both steps of Enter, Space, click and tap. Skip with Escape and the button. Check that the debug tick freezes and held keys do not start a jump when the box closes.
3. Check each district unlock. Win in reverse order. Reload after each seal and check that repeat victories leave the count unchanged. Verify Joel is locked until 3/3.
4. Dodge charge and mug arcs, ride out steam on the pallets, avoid marked drops and time the Siren's three landings. Try a spin counter after the slam. Check cream absorption, Decaf Hazard, retry and pause on each device.
5. Confirm three final phases, reveal, resolution, stats and credits. Check both return buttons on separate clears and confirm the crown persists. Check HUD and touch targets in landscape and narrow portrait.

## Phase 5 checks

Run npm run typecheck, npm run test and npm run build at the root. The Worker is in the typecheck. Node suites cover packing and rejection, both exits with identical positions and results, independent Worlds, catch-up and restart, PB persistence and eviction, Worker replay validation, sorting, network failures and mock GitHub conflicts.

For a local relay see worker/README.md. Complete a ranked stage, submit a name, then verify rank, score, time, exit and replay marker on the map and results. Try None, PB, #1 and Both. Pause, switch stages, retry from a checkpoint and restart. Confirm emerald and gold labels and no effects on pickups or camera. Reload after disconnecting the relay and confirm cached playback. Activate a Keystone and verify submission is unavailable. Check that an earlier save retains its story flags, scores and cups. With no relay URL, verify the local PB on a second launch.

## Phase 6 release checks

Use Node 24. Run npm ci, npm run typecheck, npm run test, npm run build and npm run preview. Check that no JS chunk exceeds 500 kB and the generated sw.js lists every hashed asset, index.html, manifest and both PNG icons. The automated release and offline suites cover preference migration, unavailable storage and audio, reduced motion, live-only events, recorded scores, cache version changes, scoped cleanup and API bypass. Keep replayDeterminism.test.ts unchanged from ccc8bf5.

1. Start with a Phase 5 profile. Verify scores, replays and the campaign after reload. In a fresh profile test the OS reduced motion default. Change mute, both volumes, shake, touch opacity and fullscreen from both menus. Verify keyboard focus, persistence and graceful fallback with storage or fullscreen blocked.
2. With audio enabled, listen for different motifs in the kiosk, four districts, boss phases and victory. Check pause ducking, background suspension and resume. Compare jump, spin, slam, spring, pickups, damage, checkpoint, boss warning and exits with and without ghosts. Only the player should emit effects. Crates remain solid. Hard crate landings and breaking grates use the smash effect.
3. At 667×375 and 844×390 inspect the HUD, pause control, practice timer, boss bar, story, results, map and leaderboard. Verify simultaneous touch input and no accidental page scrolling. Check the rotation prompt at 390×844 and dismiss it. Test notched devices in both orientations.
4. Serve the release at /BaristaRush/ over HTTPS or localhost. Verify service worker scope, install and offline reload with a saved local PB. Check network logs for zero cross-origin cache interception. Publish a changed build on a test origin during a run. Check that the update waits and only announces on menus or results. Close all windows and verify the new shell on reopen. Test storage denial separately.
5. Test Chrome installation and Safari Share → Add to Home Screen on physical devices. For online cutover deploy the Worker per worker/README.md with a scoped secret and matching CORS origin, then build with the public VITE_LEADERBOARD_URL. Check a ranked clear, Top 5 refresh, Keystone exclusion and local fallback after disconnection. Publish only the verified dist directory.
