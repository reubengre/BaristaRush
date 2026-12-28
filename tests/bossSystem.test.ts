import { it, expect } from "vitest";
import { SaveManager } from "../src/storage/SaveManager";
import { CampaignGraph, stateOf, arenas } from "../src/campaign/CampaignGraph";
import { World, Player } from "../src/simulation/World";
import { Boss } from "../src/entities/Boss";
import { stepBoss } from "../src/systems/BossSystem";

for (const level of Object.values(arenas)) {
  const spec = level.boss!;
  it(spec.id + " can be defeated with inputs alone", () => {
    const w = new World(level),
      b = w.boss!,
      p = w.player;
    const health = [b.hp];
    const phases = new Set<number>();
    const id = spec.id;
    for (let tick = 0; tick < 5000; tick++) {
      phases.add(b.phase);
      const x = p.position.x,
        y = p.position.y,
        open = b.mode === "open",
        att = b.mode === "attack";
      let target = open ? b.body.x + 1 : 7,
        jump = false,
        spin = false,
        stomp = false;
      if (id === "siren") {
        const leap = open && p.grounded && x > 7.35;
        spin = leap && b.hp === 2;
        stomp =
          open &&
          b.hp === 1 &&
          y > 1.65 &&
          Math.abs(x - target) < 0.7 &&
          p.movement !== "ButtStomp";
        jump =
          (leap && b.hp !== 2) ||
          (att && b.attack === "sweep" && b.ticks === 9);
      } else if (id === "express") {
        target = att && b.attack === "valves" && b.ticks < 66 ? 9 : 7;
        jump =
          att && (b.ticks === 67 || (b.attack === "jets" && b.ticks === 7));
        if (open) {
          target = b.valveX;
          jump = p.grounded && Math.abs(x - target) < 4;
          spin = !p.grounded && y > 0.35 && y < 1 && !p.dashed;
        }
      } else if (id === "crate") {
        spin = open && !b.missile;
        target = b.attack === "claw" ? 1 : 4;
        jump = false;
      } else if (b.phase === 1) {
        target = open && b.attack === "clap" ? 7 : 4;
        spin = open && b.attack === "clap" && p.grounded;
        jump = att && b.attack === "clap" && b.ticks === 11;
      } else if (b.phase === 2) {
        target = 4;
        jump =
          p.grounded &&
          (y < 1 || (att && b.attack === "siren sweep" && b.ticks === 6));
        if (open && !b.missile) {
          jump = p.grounded;
          stomp = y > 3.5 && p.movement !== "ButtStomp";
        }
      } else {
        target = 4;
        spin = att && b.attack === "mirror" && b.ticks === 9;
      }
      const dx = target - x - p.velocity.x * 0.06;
      const result = w.step({
        move: Math.abs(dx) < 0.1 ? 0 : Math.sign(dx),
        jump,
        held: true,
        spin,
        stomp,
        sprint: true,
      });
      if (health.at(-1) !== b.hp) health.push(b.hp);
      if (result) {
        expect(result).toBe("LEVEL_COMPLETE");
        break;
      }
    }
    expect(b.hp, JSON.stringify({ tick: w.tick, b, p })).toBe(0);
    expect(b.defeated).toBe(true);
    expect(health).toEqual(
      Array.from({ length: spec.hp + 1 }, (_, i) => spec.hp - i),
    );
    if (id === "siren") {
      expect(health).toEqual([3, 2, 1, 0]);
      let raw = "";
      const store = () => ({
        getItem: () => raw,
        setItem: (_: string, value: string) => {
          raw = value;
        },
      });
      const save = new SaveManager(store);
      save.data.records["espresso-square"].standardCleared = true;
      const d2 = CampaignGraph[5];
      expect(stateOf(d2, save.data.records, [])).toBe("locked");
      save.defeat(id);
      const { records, defeatedBosses } = new SaveManager(store).data;
      expect(defeatedBosses).toEqual(["siren"]);
      expect(stateOf(d2, records, defeatedBosses)).toBe("available");
    }
    expect(phases.size).toBe(id === "joel" ? 3 : 2);
  });
}
it.each(Object.values(arenas))(
  "repeats $id with complete warning windows",
  (l) => {
    function run() {
      const b = new Boss(l.boss!),
        p = new Player({ x: 4, y: 12 });
      const trace = [];
      for (const phase of b.spec.id === "joel" ? [1, 2, 3] : [1, 2]) {
        b.phase = phase;
        b.index = 0;
        for (const attack of b.pattern) {
          expect(b.attack).toBe(attack);
          expect(b.warning).toBeGreaterThanOrEqual(36);
          expect(b.warning).toBeLessThanOrEqual(48);
          if (attack === "crash") expect(b.warning).toBe(36);
          for (let n = 0; n < b.warning; n++) {
            expect(b.mode).toBe("warning");
            expect(b.hazards).toHaveLength(0);
            stepBoss(b, p);
          }
          expect(b.mode).toBe("attack");
          while (b.mode === "attack") {
            stepBoss(b, p);
            trace.push([b.attack, b.body.x, b.body.y, ...b.hazards]);
          }
          while (b.mode === "open") stepBoss(b, p);
        }
      }
      return trace;
    }
    expect(run()).toEqual(run());
  },
);
it.each(["express", "crate", "joel"] as const)(
  "rejects direct dives on %s armor with a clink",
  (id) => {
    const b = new Boss(arenas[id].boss!);
    b.mode = "open";
    const p = new Player({ x: b.body.x + 1, y: b.weakY + 0.1 });
    if (id !== "joel") p.position.y = p.previous.y = b.body.h + 0.1;
    p.position.y -= 0.2;
    p.velocity.y = -10;
    p.dashed = true;
    p.movement = "ButtStomp";
    stepBoss(b, p);
    expect(b.hp).toBe(b.spec.hp);
    expect(p.spark).toBe(10);
    expect(p.velocity.y).toBeGreaterThan(0);
  },
);
it("opens the side valve exactly 90 ticks after the slam", () => {
  const b = new Boss(arenas.express.boss!),
    p = new Player({ x: 7, y: 10 });
  while (!b.windup) stepBoss(b, p);
  expect(b.body.x).toBe(2);
  for (let i = 0; i < 89; i++) stepBoss(b, p);
  expect(b.mode).toBe("attack");
  stepBoss(b, p);
  expect(b.mode).toBe("open");
});
it("opens the cockpit only after dropping three crates", () => {
  const b = new Boss(arenas.crate.boss!),
    p = new Player({ x: 4, y: 10 });
  while (b.mode !== "open") stepBoss(b, p);
  expect(b.crates).toHaveLength(3);
  p.previous.y = 1;
  p.position.y = 0.8;
  p.velocity.y = -28;
  p.movement = "ButtStomp";
  stepBoss(b, p);
  expect(b.missile?.id).toBe("bean");
  for (let i = 0; i < 18; i++) stepBoss(b, p);
  expect(b.hp).toBe(4);
});
it("has a complete cathedral deck and a four-beat crash sequence", () => {
  const w = new World(arenas.joel),
    l = w.level;
  expect(
    [l.vents, l.seals, l.awnings, l.brass, l.roofs, l.hooks].map(
      (xs) => xs?.length,
    ),
  ).toEqual([3, 2, 2, 2, 5, 2]);
  const b = w.boss!;
  b.phase = 3;
  expect(b.pattern).toEqual(["mirror", "mirror", "mirror", "mirror", "crash"]);
});
it.each(Object.values(arenas))(
  "keeps $id inside solid walls with safe spawn and accessible springs",
  (l) => {
    const [floor, left, right] = l.platforms;
    expect(floor.y + floor.h).toBe(l.spawn.y);
    expect(left.x + left.w).toBe(0);
    expect(right.x).toBe(14);
    expect(Math.min(left.h, right.h)).toBeGreaterThan(9);
    const blocks = [
      ...l.platforms,
      ...l.awnings,
      ...l.roofs,
      ...l.powerUps,
      ...(l.pads ?? []),
      ...(l.seals ?? []),
      ...(l.vents ?? []),
      ...(l.brass ?? []),
      l.goal,
    ];
    expect(new Set(blocks.map((r) => r.id)).size).toBe(blocks.length);
    expect(
      l.awnings.every((a) => a.y + a.h < 2 && a.x >= 0 && a.x + a.w <= 14),
    ).toBe(true);
    const world = new World(l);
    world.step({
      move: 0,
      held: false,
      jump: false,
      spin: false,
      stomp: false,
      sprint: false,
    });
    expect(world.player.tier).toBe(3);
  },
);

it.each(["Falling", "SpinJump", "ButtStomp"] as const)(
  "Siren gives descending %s contact priority over her side",
  (movement) => {
    const b = new Boss(arenas.siren.boss!);
    const p = new Player({ x: 7, y: 10 });
    while (b.mode !== "open") stepBoss(b, p);
    const top = b.body.y + b.body.h;
    p.previous = { x: 9.74, y: top + 0.02 };
    p.position = { x: 9.6, y: top - 0.2 };
    p.movement = movement;
    p.velocity.y = -13;
    stepBoss(b, p);
    expect(b.hp).toBe(2);
    expect(p.velocity.y).toBeGreaterThan(0);
    expect(p.movement).not.toBe("Dead");
  },
);
it("keeps the open side dangerous and counts down all 52 stunned ticks", () => {
  const b = new Boss(arenas.siren.boss!),
    p = new Player({ x: 7, y: 9 });
  while (b.mode !== "open") stepBoss(b, p);
  expect(stepBoss(b, new Player({ x: 10, y: 0 }))).toBe("DEAD");
  p.previous = { x: 11, y: 1.6 };
  p.position = { x: 11, y: 1.5 };
  p.velocity.y = -6;
  stepBoss(b, p);
  for (let left = 52; left > 0; left--) {
    expect(b.invulnerableTicks).toBe(left);
    stepBoss(b, new Player({ x: 7, y: 0 }));
    expect(b.hp).toBe(2);
  }
  expect(b.mode).toBe("warning");
  expect(b.invulnerableTicks).toBe(0);
});
it("times the tail clasp from the clap and keeps the crown armored without a parry", () => {
  const b = new Boss(arenas.joel.boss!),
    p = new Player({ x: 1, y: 13 });
  while (b.mode !== "open") stepBoss(b, p);
  expect(b.attack).toBe("clap");
  for (let t = 0; t < 89; t++) stepBoss(b, p);
  expect(b.mode).toBe("open");
  stepBoss(b, p);
  expect(b.mode).toBe("warning");
  b.hp = 2;
  b.phase = 3;
  b.index = 0;
  p.position = { x: 7, y: 2.9 };
  p.previous = { x: 7, y: 3.1 };
  p.velocity.y = -10;
  p.movement = "SpinJump";
  stepBoss(b, p);
  expect(b.hp).toBe(2);
  expect(p.spark).toBe(10);
});

it("spawns pickupable shields in Joel's arena that are preserved until needed", () => {
  const w = new World(arenas.joel);
  const shields = w.level.powerUps.filter(
    (p) => p.kind === "whipped_cream_shield",
  );
  expect(shields.length).toBeGreaterThanOrEqual(4);
  const westShield = shields.find((p) => p.id.endsWith("cream-west"))!;
  expect(westShield).toBeDefined();

  // Spawn shield grants tier 3 on tick 1.
  w.step({
    move: 0,
    held: false,
    jump: false,
    spin: false,
    stomp: false,
    sprint: false,
  });
  expect(w.player.tier).toBe(3);

  // Touching another shield while already shielded does not consume it.
  w.player.position = { x: westShield.x + 0.4, y: 2.0 };
  w.player.previous = { x: westShield.x + 0.4, y: 2.0 };
  w.entities.contacts(w.player, w.tick);
  expect(w.entities.removed.has(westShield.id)).toBe(false);

  // After losing the shield (tier 1), picking up westShield restores tier 3.
  w.player.tier = 1;
  w.entities.contacts(w.player, w.tick);
  expect(w.entities.removed.has(westShield.id)).toBe(true);
  expect(w.player.tier).toBe(3);
});

it("makes Joel's top choir platform reachable via the intermediate loft platforms", () => {
  const l = arenas.joel;
  const roofs = l.roofs;
  const west = roofs.find((r) => r.id.endsWith("west-walk"))!;
  const westLoft = roofs.find((r) => r.id.endsWith("west-loft"))!;
  const eastLoft = roofs.find((r) => r.id.endsWith("east-loft"))!;
  const choir = roofs.find((r) => r.id.endsWith("choir"))!;
  const east = roofs.find((r) => r.id.endsWith("east-walk"))!;
  expect(west && westLoft && eastLoft && choir && east).toBeTruthy();

  // Discrete normal jump peak with jump=11, rise=24, dt=1/60 is 2.43 units.
  const maxJumpHeight = (() => {
    const dt = 1 / 60;
    let y = 0,
      v = 11;
    while (v > 0) {
      v -= 24 * dt;
      y += v * dt;
    }
    return y;
  })();

  const top = (r: { y: number; h: number }) => r.y + r.h;
  expect(top(west) - 0).toBeLessThan(maxJumpHeight);
  expect(top(east) - 0).toBeLessThan(maxJumpHeight);
  expect(top(westLoft) - top(west)).toBeLessThan(maxJumpHeight);
  expect(top(eastLoft) - top(east)).toBeLessThan(maxJumpHeight);
  expect(top(choir) - top(westLoft)).toBeLessThan(maxJumpHeight);
  expect(top(choir) - top(eastLoft)).toBeLessThan(maxJumpHeight);

  // Drive actual physics inputs from floor -> west-walk -> west-loft -> choir.
  const w = new World(l);
  const p = w.player;
  p.position = { x: 3.5, y: 0 };
  p.previous = { x: 3.5, y: 0 };
  p.grounded = true;
  const reached = new Set<string>();
  const jumpTo = (targetX: number, targetTop: number, id: string) => {
    let jumped = false;
    for (let i = 0; i < 120; i++) {
      const dx = targetX - p.position.x;
      const move = Math.abs(dx) < 0.08 ? 0 : Math.sign(dx);
      const jump = !jumped && p.grounded;
      if (jump) jumped = true;
      w.step({
        move,
        jump,
        held: true,
        spin: false,
        stomp: false,
        sprint: true,
      });
      if (p.grounded && Math.abs(p.position.y - targetTop) < 1e-4) {
        reached.add(id);
        return true;
      }
    }
    return false;
  };
  expect(jumpTo(3.5, top(west), "west-walk")).toBe(true);
  expect(jumpTo(5.1, top(westLoft), "west-loft")).toBe(true);
  expect(jumpTo(7.0, top(choir), "choir")).toBe(true);
  expect(reached).toEqual(new Set(["west-walk", "west-loft", "choir"]));
});

it.each(["SpinJump", "Falling"] as const)(
  "damages Joel reliably on %s landing during Phase 1 open window",
  (movement) => {
    const b = new Boss(arenas.joel.boss!);
    b.mode = "open";
    const p = new Player({ x: b.body.x + 1, y: b.weakY + 0.15 });
    p.previous = { x: b.body.x + 1, y: b.weakY + 0.15 };
    p.position = { x: b.body.x + 1, y: b.weakY - 0.15 };
    p.velocity.y = -10;
    p.movement = movement;
    stepBoss(b, p);
    expect(b.hp).toBe(5);
    expect(b.mode).toBe("stunned");
    expect(p.velocity.y).toBeGreaterThan(0);
  },
);

it("damages Joel on side SpinJump contact against his exposed Phase 1 clasp", () => {
  const b = new Boss(arenas.joel.boss!);
  b.mode = "open";
  const p = new Player({ x: b.body.x + 0.2, y: 0.9 });
  p.previous = { x: b.body.x - 0.3, y: 0.9 };
  p.velocity.x = 6;
  p.movement = "SpinJump";
  stepBoss(b, p);
  expect(b.hp).toBe(5);
  expect(b.mode).toBe("stunned");
  expect(p.velocity.y).toBeGreaterThan(0);
});
