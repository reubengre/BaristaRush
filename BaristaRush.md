# Game Design Document: *Barista Rush: The Great Decaf Lockout*

*(Working Title)*

---

## 1. High Concept & Vision
* **Genre:** 2.5D side-scrolling 3D platformer (tight 2D movement plane with chunky, stylized low-poly 3D models, dynamic lighting, and shadows).
* **Inspirations:**
  * *Super Mario World* — tight platforming feel, secret exits, 3-act pacing, branching overworld map.
  * *Mega Man* / *Breath of the Wild* — open-order boss progression.
  * *Path of Exile* — node-based overworld progression and toggleable Keystone modifiers.
* **Target Level Length:** **1.5 to 2 minutes** (90–120 seconds) per standard stage — snappy enough to encourage constant replays for higher scores and Ghost Run chasing.
* **Tone:** Warm, tactile, playful arcade energy with minimal dialogue and strong visual storytelling.
* **Platform Focus:** Desktop browsers (Keyboard & Controller) and Mobile full-screen landscape (PWA with touch controls).

---

## 2. Story & Cast

### The Premise: *The Great Decaf Lockout*
Every morning in the bustling **Coffee District**, **The Grand Roastery** at the northern edge of town fires up its brass pipes, pumping rich espresso aroma down three main lines to the **Central Kiosk**, **The Cafe Strip**, **The Warehouse**, and **The Night Drive-Thru**.

One morning, the Roastery's towering, overworked steampunk machine—**The Boiler King**—snaps. Exhausted from running 24/7 with no breaks, it cranks its furnace into **Overdrive**, locks down the city's three main supply lines behind **3 Brass Seals**, and plunges the district into sluggish chaos—turning friendly cafe equipment into runaway hazards.

You play as **The Kiosk Barista**, sprinting out from the central hub to restore all three districts, break the **Triple-Sealed Brass Gate**, and confront the unknown operator inside the North Tower.

### Supporting Cast & Subtle Foreshadowing
Each character naturally anchors a district and drops light, non-obvious hints pointing toward the secret final boss:

* **Shon — The Central Kiosk Keeper (Central Hub):**
  * *Location:* Beside the Espresso Machine at **The Kiosk** on the 3D Overworld Map.
  * *Role:* Friendly anchor of the district. Explains the Triple-Sealed Gate, tracks **Local PB & GitHub Top 5** records, and manages **Keystone** toggles.
  * *Lore Clue:* *"Ever since the head roaster pulled that triple-shift and locked himself in the North Tower, the steam's been bitter."*
* **Kieran — Mechanic (District 1: The Cafe Strip):**
  * *Location:* Leaning against the storefront awning at the start of *1-1: Morning Rush* and cheering beside the *Espresso Express* plaza.
  * *Role:* Maintains the street's bouncy awnings and carts.
  * *Lore Clue:* *"Wait—that pressure lever on the Espresso Express? Nobody bends brass like that except Joel's custom wrench. Haven't seen him since Tuesday."*
* **Damien — Foreman (District 2: The Warehouse & Roastery):**
  * *Location:* Perched on a stack of burlap sacks outside *2-1: Loading Dock* and after defeating *Crate-Bot 9000*.
  * *Role:* Oversees the bean silos and conveyor belts; hints at *Forklift Dash*.
  * *Lore Clue:* *"The shipping manifests are all stamped with a giant 'J.' Whoever rerouted the whole district's prime roast up north knows every blind spot in this warehouse."*
* **Gwen — Courier (District 3: The Night Drive-Thru):**
  * *Location:* Under a glowing neon sign beside a parked delivery van at *3-1: Neon Strip*.
  * *Role:* Midnight rooftop speedster and playful rival who introduces the **Steam-Wisp Ghost Runs**.
  * *Lore Clue:* *"Funny thing—the drive-thru speakers stopped playing music and started broadcasting the same lo-fi track on loop. Classic J. Always did work best in the dark."*
* **Duy — Secret Branch Keeper (Cloud Bar / Speedrun Vault):**
  * *Location:* Hidden inside **B-1: Cloud Bar** (via the secret Butt-Stomp grate in *1-1*) and later outside the **Speedrun Vault**.
  * *Role:* Tracks **Golden Cups**, secret exits, and awards the **Golden Apron** Keystone.
  * *Lore Clue:* *"You ever notice how the #1 Roast recipe is missing from the archive? Someone didn't just shut the Boiler King down—they hopped inside the controls and cranked it past redline."*

### The Secret Mega Boss Twist: **Joel**
Every map card, gate, and NPC strictly avoids naming the final operator. Throughout *4-1* to *4-3*, players pass subtle environmental clues: a discarded custom wrench, a thermos labeled *"Property of J."*, and a chalkboard with scratched-out time-trial notes.

1. **Arena Entry:** The massive roaster drops down with the nameplate: **`THE BOILER KING — ???`**.
2. **The Reveal:** After the opening rumble, the furnace hatch on the crown swings open with a hiss of steam. A grinning figure adjusts brass goggles behind dual control levers. The nameplate cracks and slams into:
   > **`JOEL — MASTER OF THE OVERDRIVE`**
3. **In-Fight Personality:** Treats the showdown like a pride-fueled coffee battle—calling out *"Too slow!"* on late dodges, laughing as ember beans scatter, and tossing his wrench up when his **crown siren bell** cracks on Hit #5.
4. **Resolution:** The Boiler King cools into a humming monument. Joel slides down the steam pipe dusting soot off his apron, hands back the district's main roast key, joins Shon, Kieran, Damien, Gwen, and Duy at The Kiosk, and unlocks the **Speedrun Vault** (featuring his personal Author Ghost).

### Storytelling Rules
* **Opening (5s):** One smooth camera pan over the 3D diorama from the glowing North Tower shutting the **Triple-Sealed Gate**, down the three darkened pipes to **The Kiosk**.
* **Boss Intros (2s):** Nameplate card + boss rev-up animation.
* **No Long Text Boxes:** Visual storytelling on the overworld map does the heavy lifting as each district brightens and hums back to life after clearing its boss.

---

## 3. 3D Overworld Map & Progression
An interactive, tilt-shift **3D tabletop diorama** of the Coffee District using an **open hub-and-spoke layout**. Players can tackle all three major bosses in **any order**, but must defeat all three to break the **Triple-Sealed Brass Gate** leading to **District 4** and the final boss.

```text
                 [MEGA BOSS: ??? / Joel]
                              ▲
                     [4-1 → 4-2 → 4-3]
                              ▲
                 [TRIPLE-SEALED BRASS GATE]
                /             │             \
       (Seal 1)           (Seal 2)           (Seal 3)
          /                   │                   \
[BOSS 1: Espresso]    [BOSS 2: Crate-Bot]    [BOSS 3: Siren]
        ▲                     ▲                     ▲
[1-1 → 1-2 → 1-3]     [2-1 → 2-2 → 2-3]     [3-1 → 3-2 → 3-3]
          \                   │                   /
           └─────── [Start: The Kiosk] ──────────┘
```

### Node Types & *PoE*-Style Keystones
* **Standard Level Nodes:**
  * **Green** = Cleared normally.
  * **Red / Gold** = Contains an undiscovered **Secret Exit** or missing Golden Cups.
  * Stepping onto or hovering a node shows a minimal **Level Card**: Level Name, Best Score, Best Time, Golden Cups (`2/3`), Top 5 Preview, and Ghost Toggle (`Record` / `PB` / `Off`).
* **Boss Landmark Nodes:** Defeating each district boss fires a visible **steam/energy surge** down that district's brass pipe to light **1 of the 3 locks** on the North Gate.
* **Gateway / Bridge Nodes:** Lowered by reaching Golden Cup milestones or finding Secret Exits, connecting outer districts directly without walking back to The Kiosk.
* **Keystone Nodes (Pure Score Rule):**
  * **Ranked Runs (Default):** Every player uses the exact same base moveset so the GitHub Top 5 stays 100% fair forever.
  * **Cosmetic Keystones:** *Golden Apron* skin, *Neon Latte Ghost Trail*, *Midnight Cafe Palette*, *Retro CRT Filter*.
  * **Challenge / Fun Keystones:** *Overcaffeinated* (`+20%` sprint, slick turns), *One-Sip Mode* (1-hit only, no power-ups), *Bean Magnet* (pulls nearby beans; automatically disables Ranked GitHub submission while active).

---

## 4. Full 20-Stage Campaign Lineup

### District 1: The Cafe Strip (Morning)
*Warm brick storefronts, sunny lighting, striped awnings, low-risk platforming.*
* **1-1: Morning Rush** — Intro awnings, sidewalk vs. rooftop split path, 3 Golden Cups, secret Butt-Stomp grate.
* **1-2: Pastry Alley** — Cracked pastry crates (Spin Jump/Double Espresso), bouncing bakery trays, Rolling Mugs.
* **1-3: The Patio Promenade** — Vertical balcony hopping over dining umbrellas, airborne stomp chains across Walking Spills.
* **B-1: Cloud Bar (Secret via 1-1)** — Floating sky-cafe bean vault + **Golden Apron** Keystone & Duy.
* **BOSS 1: Espresso Express** — Runaway brass-and-wood barista cart.

### District 2: The Warehouse & Roastery (Midday)
*Industrial brick, steel rafters, conveyor belts, falling burlap sacks, vertical climbs.*
* **2-1: Loading Dock** — Introduces conveyor belts, stacked pallets, Mini Forklifts.
* **2-2: The Bean Silos** — Vertical climb up brass platforms, dropping burlap sacks, timed white/orange steam vents.
* **2-3: Convey-O-Mania** — Fast momentum chaining across opposing belts, moving overhead hooks, Wet-Floor Signs.
* **S-1: Forklift Dash (Secret via 2-1 / 2-3)** — High-speed ghost-run gauntlet with zero dead air.
* **BOSS 2: Crate-Bot 9000** — Towering forklift mech on a reversing conveyor floor.

### District 3: The Night Drive-Thru (Midnight Rain)
*Wet asphalt, glowing neon signage, bouncing delivery vans, puddles, slick momentum.*
* **3-1: Neon Strip** — Slippery wet-asphalt momentum, bouncing across parked delivery van roofs.
* **3-2: Order Up!** — Rhythmic bouncing traffic cones, flickering neon menu drops.
* **3-3: Midnight Freeway** — Horizontal sprint over moving delivery trucks, suspended billboards, overpass rails.
* **B-2: After-Hours Rooftop (Secret via 3-2)** — Moody lo-fi rain stage + **Neon Latte Ghost Trail** Keystone.
* **BOSS 3: Siren of the Strip** — Giant flickering neon menu board on a hydraulic rail over rainy puddles.

### District 4: The Grand Roastery (Industrial Finale)
*Steampunk brass pipes, glowing furnace grates, spinning clockwork gears, rising pistons.*
* **4-1: The Steam Tunnels** — Tight pipe-running, rhythmic orange steam vents, hidden Butt-Stomp grates.
* **4-2: Clockwork Grind** — Rotating brass gears, swinging espresso-press hammers, Ember Beans.
* **4-3: The Final Ascent** — High-skill climb combining mechanics from all three districts.
* **S-2: Overdrive Vault (Secret via 4-2 / 30+ Golden Cups)** — Pure bragging-rights challenge sandbox.
* **MEGA BOSS: The Boiler King (Joel)** — 3-phase, 5-hit steampunk roaster showdown.

---

## 5. Level 1-1 Beat-by-Beat Blueprint (*Morning Rush*)
* **Target Clear Time:** `1:35–1:55` first clear (`1:20–1:30` Record Ghost).
* **Par Time:** `2:30` (150s) — every 2 seconds saved = `+1 pt`.
* **Collectibles:** **36 Coffee Beans** + **3 Golden Cups** (`+10 pts` each).
* **Power-Ups:** 1× **Double Espresso** (Act 1) + 1× **Whipped Cream Shield** (Act 2 upper route).
* **Checkpoint:** 1 midway **Cafe Tape Gate** at ~`0:50`.

1. **Act 1 (`0:00–0:25`) — Hook & First Decision:**
   * Start outside *The Kiosk* with a 4-bean jump arc leading to the **Double Espresso** block.
   * Two bouncy striped **Café Awnings** + 2 patrolling **Walking Spills** (practice airborne 2x stomp chain).
   * **Golden Cup #1** floats high above a brick-and-glass overhang (+3 bonus beans) vs. sprinting underneath to save ~3s.
2. **Act 2 (`0:25–0:55`) — Split Path & Checkpoint:**
   * *Lower Route (Sidewalk Sprint — Faster):* 2 Wet-Floor Signs, 1 Rolling Mug, 5 Coffee Beans. Merges into checkpoint in ~18s.
   * *Upper Route (Rooftop Awning Run — High Score):* 10 Coffee Beans, hidden **Whipped Cream Shield**, **Golden Cup #2** inside a cracked wooden crate (Spin Jump or Butt-Stomp to smash).
   * Both paths merge at the **Cafe Tape Gate** checkpoint.
3. **Act 3 (`0:55–1:45`) — Escalation, Secret Exit & Sprint:**
   * Moving Rolling Mugs, Angry Bean duo, and 3 alternating white/orange **Steam Vents**.
   * **Secret Exit:** Recessed metal floor grate between vents #2 and #3 under 3 decoy beans. A **Butt-Stomp** cracks it open into a glowing green **Espresso-Tube** leading to **B-1: Cloud Bar**. *(Ends the level immediately.)*
   * **Golden Cup #3:** Hangs beneath a hovering awning directly over a Wet-Floor Sign (requires a **Spin Jump** bounce).
   * **Finale:** Downhill staircase of awnings packed with 6 trailing beans launching into the giant spinning **Cafe Open Sign**.

---

## 6. Controls, Moveset & Power-Ups

### Keyboard & Controller Mapping
| Action | Keyboard | Controller | Details |
| :--- | :--- | :--- | :--- |
| **Move** | `A`/`D` or `←`/`→` | D-Pad / Left Stick | Crisp acceleration + steam-puff turn-around skid. |
| **Standard Jump** | `Space` / `Z` / `W` | `A` / Cross | Variable height (lighter gravity up, heavier down). |
| **Spin Jump** | `X` / `C` | `B` / Circle | 360° spin; safe feet on sharp/yellow hazards; faster drop. |
| **Run / Dash** | Hold `Shift` | `X` / Square | Raises top speed and horizontal jump reach. |
| **Butt-Stomp** | `S` / `↓` (mid-air) | `Down` (mid-air) | Brief `0.12s` mid-air pause → slams straight down; cracks grates. |
| **Espresso Shot** | `E` / tap `Shift` | `Y` / Triangle | Fires parabolic shot when holding Whipped Cream Shield. |
| **Quick Restart** | `R` | `Select` / View | Instant zero-load reset to start line. |
| **Toggle Ghost** | `G` | `R3` / Right Stick | Cycles `Record` / `PB` / `Off`. |

### Platforming "Juice"
* **Coyote Time:** `~0.10s` grace window to jump after walking off a ledge.
* **Jump Buffering:** `~0.12s` input buffer before touching ground for frame-1 jumps.
* **Corner Correction:** Nudges player past slight overhead block clips during jumps.
* **Hitstop:** `0.04s` freeze-frame on heavy boss weak-point hits and crate smashes.

### 3-State Power-Up System
1. **Regular Barista (1 Hit):** Base speed and jump height.
2. **Double Espresso (2 Hits):** `+12%` sprint speed, slightly taller, breaks overhead pastry blocks, unlocks **`+5 pt` Clean Finish** if held at the goal.
3. **Whipped Cream / Siren Shield (3 Hits):** Absorbs an extra hit as a foam puff; unlocks ranged **Hot Espresso Shot** (clears ground enemies, mugs, cones, and *Ember Beans*; bounces harmlessly off metal boss armor).

---

## 7. Enemy & Hazard Roster

### Readability Rules
* **Round / Flat / Soft top** → Safe to **Stomp** or **Spin Jump**.
* **Pointy / Yellow / Glowing edge** → **Spin Jump** only (or jump clean over).
* **Orange Steam / Blue Sparks / Red-Hot Glow** → **Hazard** (avoid, or extinguish *Ember Beans* with an Espresso Shot).

### Core Enemies (Multi-District)
| Enemy | Behavior | Stomp | Spin Jump | Espresso Shot |
| :--- | :--- | :--- | :--- | :--- |
| **Walking Spill** | Patrols flat platforms, turns at edges. | Defeats (`+1 pt`), high bounce if held. | Defeats cleanly. | Knocks out (`+1 pt`). |
| **Angry Bean** | Chases faster on line of sight. | Defeats (`+1 pt`), great for chains. | Defeats cleanly. | Knocks out (`+1 pt`). |
| **Rolling Mug** | Rolls and bounces off walls/crates. | Stops & flattens (`+1 pt`). | Shatters immediately. | Shatters from range. |
| **Steam Imp** | Bobs vertically in a sine wave. | High bounce to reach upper beans. | Defeats & bounces. | Pops in mid-air (`+1 pt`). |
| **Flying Croissant** | Glides horizontally across gaps. | Mid-air stepping stone. | Defeats cleanly. | Knocks out (`+1 pt`). |

### District-Specific Hazards & Enemies
* **District 1 (Cafe Strip):** *Wet-Floor Sign* (Spin Jump safe bounce), *Rolling Cart* (moving top platform), *White Steam Vent* (helpful upward lift).
* **District 2 (Warehouse):** *Mini Forklift* (stomp rear cab roof `+2 pts`; Espresso Shot stuns `1.5s`), *Falling Burlap Sack* (crushes on drop, becomes 2s spring cushion), *Orange Steam Vent* (timed 2s on / 2s off hazard).
* **District 3 (Night Drive-Thru):** *Bouncing Traffic Cone* (Spin Jump or shoot back), *Sparking Puddle* (intermittent blue electricity; no Spin Jump safety), *Dropping Menu Sign* (amber flicker → slam down).
* **District 4 (Grand Roastery):** *Ember Bean* (hurts on stomp; Spin Jump knocks back; Espresso Shot extinguishes `+1 pt`), *Swinging Espresso Press* (pendulum hazard), *Rotating Brass Gear* (momentum platform).

---

## 8. Boss Lineup (3 Major + 1 Mega Boss)

* **Boss 1 — Espresso Express (3 Hits):** Long cobblestone plaza with 2 raised awnings. Charges across the floor, tosses ceramic mugs in arcs, then overheats and exposes its **red pressure lever** on top.
* **Boss 2 — Crate-Bot 9000 (3 Hits):** Reversing conveyor belt arena with 3 suspended pallets. Ground-pounds shockwaves and shakes loose burlap sacks; gets its forks stuck in a crate to expose its flashing **top hatch**.
* **Boss 3 — Siren of the Strip (3 Hits):** Rainy rooftop with 3 bouncy delivery van roofs. Scans with an amber spotlight, drops a heavy menu board slam, launches bouncing cones, and short-circuits near puddles to expose its **power switch**.
* **Mega Boss — The Boiler King / Joel (5 Hits, 3 Phases):**
  * *Phase 1 (Hits 1–2):* Single pipe-arm sweep + ember beans → furnace opens launching a glowing **pressure valve** to stomp.
  * *Phase 2 (Hits 3–4):* Dual alternating high/low sweeps + telegraphed orange steam floor rings + faster rotating piston platforms.
  * *Phase 3 (Hit 5):* Tilting grates + floating bonus bean ring + rising piston jump chain to crack the **crown siren bell**.

---

## 9. HUD, Scoring & Shared GitHub Ghost Architecture

### Minimal In-Run HUD
* **Top-Left:** Coffee Bean icon + count (`24`) and 3 Golden Cup silhouettes (fill gold on pickup).
* **Top-Right:** Clean Stopwatch (`0:00.0`).
* **Bottom-Left:** Small active Power-Up badge.
* **Zero clutter:** No live score ticker or floating "+100" popups during gameplay.

### Additive Scoring (Counts *Up* from `0` at Level End)
* **Par Time Bonus (Largest Factor):** Standard par `2:30` (150s) — **`+1 pt` per 2 seconds saved**.
* **Coffee Beans:** **`+1 pt` each** (30–40 per level).
* **Golden Cups (3 per level):** **`+10 pts` each** (worth a ~20s detour).
* **Enemy Stomps / Kills:** **`+1 pt` each** (`+1 pt` extra per consecutive airborne chain hit).
* **Goal Sign Height:** **`+1` to `+5 pts`**.
* **Clean / No-Hit Finish:** **`+5 pts`** (finish with Double Espresso or Whipped Cream active).

*Example Record Run (`1:26` finish):* Time (`+32`) + Beans (`+30`) + 3 Golden Cups (`+30`) + Stomps (`+9`) + Goal (`+5`) + Clean Finish (`+5`) = **`111 PTS`**.

### Local PB + Shared GitHub Top 5 & Ghost
* **On Device (`localStorage`):** Saves your **Personal Best (PB)** score, time, breakdown, and full **PB Ghost** keyframes (works offline).
* **Shared GitHub Folder (`/leaderboard/<levelId>.json`):**
  * Stores **only the Top 5** entries per level (sorted by highest score; fastest time breaks ties).
  * Stores full keyframe ghost data **only for Rank #1 (Level Record)** to keep files tiny and fast.
  * Ranks outside the Top 5 display their **Local PB** pinned at the bottom row.
* **Ghost Format:** Recorded at **10 snapshots/sec** (`~10 KB` per 1.5–2 min run), interpolated smoothly at 60 FPS as a translucent **steam-wisp silhouette** (35–45% opacity, fading to 15% when overlapping you). Captures `[time, x, y, facing, animState, powerUpTier]`.
* **Security & Auto-Save:** A lightweight server-side relay (e.g., **Google Apps Script webhook** or **Cloudflare Worker**) holds the GitHub token securely—never exposed in client HTML/JS—validates incoming Top 5 / #1 submissions, drops Rank #6, and commits the updated JSON automatically.

---

## 10. Visual Polish & Audio Direction

### District Color Palettes
* **District 1 (Morning Strip):** Cream brick, espresso brown, forest green awnings, warm golden haze (`#FFF4DC`).
* **District 2 (Warehouse):** Cool slate steel, warm burlap tan, safety-yellow forklifts/conveyors, skylight shafts.
* **District 3 (Night Drive-Thru):** Deep wet-asphalt navy (`#141A2E`), glowing cyan/magenta/amber neon tubes, diagonal rain streaks.
* **District 4 (Grand Roastery):** Burnished brass, dark cast iron, fiery furnace amber/orange (`#FF6B1A`), swirling background embers.

### Music Vibe & Dynamic Audio
* **Overworld (*The Kiosk*):** Warm acoustic lo-fi jazz / café bossa nova with subtle proximity layering near each district.
* **District 1:** Sunny indie-pop / funk groove (`~118 BPM`).
* **District 2:** Driving industrial funk / synth-percussion (`~124 BPM`).
* **District 3:** Slick neon synthwave / city-pop (`~128 BPM`).
* **District 4:** High-stakes steampunk brass & breakbeat (`~136 BPM`).
* **Bosses:** Same district melody bumped `+12 BPM` with heavier percussion.
* **Key SFX:** Rising pentatonic ceramic *plinks* for Coffee Beans, shimmering brass bell for Golden Cups, fluttering *whir-tick* for Spin Jump, heavy wooden/brass *thud* for Butt-Stomp, cash-register *tick-tick-tick* on the scoreboard tally ending in a crisp café bell *ding!*.

---

## 11. Mobile Full-Screen & Technical Stack

### Recommended Tech Stack
* **3D Engine:** **Three.js** (Vanilla JS or Vite + Three.js) — lightweight WebGL, fast mobile GPU performance, procedural stylized 3D geometry (beveled blocks, capsules, rounded awnings).
* **Audio:** **Web Audio API** (procedural zero-download SFX) + optional **Howler.js** for seamless music loops.
* **Full-Screen & Offline:** **PWA** (`manifest.json` + service worker) so Android/iOS players can install to home screen in **true full-screen landscape** with no URL bar and offline Local PB storage.
* **Hosting & Sync:** **GitHub Pages** + **Google Apps Script Webhook** (or Cloudflare Worker) for secure Top 5 & #1 Ghost commits.

### Mobile Full-Screen & Touch Controls
* **Orientation & Safe Areas:** Landscape lock with a clean rotate prompt if opened in portrait; `viewport-fit=cover` + CSS safe-area insets for notches/camera cutouts.
* **Performance:** Pixel ratio capped at `Math.min(window.devicePixelRatio, 2)` and simple blob/baked shadows to lock 60 FPS on mobile.
* **Touch Layout (Auto-hides on Keyboard/Controller input):**
  * *Left Thumb:* Wide floating slide zone for instant left/right movement, slide down in air for **Butt-Stomp**, optional **Auto-Run** toggle enabled by default on touch.
  * *Right Thumb:* Large translucent **Jump** button, secondary **Spin Jump** button tucked up-left, contextual **Espresso Shot** button visible only with Whipped Cream Shield.
  * *Top Edge:* Compact Quick Restart (`↻`), Ghost Toggle (`👻`), and Pause icons.
  * *Haptics (Android):* Subtle vibration cues on Golden Cups, Butt-Stomps, and damage.
