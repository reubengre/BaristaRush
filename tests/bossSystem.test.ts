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
        jump =
          (att && (b.ticks === 67 || (b.attack === "jets" && b.ticks === 7))) ||
          (open && p.grounded);
        if (b.attack === "valves" && att && b.ticks < 65) target = 9;
        spin =
          open &&
          !p.grounded &&
          !p.dashed &&
          y > 1.8 &&
          Math.abs(target - x) < 3.25;
        stomp = open && p.dashed && Math.abs(target - x) < 0.65;
      } else if (id === "crate") {
        target = open && p.spring && (y > 4.8 || p.dashed) ? 7 : 0.7;
        jump = p.grounded && x < 3.3;
        spin = open && p.spring && !p.dashed && x > 3.8 && y > 4.8;
      } else {
        target = open
          ? 7
          : b.attack === "mirror" && b.fromLeft
            ? b.target < 3.8
              ? 4.85
              : 2.35
            : 4;
        jump = p.grounded && (y < 1 || open);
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
it("needs the correct move on an open hatch, never on a guarded one", () => {
  for (const [id, hp] of [
    ["siren", 3],
    ["express", 4],
    ["crate", 5],
    ["joel", 6],
  ] as const) {
    const b = new Boss(arenas[id].boss!);
    expect(b.hp).toBe(hp);
    if (id === "crate") b.phase = 2;
    const land = (correct: boolean) => {
      const p = new Player({ x: b.body.x + 1, y: b.body.h + 0.1 });
      p.position.y -= 0.2;
      p.velocity.y = -12;
      p.movement = id === "siren" && correct ? "SpinJump" : "ButtStomp";
      p.spring = p.dashed = correct;
      stepBoss(b, p);
      return p;
    };
    expect(land(true).movement).toBe("Dead");
    expect(b.hp).toBe(hp);
    b.mode = "open";
    if (id === "siren") b.body.h = 1.56;
    if (id !== "joel" && id !== "siren") {
      land(false);
      expect(b.hp).toBe(hp);
    }
    expect(land(true).velocity.y).toBeGreaterThan(0);
    expect(b.hp).toBe(hp - 1);
  }
});
it("supplies three temporary stairs and removes them at the crane shift", () => {
  const b = new Boss(arenas.crate.boss!),
    p = new Player({ x: 7, y: 9 });
  while (b.mode !== "open") stepBoss(b, p);
  expect(b.crates.map((c) => c.x)).toEqual([1.7, 3.3, 4.9]);
  b.hp = 3;
  p.previous.y = 4;
  p.position.y = 3.6;
  p.velocity.y = -8;
  stepBoss(b, p);
  expect(b.phase).toBe(2);
  expect(b.crates).toEqual([]);
});
it("has a complete cathedral deck and a four-beat crash sequence", () => {
  const w = new World(arenas.joel),
    l = w.level;
  expect(
    [l.vents, l.seals, l.awnings, l.brass, l.roofs, l.pads].map(
      (xs) => xs?.length,
    ),
  ).toEqual([3, 2, 2, 2, 3, 4]);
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
