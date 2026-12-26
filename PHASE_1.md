# BARISTA RUSH — PHASE 1: ENGINE FOUNDATION

## Role

Act as a Principal Game Engine Developer and senior TypeScript/Three.js engineer.

You are implementing Phase 1 of Barista Rush: The Great Decaf Lockout, a 2.5D side-scrolling platformer targeting desktop and mobile browsers.

Repository: reubengre/BaristaRush

## 1. Read and inspect before coding

Read the complete root-level `BaristaRush.md` game design document before making any changes.

Inspect the existing repository, Git status, dependencies, configuration, source files and any existing tests.

The GDD is the authoritative source for the game's creative vision. This prompt defines the technical scope and implementation requirements for Phase 1.

Preserve the original `BaristaRush.md` file unchanged.

Do not overwrite existing working implementations unnecessarily. Do not discard uncommitted user changes.

If an existing architectural decision conflicts materially with this prompt, document the conflict and resolve it conservatively. Ask for clarification if resolving it would require destructive changes or substantially changing the game's design.

## 2. Objective

Implement a small, playable, technically sound platforming prototype.

The objective is to establish the engine foundation, not to build the complete game.

At the end of Phase 1, the player must be able to:

- Start a test level.
- Move left and right.
- Walk and sprint.
- Perform variable-height jumps.
- Perform a Spin Jump.
- Perform a Butt-Stomp.
- Land reliably on platforms.
- Fall into a pit and die.
- Pause and resume.
- Instantly restart.
- Reach a simple goal and complete the test level.

## 3. Technology stack

Use:

- Vite.
- TypeScript with strict mode enabled.
- Three.js.
- Vanilla HTML and CSS for interface overlays.
- Vitest for automated tests.
- npm with a committed package-lock.json.

Use current mutually compatible stable dependencies.

Do not introduce React, a full ECS framework, a general-purpose 3D physics engine or unnecessary runtime dependencies.

Use a custom deterministic 2D kinematic simulation.

Three.js must be responsible for presentation only.

## 4. Architecture

Separate the following concerns:

- Core application lifecycle.
- Fixed-timestep game loop.
- Simulation and collision detection.
- Player state and movement.
- Input abstraction.
- Three.js rendering.
- Camera tracking.
- Level definitions.
- HTML/CSS interface.
- Configuration and tuning constants.
- Automated tests.

Suggested initial structure:

```text
src/
  main.ts
  core/
    Game.ts
    GameLoop.ts
    StateMachine.ts
  simulation/
    World.ts
    Collision.ts
  entities/
    Player.ts
  systems/
    MovementSystem.ts
  input/
    InputManager.ts
    KeyboardInput.ts
  rendering/
    GameRenderer.ts
    CameraController.ts
  levels/
    LevelDefinition.ts
    testLevel.ts
  config/
    physics.ts
  types/
    game.ts
  ui/
    GameUI.ts
  styles/
    main.css
tests/
  unit/
  integration/
docs/
  architecture.md
  testing.md
```

Adapt this structure where necessary to fit existing repository conventions.

Do not create empty directories or placeholder implementations for future phases.

Avoid circular dependencies and global mutable state.

The simulation must not import Three.js, DOM APIs or browser rendering modules.

## 5. Fixed-timestep simulation

Implement a fixed 60 Hz simulation using an accumulator-based game loop.

Requirements:

- Fixed timestep: 1/60 second.
- Rendering uses requestAnimationFrame.
- Simulation timing is independent of rendering refresh rate.
- Store previous and current simulation positions.
- Interpolate rendering positions.
- Cap frame delta at 250 milliseconds.
- Limit catch-up work to five simulation steps per rendered frame.
- Explicitly handle discarded accumulated time.
- Pause simulation when the application loses visibility.
- Clear stale input when focus is lost.
- Prevent duplicate animation loops.
- Provide explicit start, stop and disposal methods.
- Use simulation ticks for gameplay timing.
- Do not use Date.now(), setTimeout() or Math.random() to determine gameplay outcomes.

The simulation must be testable without a browser or WebGL context.

Design the timing system so deterministic input replays can be added in a later phase.

## 6. Coordinate system and physics

Use a 2D gameplay plane:

- X: horizontal movement.
- Y: vertical movement.
- Z: visual depth only.

Use simple axis-aligned bounding-box colliders.

Player collisions must not depend on rendered mesh geometry.

Centralise all tuning constants in a typed physics configuration.

Use the following initial tuning values:

```text
WALK_SPEED = 5
SPRINT_SPEED = 8
GROUND_ACCELERATION = 45
GROUND_DECELERATION = 55
AIR_ACCELERATION = 25
JUMP_VELOCITY = 11
RISING_GRAVITY = 24
FALLING_GRAVITY = 36
MAX_FALL_SPEED = 22
COYOTE_TIME_MS = 100
JUMP_BUFFER_MS = 120
BUTT_STOMP_DELAY_MS = 120
BUTT_STOMP_SPEED = 28
SPIN_JUMP_VELOCITY = 10
SPIN_FALL_GRAVITY = 42
JUMP_RELEASE_MULTIPLIER = 0.45
```

These are initial prototype values, not final game balance.

Convert timing windows to integer simulation ticks consistently.

Implement:

- Horizontal acceleration and deceleration.
- Separate ground and air acceleration.
- Sprint speed.
- Gravity.
- Variable-height jumping.
- Coyote time.
- Jump buffering.
- Spin Jump.
- Butt-Stomp with a brief mid-air pause.
- Ground detection.
- Solid platform collisions.
- Ceiling collisions.
- Wall collisions.
- Fall/death boundary.
- Swept collision or bounded movement substeps to prevent tunnelling during high-speed movement.

For Phase 1, use static rectangular solid platforms only.

Do not implement slopes, moving platforms, one-way platforms or complex rotating colliders.

Document any additional physics constants introduced.

## 7. Player state

Define a typed player model containing:

- Position.
- Previous position.
- Velocity.
- Facing direction.
- Grounded status.
- Movement state.
- Coyote-time counter.
- Jump-buffer counter.
- Butt-Stomp delay counter.
- Power-up tier.

Movement states:

- Grounded.
- Jumping.
- Falling.
- SpinJump.
- ButtStomp.
- Dead.

Power-up tier should support the future values 1, 2 and 3, but remain at tier 1 throughout Phase 1.

Do not implement power-up collection or damage-tier transitions yet.

Define and document explicit movement transition rules.

Prevent contradictory movement states and unintended repeated air jumps.

Jump and Spin Jump must be distinct actions.

Butt-Stomp must only activate while airborne and must not repeatedly trigger while the key remains held.

Use deterministic input priority when multiple actions are pressed simultaneously.

## 8. Input abstraction

Implement a typed InputFrame or equivalent input snapshot.

Separate physical keyboard events from simulation actions.

Keyboard mapping:

- A / Left Arrow: move left.
- D / Right Arrow: move right.
- Space / Z / W: jump.
- X / C: Spin Jump.
- Shift: sprint.
- S / Down Arrow: Butt-Stomp.
- R: quick restart.
- Escape: pause/resume.

Support both pressed-edge and held input states.

Do not allow a single pressed-edge action to be consumed multiple times during catch-up simulation steps.

Prevent browser scrolling from gameplay keys while the game has focus.

Clear input on blur, visibility loss, pause and restart.

Structure the input interface so controller and touch adapters can be added later without modifying the simulation.

Do not implement controller or touch support in Phase 1.

## 9. Application state machine

Implement explicit application states:

- BOOT
- MAIN_MENU
- LEVEL_LOADING
- PLAYING
- PAUSED
- DEAD
- LEVEL_COMPLETE

Define allowed transitions.

Invalid transitions must not silently corrupt game state.

Pause must freeze simulation time, player movement and gameplay timers.

Quick restart must reset:

- Player position and velocity.
- Simulation clock and tick count.
- Input buffers.
- Movement state.
- Temporary simulation state.
- Camera position.
- Level-completion status.

Restart must not reload the webpage.

Restart must not create duplicate event listeners, render loops or Three.js scenes.

## 10. Data-driven test level

Create one small development test level with a unique ID such as `dev-test-01`.

Do not build the full Morning Rush level.

The test level should contain:

- A safe spawn platform.
- Flat ground for movement testing.
- A short platforming gap.
- Raised platforms of different heights.
- A wall for horizontal collision testing.
- An overhead block for ceiling collision testing.
- A pit for death testing.
- A sufficiently tall drop for Butt-Stomp testing.
- A visible goal trigger.

Use a typed level definition rather than hardcoding level geometry into the game loop or player controller.

Use stable IDs for level objects.

The goal must trigger LEVEL_COMPLETE exactly once per run.

## 11. Three.js presentation

Create a simple stylised low-poly coffee-themed presentation using procedural geometry.

Use:

- A recognisable placeholder barista character.
- Cream, espresso-brown and forest-green colours.
- Simple rectangular platforms.
- Basic ambient and directional lighting.
- Lightweight shadows or a blob shadow.
- An orthographic or otherwise stable side-view camera.
- Subtle background depth.

Keep the camera focused on the player.

Camera movement must not affect simulation coordinates.

Implement responsive canvas resizing and cap device pixel ratio at 2.

Dispose of unused geometries, materials, listeners and renderer resources appropriately.

Do not download external art assets.

Do not spend time creating final character models or cinematic effects.

## 12. Minimal interface

Implement a lightweight HTML/CSS interface containing:

- Game title.
- Start button.
- Gameplay control instructions.
- Elapsed run timer.
- Pause overlay.
- Resume button.
- Restart button.
- Death screen.
- Level-complete screen.

Include an optional development debug overlay displaying:

- FPS.
- Simulation tick.
- Player position.
- Player velocity.
- Movement state.
- Grounded status.

The debug overlay should be disabled by default and toggleable with a development key.

Do not implement the full campaign HUD, scoring system or overworld interface.

## 13. Automated tests

Write meaningful automated tests for:

- Fixed-timestep consistency.
- Equivalent simulation results under different render-frame schedules when no time is discarded.
- Horizontal acceleration and speed limits.
- Sprint speed.
- Gravity and falling-speed limits.
- Ground collision.
- Wall collision.
- Ceiling collision.
- High-speed collision tunnelling prevention.
- Coyote-time success and expiration.
- Jump-buffer success and expiration.
- Variable jump height.
- No unintended repeated air jumps.
- Spin Jump transitions.
- Butt-Stomp activation and landing.
- Death boundary.
- Pause and resume.
- Restart resetting simulation state.
- Valid and invalid application-state transitions.
- Goal completion triggering only once.
- Input pressed-edge consumption.

Tests must not require a real WebGL context for simulation behaviour.

Use deterministic test fixtures.

Do not weaken tests merely to make them pass.

## 14. Build and documentation

Provide working npm scripts for:

```text
npm run dev
npm run build
npm run typecheck
npm run test
npm run preview
```

Configure Vite so the eventual GitHub Pages deployment can work under a repository subpath.

Do not deploy the game during this phase.

Create or update README.md with:

- Project description.
- Installation instructions.
- Development commands.
- Controls.
- Current implementation status.
- Known limitations.

Create `docs/architecture.md` explaining:

- Simulation/rendering separation.
- Coordinate system.
- Fixed-timestep implementation.
- Input processing.
- State machines.
- Level definition format.
- Physics tuning decisions.
- Deterministic replay considerations.
- Future extension points.

Create `docs/testing.md` describing automated tests and manual acceptance checks.

Keep documentation accurate to the implemented code.

## 15. Strictly out of scope

Do not implement:

- The full Morning Rush level.
- The 20-stage campaign.
- Overworld map.
- Enemies or combat.
- Boss encounters.
- NPC dialogue.
- Coffee Bean or Golden Cup collection.
- Power-up collection.
- Scoring.
- Checkpoints.
- Secret exits.
- Keystones.
- Ghost recording or playback.
- Leaderboards.
- GitHub API integration.
- Cloudflare Worker.
- Persistent progression.
- Controller support.
- Mobile touch controls.
- PWA service worker.
- Final music or sound effects.
- Production deployment.

Do not introduce unfinished implementations of these systems.

## 16. Repository safety

Preserve BaristaRush.md unchanged.

Do not delete unrelated files.

Do not modify repository secrets or credentials.

Do not hardcode API tokens.

Do not perform destructive Git operations.

Do not force-push, merge into main or push changes to a remote repository without explicit approval.

Use a dedicated Phase 1 branch if the environment supports it and the working tree permits it safely.

If an existing branch or working tree contains unrelated changes, preserve them.

Keep changes focused and reviewable.

## 17. Acceptance criteria

Phase 1 is complete only when:

1. Dependencies install successfully.
2. TypeScript type checking passes.
3. All automated tests pass.
4. The production build succeeds.
5. The test level loads without runtime errors.
6. The player can walk, sprint, jump, Spin Jump and Butt-Stomp.
7. Ground, wall and ceiling collisions work.
8. High-speed movement does not tunnel through test platforms.
9. Falling into the pit triggers death.
10. Pause and resume work correctly.
11. Quick restart restores the initial level state.
12. Repeated restarts do not create duplicate game loops or listeners.
13. Reaching the goal completes the level.
14. Simulation behaviour is independent of rendering refresh rate under normal operation.
15. The original GDD remains unchanged.

Run all available verification commands before declaring completion.

If browser-based manual verification is unavailable, explicitly state which acceptance criteria could not be manually verified.

Do not claim unverified tests or functionality have passed.

## 18. Final report

After implementation, provide:

- Summary of implemented features.
- Final repository structure.
- Important architectural decisions.
- List of created and modified files.
- Dependency changes.
- Exact test and build results.
- Manual verification results.
- Known limitations and outstanding issues.
- Instructions for running the game locally.
- Recommended next steps for Phase 2.

Stop after Phase 1.

Do not automatically proceed to Phase 2.

Begin by reading BaristaRush.md and inspecting the repository, then implement and verify the Phase 1 foundation.
