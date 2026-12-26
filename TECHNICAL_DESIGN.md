# Barista Rush — Technical Design

Companion to [BaristaRush.md](BaristaRush.md), the creative source of truth. Audited against design blob `e7381ccd3805cdb2c2794567d1d541f8fd7e4854` on main. This document records the proposed technical architecture, not implemented features. Phase 1 is governed by [PHASE_1.md](PHASE_1.md). Later-phase balancing and product decisions below are recommendations to confirm before implementing those features.

## 1. Architectural goals

- Original, coffee-themed 2.5D platformer: a fixed X/Y gameplay plane, with Z depth, low-poly 3D models and lighting reserved for presentation. No reproduction of existing games' levels or assets.
- Desktop browser (keyboard/controller) and landscape mobile PWA.
- Standard stages target 90–120 seconds. One excellent playable prototype precedes the 20-stage campaign.
- Simulation, input, rendering, UI and persistence have separate responsibilities. Rendering never determines gameplay outcomes.
- Data-driven levels and boss patterns; shared systems rather than a separate gameplay implementation per stage.
- Offline single-player remains functional without leaderboard access.

## 2. Stack and dependencies

| Area | Recommendation |
|---|---|
| Language/build | Strict TypeScript, Vite, npm and committed lockfile |
| Rendering | Three.js, procedural low-poly assets, HTML/CSS overlays |
| Physics | Custom deterministic 2D kinematic simulation; no general-purpose 3D physics engine |
| State | Typed finite state machines |
| Audio | Web Audio API, optional Howler.js for loops |
| Persistence | Versioned localStorage; IndexedDB if replay size requires it |
| Testing | Vitest unit/integration; Playwright browser tests later |
| Hosting | GitHub Pages, repository-subpath compatible |
| Ranking | Cloudflare Worker preferred over Apps Script; server-side replay validation |
| CI/CD | GitHub Actions after foundation is stable |

Avoid React, a full ECS framework and unnecessary dependencies initially. Use compatible stable versions and pin resolved dependencies. Phase 1 does not deploy, introduce a backend, or build music.

## 3. Folder structure (target architecture)

```text
BaristaRush/
  BaristaRush.md
  TECHNICAL_DESIGN.md
  PHASE_1.md
  README.md
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  index.html
  .gitignore
  src/
    main.ts
    core/          # Application lifecycle, game loop, clock, FSM
    simulation/    # World, collision, deterministic update
    entities/      # Player, enemies, projectiles
    systems/       # Movement, combat, scoring, pickups
    input/         # Keyboard, controller and touch adapters
    rendering/     # Three.js scenes, models, camera
    levels/        # Typed, data-driven level definitions
    bosses/        # Encounter controllers and attack patterns
    overworld/     # Map and progression graph
    ui/            # HUD, menus, results
    styles/
    audio/
    ghosts/        # Visual recording, interpolation, input replay
    persistence/   # Save data, validation and migrations
    services/      # Leaderboard client
    config/        # Central tuning
    types/         # Shared contracts
  public/
    assets/
    icons/
  tests/
    unit/
    integration/
    e2e/
  server/
    worker/        # Future ranking API / replay verifier
  docs/
    architecture.md
    testing.md
```

Create directories incrementally; do not create empty stubs for deferred features. Simulation imports no Three.js, DOM or renderer APIs. Input adapters produce logical input snapshots. Rendering reads simulation state and interpolates it. UI consumes state and events without mutating physics directly. Backend replay verification must be able to execute the same simulation independently of browser rendering.

## 4. Game loop, timing and physics

```mermaid
flowchart TD
  A[requestAnimationFrame] --> B[Sample and queue inputs]
  B --> C[Fixed simulation tick: 60 Hz]
  C --> D[Update movement and physics]
  D --> E[Resolve contacts and gameplay events]
  E --> F{More accumulated ticks?}
  F -->|Yes| C
  F -->|No| G[Render interpolated world and HUD]
  G --> A
```

Use a 1/60-second accumulator and independent rendering refresh rate. Store previous and current positions and interpolate with remaining accumulator fraction. Cap frame delta at 250 ms, catch-up work at five simulation steps per render, and explicitly discard excess time rather than falling behind indefinitely. Track discards for future ranked eligibility. Pause on visibility loss, clear stale inputs on blur/pause/restart, and require deliberate resume. Never accumulate paused wall time. No Date.now(), setTimeout() or Math.random() as gameplay authority; use integer ticks and seeded deterministic RNG when needed. Define stable update/event ordering; process pressed edges once even during catch-up.

Initial playtest targets (not final balance):

| Constant | Value |
|---|---:|
| WALK_SPEED | 5 units/s |
| SPRINT_SPEED | 8 units/s |
| GROUND_ACCELERATION | 45 units/s² |
| GROUND_DECELERATION | 55 units/s² |
| AIR_ACCELERATION | 25 units/s² |
| JUMP_VELOCITY | 11 units/s |
| RISING_GRAVITY | 24 units/s² |
| FALLING_GRAVITY | 36 units/s² |
| MAX_FALL_SPEED | 22 units/s |
| COYOTE_TIME_MS | 100 |
| JUMP_BUFFER_MS | 120 |
| BUTT_STOMP_DELAY_MS | 120 |
| BUTT_STOMP_SPEED | 28 units/s |
| SPIN_JUMP_VELOCITY | 10 units/s |
| SPIN_FALL_GRAVITY | 42 units/s² |
| JUMP_RELEASE_MULTIPLIER | 0.45 |
| HITSTOP_MS (later) | 40 |
| DAMAGE_INVULNERABILITY_MS (later) | 1000 |

Define rounding from ms to integer ticks consistently (e.g. ceiling for grace windows). Y is up; gameplay positions have no Z component. Use axis-aligned bounding boxes, stable contact ordering, ground/ceiling/wall resolution and swept tests or bounded substeps to prevent tunnelling. Butt-Stomp overrides the ordinary falling cap while active. Define collider dimensions and anchor conventions explicitly. Do not infer collision from mesh geometry.

Phase 1: static solid rectangles only. Later: define moving-platform carry and momentum, one-way surfaces, corner-correction tolerance, springs, conveyors, ice, overhead block breaking, crush logic and moving/rotating hazards. Prevent overlap, repeated grounded jumps and conflicting contact outcomes. Pin level layout and physics revisions for replay compatibility.

## 5. State machines

### Application lifecycle

```mermaid
stateDiagram-v2
  [*] --> BOOT
  BOOT --> MAIN_MENU
  MAIN_MENU --> OVERWORLD
  MAIN_MENU --> LEVEL_LOADING: Phase 1 test level
  OVERWORLD --> LEVEL_LOADING
  LEVEL_LOADING --> PLAYING
  LEVEL_LOADING --> MAIN_MENU: load failure
  PLAYING --> PAUSED
  PAUSED --> PLAYING
  PLAYING --> DEAD
  PLAYING --> LEVEL_COMPLETE
  DEAD --> LEVEL_LOADING: restart
  DEAD --> PLAYING: casual checkpoint only (later)
  PLAYING --> LEVEL_LOADING: quick restart
  PAUSED --> LEVEL_LOADING: restart
  LEVEL_COMPLETE --> LEVEL_LOADING: replay
  LEVEL_COMPLETE --> RESULTS
  RESULTS --> OVERWORLD
  RESULTS --> LEVEL_LOADING: replay
```

Phase 1 implements BOOT, MAIN_MENU, LEVEL_LOADING, PLAYING, PAUSED, DEAD and LEVEL_COMPLETE only. Loading and terminal transitions must be idempotent. Pause freezes simulation time. Restart creates a fresh run in the same page, resetting all transient state and buffer/clock/camera data without creating duplicate listeners, scenes or animation loops.

### Player movement

Movement states: grounded, jumping, falling, spinJump, buttStomp, hurt, dead (hurt is deferred until combat). Power-up tier, facing, grounded contact and invulnerability are separate properties, with documented consistency invariants. Grounded/coyote jump or spin consumes the jump opportunity; release shortens upward standard jump. Walking off a ledge starts coyote time. Airborne landing returns to grounded and can consume a valid buffered jump. Butt-Stomp only activates on an airborne pressed edge, first pauses then drops vertically; landing resolves it. Damage interrupts movement; terminal death overrides movement. Pick a deterministic simultaneous-input priority and document it. No held-key retrigger, repeated air jumps, or indefinite coyote time. Grounded/contact flags must agree with actual collision results.

### Boss encounter (future)

```mermaid
stateDiagram-v2
  [*] --> INTRO
  INTRO --> TELEGRAPH
  TELEGRAPH --> ATTACK
  ATTACK --> EXPOSED
  EXPOSED --> RECOVERY: missed window
  EXPOSED --> HIT: valid weak-point contact
  HIT --> RECOVERY: HP remains
  HIT --> VICTORY: HP zero
  RECOVERY --> TELEGRAPH
```

Parameterise attack timing, telegraph, vulnerability, recovery, projectile rules and arena reset. One valid hit per vulnerability window. Major bosses have 3 HP each; final boss 5 HP with phase transitions after hits 2 and 4. All three starting districts must be feasible first. Decide precise timings and boss projectile interactions through encounter playtesting. Reveal Joel only at the intended arena moment; the public source itself contains spoilers.

## 6. Proposed core contracts

Illustrative TypeScript contracts; implement only the needed subset per phase. Prefer discriminated entity definitions over unvalidated arbitrary properties as the roster grows. Validate loaded data and stable IDs.

```typescript
type Vec2 = { x: number; y: number };
type PowerUpTier = 1 | 2 | 3;
type MovementState =
  | "grounded" | "jumping" | "falling" | "spinJump"
  | "buttStomp" | "hurt" | "dead";

interface PlayerState {
  position: Vec2;
  previousPosition: Vec2;
  velocity: Vec2;
  facing: -1 | 1;
  movement: MovementState;
  powerUp: PowerUpTier;
  grounded: boolean;
  coyoteTicks: number;
  jumpBufferTicks: number;
  invulnerabilityTicks: number;
  stompDelayTicks: number;
}

interface InputFrame {
  tick: number;
  moveX: number;
  jumpPressed: boolean;
  jumpHeld: boolean;
  spinPressed: boolean;
  sprintHeld: boolean;
  stompPressed: boolean;
  shootPressed: boolean;
}

interface EntityDefinition {
  id: string;
  type: string;
  position: Vec2;
  properties: Record<string, unknown>;
}

interface PlatformDefinition {
  id: string;
  position: Vec2;
  size: Vec2;
  oneWay: boolean;
}

interface ExitDefinition {
  id: string;
  type: "normal" | "secret";
  unlocks: string[];
  position: Vec2;
  size: Vec2;
}

interface LevelDefinition {
  id: string;
  version: number;
  name: string;
  districtId: string;
  parTimeMs: number;
  spawn: Vec2;
  bounds: { min: Vec2; max: Vec2 };
  deathY: number;
  platforms: PlatformDefinition[];
  entities: EntityDefinition[];
  exits: ExitDefinition[];
}

interface ScoreBreakdown {
  timeBonus: number;
  beans: number;
  goldenCups: number;
  enemies: number;
  chainBonus: number;
  goalHeight: number;
  finishBonus: number;
}

interface RunState {
  id: string;
  levelId: string;
  levelVersion: number;
  physicsVersion: number;
  rulesVersion: number;
  elapsedTicks: number;
  seed: number;
  rankedEligible: boolean;
  damageTaken: number;
  deaths: number;
  collectedIds: string[];
  defeatedEnemyIds: string[];
  score: ScoreBreakdown;
  activeKeystones: string[];
}

interface GhostFrame {
  tick: number;
  x: number;
  y: number;
  facing: -1 | 1;
  animation: string;
  powerUp: PowerUpTier;
}

interface GhostRecording {
  levelId: string;
  levelVersion: number;
  physicsVersion: number;
  sampleRate: 10;
  frames: GhostFrame[];
}

interface SaveData {
  schemaVersion: number;
  unlockedLevels: string[];
  clearedLevels: string[];
  defeatedBosses: string[];
  collectedGoldenCupIds: string[];
  unlockedKeystones: string[];
  activeKeystones: string[];
  personalBests: Record<string, {
    score: number;
    timeMs: number;
    levelVersion: number;
  }>;
  settings: {
    musicVolume: number;
    effectsVolume: number;
    autoRun: boolean;
    haptics: boolean;
  };
}
```

Extend PB records before persistence is implemented: separate best-score run (including its score breakdown and ghost reference) from fastest clear, distinguish level/physics/rules version and exit category, and keep ranked and modified-run records separate. Input replay is a separate seed + tick-indexed logical input stream, not a visual ghost. Save validation, migration and corrupt/quota-exceeded fallback are required. Store unlocks and unique cup IDs idempotently; use namespaced IDs across levels. The canonical progression graph should derive availability to avoid conflicting redundant unlock fields.

## 7. Audit: gaps and recommended resolutions

### Controls and power-ups (GDD §6)

- Reserve Shift for sprint, E for Espresso Shot to avoid hold/tap conflicts. Input adapters support edge versus held actions, multiple equivalent key bindings, simultaneous movement cancellation policy, controller dead zones, pointer cancellation and focus loss.
- Proposed damage chain: Shield (tier 3) → Double Espresso (tier 2) → Regular (tier 1) → death. Duplicate or weaker pickups never downgrade or add extra tiers. Pits are always fatal. Use a damage invulnerability window. One-Sip disables pickups. Define direct tier-3 pickup from tier 1, growth under low ceilings and tier carry between stages before adding power-ups (recommended stage starts at tier 1, unless explicitly designed otherwise).
- Double Espresso increases sprint by 12%; Whipped Cream Shot does not consume shield. Decide whether tier 3 retains the sprint perk; recommended yes. Define shot cooldown, velocity, lifetime, impact matrix and maximum projectiles. Stomp versus side contact needs explicit determination.
- Enemy reactions need a consistent table for safe stomps, spin bounces, nonlethal stuns, projectile impacts, hazard damage and scoring. Rebound-only contacts should not farm score.

### Scoring and checkpoint rules (GDD §§5, 9)

- Time bonus = max(0, floor((parTimeMs - elapsedTimeMs) / 2000)). Standard par is 150 seconds; use integer timing policy and snapshot terminal state once.
- Beans +1 each, cups +10 each, base enemy defeat +1 (forklift +2 where specified). Proposed airborne successive qualifying kills add 0, 1, 2, 3… bonus; reset chain on ground contact or damage. Score each entity once, not on repeated stuns or bounces.
- Goal sign height 1–5 points: define five explicit height bands and a one-shot trigger. Secret exit ends immediately and uses a separate completion/ranking category; define category-specific par and goal bonus prior to ranked release.
- GDD calls the +5 bonus both clean/no-hit and powered finish. Recommend a Powered Finish bonus for finishing with tier 2 or 3, even after prior damage; track no-hit separately. Confirm before Phase 2.
- The GDD's 86-second example is correct: 32 time +30 beans +30 cups +9 enemy/chain +5 goal +5 powered = 111. Time is not necessarily dominant; decide whether this balance intentionally rewards collection over speed.
- Verify exact Morning Rush layout: 36 distinct beans and 3 cups including hidden and branch items, reachable routes, safe checkpoint spawn, actual timings, score/time tradeoffs. Do not assume all collectibles can be picked up on the fastest path.
- Casual checkpoint captures position, tier, entity snapshot, collection and defeat IDs and score. Restore coherent snapshot on death with no duplicate scoring. Keep elapsed run time advancing across attempts (except paused simulation) and track deaths separately; confirm timing policy. Ranked checkpoint respawn invalidates ranking; quick restart always starts a clean run.
- All gameplay-changing Keystones disable standard ranked eligibility, not just Bean Magnet. Cosmetic modifiers may remain ranked. Freeze selected mode/modifiers at run start.

### Progression (GDD §§2–4)

The main campaign has 12 standard levels, 4 secret levels and 4 boss encounters (20 stages).

- The Kiosk unlocks 1-1, 2-1 and 3-1 immediately. Normal clears unlock successive stages; 1-3/2-3/3-3 unlock their bosses. Three unique boss seals unlock 4-1, then 4-2, 4-3 and Boiler King.
- All six permutations of the three initial boss clears must reach the same gate-open state. Defeated bosses grant unique permanent seals; repeated clears do not duplicate them.
- Secret exits unlock relevant branch, not normal progression unless specified. B-1 via 1-1; B-2 via 3-2; S-1 via 2-1 or 2-3. S-2 recommendation: both 4-2 secret discovery and >=30 unique Golden Cups.
- Define exact bridge thresholds, secret-stage rewards and paths back to hub. Distinguish Overdrive Vault (S-2) from post-game Speedrun Vault (recommend menu/challenge hub, not an uncounted 21st stage). Confirm author ghost content.
- Node status must distinguish locked/available/cleared/incomplete collectibles/secret found independently; never rely exclusively on colour. Handle hover, controller focus and touch equivalents.
- Confirm persistence policy for cups on death, exit and partial runs; recommend committing unique cup progress after successful completion only.

### Ghosts and leaderboard (GDD §9)

- A 10 Hz visual ghost captures every six simulation ticks, including start/end, with interpolation and non-interactive collision-free visuals. At 120 seconds, ~1,200 samples; 10 KB needs compact quantised encoding rather than assuming ordinary JSON fits. Define coordinate precision, time limits, frame/byte caps, animation enum and version compatibility.
- PB score and fastest time are separate records. Sort shared Top 5 by score descending, time ascending, earliest accepted submission if tied. Establish stable player identifier, deduplication policy, sanitized display names and unique submission IDs. Keep only #1 visual ghost in published leaderboard file. Pin local PB separately when unranked/outside Top 5.
- Protecting the GitHub token alone does not validate browser-supplied claims. Never ship tokens to client assets. Server recomputes result against deterministic input replay, exact level/physics/rules revisions and seed; treat client score, time, and visual frames as untrusted. Replay verification reduces fabricated-score risk but cannot guarantee absolute fairness or prevent automation. Verify the cross-runtime numeric behaviour before competitive launch.
- Proposed relay: Cloudflare Worker with server-side secret, narrowly scoped repository permissions, schema/size limits, rate limits, idempotency and replay verification. Serialize writes (or use compare-and-swap with SHA conflict retries). Use GitHub /leaderboard/<levelId>.json as published data, not a high-frequency transactional database; partition version/exit categories as needed. Retain enough private audit data for validation while publishing only necessary leaderboard fields.
- Rank only successfully completed eligible runs; disallow gameplay modifiers, checkpoint respawns and excessive dropped simulation time. Decide pause/focus-loss handling for verified runs, and enforce any policy consistently. Old ghosts/replays cannot compete with incompatible content.
- Offline play never blocks on backend. Gracefully handle missing/corrupt/stale leaderboards, offline queued submission deduplication, rejected submissions, concurrent updates and server rate limits. Avoid rendering untrusted HTML or secrets in public records.

### Mobile, audio and PWA (GDD §§10–11)

- Fullscreen, orientation lock, vibration and install support vary; use feature detection, safe-area insets, portrait rotate prompt and graceful fallbacks. Do not guarantee true fullscreen or 60 FPS on every device.
- Multi-touch pointer ownership, pointer capture/cancel, keyboard/controller switching, dead zones and optional auto-run must feed the same input contract. Explain touch controls without relying solely on hover. Pause on loss of visibility, clear stuck inputs and avoid hidden-tab catch-up.
- Pixel ratio cap 2; lightweight shadows, sensible geometry budgets, dynamic resolution if needed. Handle resize, context loss/recovery, disposal of unused geometry/materials/textures/listeners and no duplicate scenes. Measure on actual devices.
- Audio must respect autoplay/gesture restrictions, mute and volume settings, visibility and resource lifecycles; original music and effects only. Service worker must version caches and avoid mixing incompatible code/levels; do not interrupt active runs with updates. Test offline startup after install and save failure.

## 8. Five-phase plan and gates

| Phase | Deliverable and scope | Exit gate |
|---|---|---|
| 1 — Engine foundation | Vite/strict TS/Three.js, fixed tick, FSM, movement, collisions, camera, keyboard, small data-driven test level | Walk/sprint, variable jump, spin jump, butt-stomp, death, pause, restart and goal work; tests/typecheck/build pass |
| 2 — Morning Rush vertical slice | Complete 1-1 three acts, 36 beans, 3 cups, enemies, awnings, power-ups, checkpoint, secret exit, score, touch/controller | Full replayable 90–120s stage; rules and branching validated |
| 3 — Campaign and overworld | Data-driven tools, hub, all districts, four bosses, secrets, seals, NPCs, save progression and Keystones | All 20 stages playable; all boss orders, gate and save/reload tested. Work district-by-district in small reviewable tasks |
| 4 — Competitive systems | PB, visual ghost, deterministic input replay and verification, backend, Top 5 and Speedrun Vault | Replay and ranking integrity, rejected bad runs, concurrency, offline and version compatibility tested |
| 5 — Polish and release | Original assets, lighting, animation, music/SFX, accessibility, mobile, PWA, deployment | Production build tested on desktop/mobile, offline works, release pipeline repeatable |

Testing is continuous, not deferred to Phase 5. At each gate run installation, typecheck, unit/integration tests, production build and available browser/manual checks. Report unverified behaviour instead of claiming success. No phase should introduce unfinished implementations of later systems. Phase 3 is a sizeable content milestone; subdivide it per district. Keep decisions/proposed tuning documented and preserve the creative GDD unchanged.
