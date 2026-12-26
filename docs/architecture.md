# Phase 1 architecture

## Lifecycle and time

main.ts owns a single Game, GameLoop, renderer, UI and keyboard binding. The loop schedules one requestAnimationFrame chain. Stop cancels it. Disposal also aborts input and button handlers and releases the renderer, shared shapes, batched scenery and materials. The orthographic camera derives its pose from interpolated coordinates every frame, so it has no tracking history to reset.

Game starts at BOOT and enters MAIN_MENU. Start enters LEVEL_LOADING then PLAYING. Loading may also return to the menu. PLAYING allows PAUSED, DEAD or LEVEL_COMPLETE. Only PAUSED can resume directly. Restart from any run state goes through loading and replaces the world and clock, clearing input and interpolation. The state machine throws before an invalid mutation. Only PLAYING steps the world, so terminal results are consumed once, even mid-frame.

Clock accumulates fractional ticks at 60 Hz. Each frame contributes up to 250 ms. It executes up to five whole ticks, counts both clipped and excess time in discardedMs and retains only the fraction for interpolation. Pause preserves that fraction, player data and timers. Start, restart and resume reset the frame timestamp to exclude waiting time. The HUD uses world ticks, never wall time.

## Simulation contract

World has no browser or graphics dependencies. Each tick samples one logical InputFrame, stores the previous pose, updates movement, sweeps X then Y, resolves landing and checks death before the goal. Rendering interpolates previous to current at the remaining fraction. Three.js owns lighting, depth, the visual spin and shadow. No mesh feeds collision.

LevelDefinition in levels/testLevel.ts contains an ID, revision, supported spawn, death Y, ordered static solids and one goal rectangle. Rectangles use lower-left coordinates and positive width and height with unique IDs. X increases right and Y increases upward. Player position anchors the feet at bottom center. The 0.68 by 1.4 collider approximates the body and excludes the projecting hat brim. Sweeps clamp each leading face to the nearest crossed plane where perpendicular intervals overlap. Standing contact comes from the downward gravity sweep.

## Controls and transitions

Keyboard aliases share a logical held state. Pressing a second alias does not create another edge. Opposing directions cancel. Sampling clears edges while retaining held actions. Blur, hidden document, pause and restart clear the keyboard queue. Visibility restoration requires deliberate resume. New device adapters can feed the same logical frames.

- Grounded movement approaches walk or sprint speed with ground acceleration, braking at neutral. Airborne motion approaches its target with air acceleration.
- Walking off enters Falling with six subsequent coyote ticks. A jump consumes ground or grace immediately. A fresh airborne jump request can wait eight ticks including its press tick for landing. A newer request replaces it.
- Airborne Butt-Stomp has priority over Spin Jump, then standard jump. A grounded stomp is ignored. Stomping clears grace and pending jumps, freezes eight ticks, then overrides the fall cap at 28 units/s straight down until contact.
- Jumping uses rising gravity and cuts remaining upward speed once on early release. Apex or ceiling contact enters Falling. SpinJump retains its state through descent with stronger falling gravity. Landing returns either to Grounded or directly to a buffered launch. Crossing the death boundary enters Dead. Tier stays at 1.

Physics revision 1 in config/physics.ts uses the Phase 1 trial speeds and accelerations in world units and seconds. Millisecond windows round up to preserve the requested minimum. Future replay verification should pair tick-indexed logical frames with exact physics and level revisions, preserve contact ordering and account for discarded time. Changing the layout or tuning requires revision updates. Additional level definitions and input adapters can reuse World without changing presentation timing.
