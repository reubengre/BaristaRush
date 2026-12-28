# Engine architecture

## Lifecycle and time

main.ts owns a single Game, GameLoop, renderer, UI and keyboard binding. The loop schedules one requestAnimationFrame chain. Stop cancels it. Disposal also aborts input and button handlers and releases the renderer, shared shapes, batched scenery and materials. The orthographic camera derives its pose from interpolated coordinates every frame, so it has no tracking history to reset.

Game starts at BOOT and enters MAIN_MENU. Start enters LEVEL_LOADING then PLAYING. Loading may also return to the menu. PLAYING allows PAUSED, DEAD or LEVEL_COMPLETE. PAUSED can resume directly. Pause and terminal screens can return to MAIN_MENU. Restart from any run state goes through loading and replaces the world and clock, clearing input and interpolation. The state machine throws before an invalid mutation. Only PLAYING steps the world, so terminal results are consumed once, even mid-frame.

Clock accumulates fractional ticks at 60 Hz. Each frame contributes up to 250 ms. It executes up to five whole ticks, counts both clipped and excess time in discardedMs and retains only the fraction for interpolation. Pause preserves that fraction, player data and timers. Start, restart and resume reset the frame timestamp to exclude waiting time. The HUD uses world ticks, never wall time.

## Simulation contract

World has no browser or graphics dependencies. Each tick samples one logical InputFrame, stores the previous pose, updates movement, sweeps X then Y, resolves landing and checks death before the goal. Rendering interpolates previous to current at the remaining fraction. Three.js presents the pixel sprites and parallax layers. No mesh feeds collision.

LevelDefinition in levels/LevelDefinition.ts contains an ID, revision, supported spawn, death Y, ordered static solids and one goal rectangle. Rectangles use lower-left coordinates and positive width and height with unique IDs. X increases right and Y increases upward. Player position anchors the feet at bottom center. The 0.68 by 1.4 collider approximates the body and excludes the projecting hat brim. Sweeps clamp each leading face to the nearest crossed plane where perpendicular intervals overlap. Standing contact comes from the downward gravity sweep.

## Controls and transitions

Keyboard aliases share a logical held state. Pressing a second alias does not create another edge. Opposing directions cancel. Sampling clears edges while retaining held actions. Blur, hidden document, pause and restart clear the keyboard queue. Visibility restoration requires deliberate resume. New device adapters can feed the same logical frames.

- Grounded movement approaches run speed with ground acceleration, braking at neutral. Airborne motion approaches its target with air acceleration.
- Walking off enters Falling with six subsequent coyote ticks. A jump consumes ground or grace immediately. A fresh airborne jump request can wait eight ticks including its press tick for landing. A newer request replaces it.
- Airborne Butt-Stomp has priority over Spin Jump, then standard jump. A grounded stomp is ignored. Stomping clears grace and pending jumps, freezes eight ticks, then overrides the fall cap at 28 units/s straight down until contact.
- Jumping uses rising gravity and cuts remaining upward speed once on early release. Apex or ceiling contact enters Falling. SpinJump retains its state through descent with stronger falling gravity. Landing returns either to Grounded or directly to a buffered launch. Crossing the death boundary enters Dead. Practice stays at tier 1.

Physics revision 2 in config/physics.ts uses the Phase 1 trial speeds and accelerations in world units and seconds. Millisecond windows round up to preserve the requested minimum. Future replay verification should pair tick-indexed logical frames with exact physics and level revisions, preserve contact ordering and account for discarded time. Changing the layout or tuning requires revision updates. Additional level definitions and input adapters can reuse World without changing presentation timing.

## Phase 2 course and contacts

The shortcut selects morningRush.ts, and practice selects testLevel.ts. Both use the same World and player movement. The original practice course has empty entity arrays. Morning Rush is divided horizontally at X 120 and 240. Level rectangles use their lower-left point. Patrol bounds refer to the mug's left edge.

World owns one Entities instance per run. The tick order is movement and solid sweeps, descending roof/grate/awning contacts, timer and patrol advancement, fall check, pickups, checkpoint, mug and hazard contacts, then exit detection. Down plus a fresh Jump skips the current roof or suspended counter for one downward step and clears coyote time and buffered jumps. The one-way surfaces only intercept descending feet across their top. A Butt-Stomp removes the striped grate. Only a fresh Down press while grounded over a brass seal selects the secret exit. Down plus Jump takes priority and drops through. Merely walking past does not end play.

Trigger tests sweep the player relative to the previous and current target position. Ordinary jumps must cross the mug top with horizontal overlap. Spin jumps also sweep 0.35 units to each side and defeat mugs without losing speed. Only a direct landing rebounds. A defeated mug leaves play immediately and its launch animation uses the recorded impact tick and direction. Normal and stomp rebounds launch at 12 units/s and spin rebounds at 17. The awning launch is 14 plus 3 when holding jump. A 12-tick compression animation only changes presentation. Rendering interpolates patrol positions, reuses shape geometry and materials and reads removed IDs and timers from the world.

The blue pickup sets tier 3. A damaging hit removes it and starts 72 protection ticks. The orange pickup sets tier 2 for 480 ticks with 1.25 times run speeds and contact immunity. Both replace any previous power. Tier 1 dies on an unprotected hit. Pits bypass both powers.

## Run state and scoring

The checkpoint flag latches for the run. Retry after activation replaces the player at the flag and clears input. Time, patrol progress, collected IDs, broken grate and defeated mugs persist to prevent repeated scoring. Before activation, retry restarts the course. Quick restart always rebuilds the entire world. Death, pause and results freeze elapsed ticks.

ScoringSystem returns one frozen result at the first exit. Points equal beans + 10 times cups + defeated mugs + floor((9000 - ticks) / 120) clamped for the time component to 0–75 + 15 for a secret exit. ResultsUI animates the total independently. LocalScores stores strict score improvements per level and exit and keeps an in-memory record when storage is unavailable.

## Input adapters

Keyboard codes, touch pointer IDs and gamepad action IDs share InputManager. Releasing one source preserves another source holding the same action. Cancellation discards its pending edge. Touch uses pointer capture and auto-enables on touch or coarse-pointer devices. GamepadInput samples the first standard controller before simulation with a 0.25 stick deadzone and edge-detects menu actions. Disconnect cancels pad keys. Pausing clears logical inputs, so held buttons require release before retriggering. See README for bindings.

## Campaign and progression

Phase 3 adds OVERWORLD from MAIN_MENU, PAUSED, DEAD and LEVEL_COMPLETE. The map returns to MAIN_MENU or starts a level through LEVEL_LOADING. A selected stage can be inspected while locked. Launch checks its derived state before creating a World. The map owns button selection, SVG routes and a native Keystone dialog. Rendering skips the gameplay scene while the map is active.

StageRegistry orders the four groups of five. Morning Rush is registered by adding its quotas and theme to a shallow copy. Each new file under levels/district1 through district4 specifies the positions, ordered encounters and three named sections of one stage. course.ts expands them into static LevelDefinition data. Each obstacle is anchored by its X coordinate. Cuts partition the base street into solid spans. Pockets add a breakable cover and sunken collectible chamber. Towers and chained awnings offer optional high lines. Spin lanes use an elevated mug to reach a cup. Stage-prefixed IDs keep repeated features distinct. A feature is authored once at a given coordinate. The runtime receives plain data.

CampaignGraph derives node states from the save. The first node is initially available. Standard clears open ordinary prerequisite edges, using OR for alternate paths into stage 5. AND is supported for nodes requiring all parents. A secret target requires its source's secret flag. A standard stage 5 clear opens the district fight. Its seal unlocks the next district. The four secret stages lead back to their own district's fifth node. The stage card reports both exit flags even when the secret state takes precedence on the map.

## Run rules and persistence

World retains the source definition separately from its run view. rulesFor normalizes selected IDs in declaration order, copies tuning and freezes rule data. A modified view adjusts patrol speeds, filters shield pickups and can omit the checkpoint. Restart rebuilds from the original source with the same selection, avoiding compound changes. Movement reads run physics. The fixed 60 Hz accumulator, contacts and additive scoring formula are unchanged. RunSummary includes a frozen list of active Keystones, isRanked, and collected Golden Cup IDs. No active keys means ranked.

SaveManager writes JSON under `barista:campaign:v1`. Schema version 1 stores lastSelectedStageId, activeKeystones and records indexed by registered stage ID. Each record has standardCleared, secretCleared, bestRankedScore, bestRankedTimeTicks, bestKeystoneScore, bestKeystoneTimeTicks, bestBeans and goldenCupsFound. The results transition merges flags and unique cup IDs, maximizes score and beans, and minimizes time independently. Modified runs count for unlocks and collection. Totals and unlocked nodes derive from records. The map does not count repeat clears twice.

Loads normalize known stages, Keystone names, flags, counts and registered cup IDs. Missing or malformed saves start with empty records. Failed writes preserve session data and show a session-only status. The Phase 2 LocalScores per-exit keys remain in use, with a distinct modified namespace. They do not contain enough detail to reconstruct old campaign runs. The campaign ledger starts on the first Phase 3 clear.

## Phase 4 · Arenas and story

The arenas live outside the scoring registry. CampaignGraph checks all previous seals and district finishes before offering a fight. The vault also requires 4-5. The save stores enteredDistricts separately from stage selection so previewing a district never reveals its name. The reveal scene permanently sets revealSeen.

BossSystem samples attack trajectories on the 60 Hz clock. Warnings last 36–48 ticks. Open hatch hits require descending feet and a boss-specific move. The crane’s temporary cargo is one-way geometry. The cathedral has three attack patterns selected at six, four and two HP. The transition at four interrupts the catch-up loop before the next step. Rendering uses cached nearest-filtered sprites and presentation-only parallax.

GameUI owns story transitions. DialogueUI opens a modal over the map or arena, freezes Game.frame and clears held actions, pending edges and the jump buffer on both boundaries. Gamepad polling observes buttons without dispatch during overlays. The typewriter uses presentation time. Victory is saved before debrief and credits.

Schema 2 retains the original storage key for discovery. A version 1 read normalizes the existing selection, Keystone toggles and all registered records before writing version 2 with empty defeatedBosses and seenCutscenes and a false campaignComplete flag. Subsequent reads whitelist and deduplicate seals and scenes and reject a completion flag without three seals. Blocked writes leave the migrated session playable.

## Phase 5 · Replay and boards

Game samples once per fixed tick and feeds the same frame to the recorder and World. The JSON replay carries stageId, rulesetVersion, activeKeystones and consecutive [duration, mask] pairs. Bits 0–1 store move plus one. Bits 2–6 are jump, held, spin, sprint and stomp. Bit 7 records Down combined with a fresh Jump, valid only with bit 2 since br-5.4. Pauses and dialogue add no frames. A checkpoint death implies a zero-tick respawn before the next input. A full restart replaces the recorder and every ghost. Local ghosts recorded under br-5.1 use the original ledges. Online boards accept only the current revision. Versions br-5.1 and br-5.2 retain stomp-only mug contacts. Through br-5.3 every district used steady mug patrols. Through br-5.4 ghost playback uses the old stomp entrances. Through br-5.5 playback omits district powers and the extra brass entrances. Through br-6.0 the run bit selects the legacy walking or running speed. New inputs run automatically. Version br-6.1 covers the current physics, input, collision, scoring and stage definitions. Bump RULESET_VERSION whenever a change could affect deterministic output.

A ReplayPlayer owns a new World and advances once per live tick. Only the renderer reads its position. Ghosts sample the actor frames with the existing nearest-filter sprite cache and independent tinted materials. Auto chooses a loaded #1, then the local PB. The selection is sampled at launch. A late response applies to the next start. No live network call blocks play.

The v2 campaign ledger remains unchanged. Separate barista:pb:<id> keys store highest-ranked-score replays with faster tie breaks. They are independent of the ledger's fastest time. The codec limits logs to 36,000 ticks, 4,096 pairs and 48 KiB. Oversize runs retain normal game results without a shareable replay. Quota pressure evicts replaceable barista:top:<id> boards first, then other ghost payloads. Session copies remain available after storage denial.

The optional VITE_LEADERBOARD_URL points to a separately deployed Worker. Submissions require an explicit action and a ranked run. Only the Worker holds the GitHub credential. See worker/README.md for setup. The relay checks the origin, bounds and ruleset, verifies the actual result by replay, and updates five entries using GitHub Contents SHA concurrency control. A three-second client timeout leaves cached boards and local runs playable.
