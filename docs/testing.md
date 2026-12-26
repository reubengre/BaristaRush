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
5. Sprint from the high awning near X 193 to the green hatch at X 209. Jump and stomp onto the arrows. Check Secret Exit Found, the 15-point bonus, count-up and stored record. Replay and bypass the hatch.
6. In Act 3 take Double Espresso near X 272. Check faster movement and contact immunity until the bar runs out. Reach the third cup above the mug on the last ridge. Jump the remaining gaps to the bell. Check Standard Clear, personal best separation and Main menu. Reload, repeat and confirm ties do not award new records.
7. Try simultaneous right, Run and Jump touches, then pointer cancellation and focus loss. Check that controls clear. Repeat with a standard controller using A, B/Y, X/RB/RT, down, Start and Back. Disconnect while moving. Confirm no stuck actions. Verify keyboard-only play with the overlay disabled.
8. Test with storage blocked and confirm both results, replay and menu remain usable. Compare the protected files using git diff phase-1 -- BaristaRush.md PHASE_1.md.

## Phase 3 checks

Run npm run typecheck, npm run test and npm run build. All simulation and campaign tests use Node. allStagesSchema checks registry size, stable IDs, bounds, floor support, quotas and gap lengths. It drives the 19 new courses with logical inputs from spawn and tests all three new secret exits. routes.test.ts covers both Morning Rush exits. Campaign graph tests cover standard and secret paths, shortcuts, the initial lock state and invalid transitions. Keystone tests cover rule copies, active physics, shield removal, checkpoint suppression and rank tags. Save tests cover persistence, invalid input and session fallback.

1. In a fresh browser profile open District Map. Confirm only 1-1 is playable. Inspect locked nodes with arrow keys or touch. Check all district tabs at desktop and phone widths.
2. Follow a standard clear to 1-2. Use the high hatch on 1-1 for Cloud Bar. Confirm each exit unlocks only the matching path. Clear 1-4 to reach 1-5 early. Verify each district handoff and the secret sources in the README.
3. Check district palettes, platform edges, alternate upper routes, spring compression and the green hatch. Use Spin Jump on an elevated mug, hold jump through chained awnings, and Butt-Stomp a striped pocket for its cup.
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
