# Engine architecture

## Lifecycle and time

main.ts owns a single Game, GameLoop, renderer, UI and keyboard binding. The loop schedules one requestAnimationFrame chain. Stop cancels it. Disposal also aborts input and button handlers and releases the renderer, shared shapes, batched scenery and materials. The orthographic camera derives its pose from interpolated coordinates every frame, so it has no tracking history to reset.

Game starts at BOOT and enters MAIN_MENU. Start enters LEVEL_LOADING then PLAYING. Loading may also return to the menu. PLAYING allows PAUSED, DEAD or LEVEL_COMPLETE. PAUSED can resume directly. Pause and terminal screens can return to MAIN_MENU. Restart from any run state goes through loading and replaces the world and clock, clearing input and interpolation. The state machine throws before an invalid mutation. Only PLAYING steps the world, so terminal results are consumed once, even mid-frame.

Clock accumulates fractional ticks at 60 Hz. Each frame contributes up to 250 ms. It executes up to five whole ticks, counts both clipped and excess time in discardedMs and retains only the fraction for interpolation. Pause preserves that fraction, player data and timers. Start, restart and resume reset the frame timestamp to exclude waiting time. The HUD uses world ticks, never wall time.

## Simulation contract

World has no browser or graphics dependencies. Each tick samples one logical InputFrame, stores the previous pose, updates movement, sweeps X then Y, resolves landing and checks death before the goal. Rendering interpolates previous to current at the remaining fraction. Three.js owns lighting, depth, the visual spin and shadow. No mesh feeds collision.

LevelDefinition in levels/LevelDefinition.ts contains an ID, revision, supported spawn, death Y, ordered static solids and one goal rectangle. Rectangles use lower-left coordinates and positive width and height with unique IDs. X increases right and Y increases upward. Player position anchors the feet at bottom center. The 0.68 by 1.4 collider approximates the body and excludes the projecting hat brim. Sweeps clamp each leading face to the nearest crossed plane where perpendicular intervals overlap. Standing contact comes from the downward gravity sweep.

## Controls and transitions

Keyboard aliases share a logical held state. Pressing a second alias does not create another edge. Opposing directions cancel. Sampling clears edges while retaining held actions. Blur, hidden document, pause and restart clear the keyboard queue. Visibility restoration requires deliberate resume. New device adapters can feed the same logical frames.

- Grounded movement approaches walk or sprint speed with ground acceleration, braking at neutral. Airborne motion approaches its target with air acceleration.
- Walking off enters Falling with six subsequent coyote ticks. A jump consumes ground or grace immediately. A fresh airborne jump request can wait eight ticks including its press tick for landing. A newer request replaces it.
- Airborne Butt-Stomp has priority over Spin Jump, then standard jump. A grounded stomp is ignored. Stomping clears grace and pending jumps, freezes eight ticks, then overrides the fall cap at 28 units/s straight down until contact.
- Jumping uses rising gravity and cuts remaining upward speed once on early release. Apex or ceiling contact enters Falling. SpinJump retains its state through descent with stronger falling gravity. Landing returns either to Grounded or directly to a buffered launch. Crossing the death boundary enters Dead. Tier stays at 1.

Physics revision 2 in config/physics.ts uses the Phase 1 trial speeds and accelerations in world units and seconds. Millisecond windows round up to preserve the requested minimum. Future replay verification should pair tick-indexed logical frames with exact physics and level revisions, preserve contact ordering and account for discarded time. Changing the layout or tuning requires revision updates. Additional level definitions and input adapters can reuse World without changing presentation timing.

## Phase 2 course and contacts

The app selects morningRush.ts or testLevel.ts at start. Both use the same World and player movement. The original practice course has empty entity arrays. Morning Rush is divided horizontally at X 120 and 240. Level rectangles use their lower-left point. Patrol bounds refer to the mug's left edge.

World owns one Entities instance per run. The tick order is movement and solid sweeps, descending roof/grate/awning contacts, timer and patrol advancement, fall check, pickups, checkpoint, mug and hazard contacts, then exit detection. The one-way surfaces only intercept descending feet across their top. A Butt-Stomp removes the striped grate. Landing on the high green hatch with a Butt-Stomp selects the secret exit. Merely walking past does not end play.

Trigger tests sweep the player relative to the previous and current target position. Mug defeats require crossing the top with horizontal overlap at impact. Normal and stomp rebounds launch at 12 units/s and spin rebounds at 17. The awning launch is 14 plus 3 when holding jump. A 12-tick compression animation only changes presentation. Rendering interpolates patrol positions, reuses shape geometry and materials and reads removed IDs and timers from the world.

The blue pickup sets tier 3. A damaging hit removes it and starts 72 protection ticks. The orange pickup sets tier 2 for 480 ticks with 1.25 times walk and sprint speeds and contact immunity. Both replace any previous power. Tier 1 dies on an unprotected hit. Pits bypass both powers.

## Run state and scoring

The checkpoint flag latches for the run. Retry after activation replaces the player at the flag and clears input. Time, patrol progress, collected IDs, broken grate and defeated mugs persist to prevent repeated scoring. Before activation, retry restarts the course. Quick restart always rebuilds the entire world. Death, pause and results freeze elapsed ticks.

ScoringSystem returns one frozen result at the first exit. Points equal beans + 10 times cups + defeated mugs + floor((9000 - ticks) / 120) clamped for the time component to 0–75 + 15 for a secret exit. ResultsUI animates the total independently. LocalScores stores strict score improvements per level and exit and keeps an in-memory record when storage is unavailable.

## Input adapters

Keyboard codes, touch pointer IDs and gamepad action IDs share InputManager. Releasing one source preserves another source holding the same action. Cancellation discards its pending edge. Touch uses pointer capture and auto-enables on touch or coarse-pointer devices. GamepadInput samples the first standard controller before simulation with a 0.25 stick deadzone and edge-detects menu actions. Disconnect cancels pad keys. Pausing clears logical inputs, so held buttons require release before retriggering. See README for bindings.
