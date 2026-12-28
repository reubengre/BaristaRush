import { expect, it } from "vitest";
import { level as alley } from "../src/levels/district1/pastry-alley";
import { morningRush as level } from "../src/levels/morningRush";
import { World } from "../src/simulation/World";
import { Game } from "../src/core/Game";
import { physics as c } from "../src/config/physics";
import { score } from "../src/systems/ScoringSystem";
import { InputManager } from "../src/input/InputManager";
import { crosses } from "../src/simulation/Collision";
const idle = new InputManager().sample();
function at(x: number, y = 0, stage = level) {
  const w = new World(stage);
  w.player.position = { x, y };
  w.player.grounded = y === 0;
  if (y > 0) w.player.movement = "Falling";
  return w;
}
it("pins quotas, distinct IDs and level boundaries", () => {
  const l = level;
  const ids = [
    ...l.platforms,
    ...l.roofs,
    ...l.collectibles,
    ...l.awnings,
    ...l.powerUps,
    ...l.enemies,
    ...l.hazards,
    l.grate!,
    l.checkpoint!,
    l.goal,
  ].map((b) => b.id);
  expect(ids.every(Boolean)).toBe(true);
  expect(new Set(ids).size).toBe(ids.length);
  expect(l.collectibles.filter((c) => c.kind === "bean")).toHaveLength(36);
  expect(
    l.collectibles.filter((c) => c.kind === "golden_cup").map((c) => c.act),
  ).toEqual([1, 2, 3]);
  for (const c of l.collectibles)
    expect(l.acts.filter((a) => c.x >= a.x).at(-1)?.act).toBe(c.act);
  expect(l.checkpoint!.spawn.x).toBeGreaterThanOrEqual(l.acts[1].x);
  expect(l.secretExit).toBeUndefined();
  expect(l.goal.x).toBeGreaterThan(l.acts[2].x);
});
it("consumes each pickup once, then clears the run on restart", () => {
  const g = new Game();
  g.restart(level);
  for (const b of level.collectibles) {
    for (let repeat = 0; repeat < 2; repeat++) {
      g.world.player.position = { x: b.x, y: b.y };
      g.world.entities.contacts(g.world.player, 0);
    }
  }
  expect(g.world.entities).toMatchObject({ beans: 36, cups: 3 });
  g.restart();
  expect(g.world.entities).toMatchObject({ beans: 0, cups: 0 });
  expect(g.world.entities.removed.size).toBe(0);
});
it.each([true, false])(
  "sweeps a fast stomp onto an awning with jump held = %s",
  (held) => {
    const w = at(8, 1.8);
    const p = w.player;
    p.movement = "ButtStomp";
    w.step({ ...idle, held });
    expect(p.velocity.y).toBe(held ? 17 : 14);
    expect(p.position.y).toBeCloseTo(1.5);
    expect(w.entities.compressed.size).toBe(1);
    w.step(idle);
    expect(p.velocity.y).toBeGreaterThan(13);
  },
);
it("detects thin trigger crossings even without end overlap", () => {
  expect(
    crosses(
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { id: "thin", x: 10, y: 0, w: 0.01, h: 0.01 },
    ),
  ).toBe(true);
});
it("preserves deterministic patrols at 30, 60 and 144 Hz", () => {
  function run(hz: number) {
    const g = new Game();
    g.restart(level);
    for (let i = 0; i < 7 * hz; i++) g.frame(1000 / hz);
    for (const e of g.world.entities.enemies) {
      expect(e.x).toBeGreaterThanOrEqual(e.patrolMinX);
      expect(e.x).toBeLessThanOrEqual(e.patrolMaxX);
    }
    return g.world.entities.enemies;
  }
  const normal = run(60);
  expect(normal[0].x).not.toBe(22);
  expect(run(30)).toEqual(normal);
  expect(run(144)).toEqual(normal);
});
it.each(["Falling", "SpinJump", "ButtStomp"] as const)(
  "defeats a mug with %s",
  (movement) => {
    const w = at(22.4, 1.02);
    w.player.movement = movement;
    w.player.velocity.y = -22;
    w.step(idle);
    expect(w.entities.stomps).toBe(1);
    expect(w.entities.removed.has("mug-22")).toBe(true);
    expect(w.player.velocity.y).toBe(movement === "SpinJump" ? 17 : 12);
  },
);
it("kills on side, underside and unprotected spill contact", () => {
  for (const [x, y] of [
    [21.9, 0],
    [176, 3],
    [34, 0],
  ]) {
    const w = at(x, y);
    expect(w.step(idle)).toBe("DEAD");
  }
});
it("consumes cream exactly once and expires protection in the spill", () => {
  const w = at(16);
  w.step(idle);
  expect(w.player.tier).toBe(3);
  w.player.position.x = 34;
  w.step(idle);
  expect(w.player.tier).toBe(1);
  expect(w.player.immunity).toBe(c.protection);
  for (let n = 1; n < c.protection; n++) expect(w.step(idle)).toBeUndefined();
  expect(w.step(idle)).toBe("DEAD");
});
it("boosts automatic running, protects from mug and hazard, then expires", () => {
  const w = at(272);
  w.step(idle);
  expect(w.player.espresso).toBe(480);
  for (let i = 0; i < 12; i++) w.step({ ...idle, move: 1 });
  expect(w.player.velocity.x).toBe(9);
  for (let i = 0; i < 18; i++) w.step({ ...idle, move: 1 });
  expect(w.player.velocity.x).toBe(10);
  w.player.position.x = 287;
  w.player.velocity.x = 0;
  while (w.player.espresso > 1) expect(w.step(idle)).toBeUndefined();
  expect(w.step(idle)).toBe("DEAD");
  expect(w.player.tier).toBe(1);
});
it("opens the drop lane only with an airborne stomp", () => {
  const w = at(156, 1);
  w.step({ ...idle, stomp: true });
  for (let i = 0; i < 20; i++) w.step(idle);
  expect(w.entities.removed.has("break-lane")).toBe(true);
  expect(w.player.position.y).toBe(-2);
  expect(w.entities.beans).toBeGreaterThan(0);
});
it("reaches the second cup from a rooftop spin bounce", () => {
  const w = at(175.5, 4.6);
  w.player.movement = "SpinJump";
  w.player.velocity.y = -15;
  for (let i = 0; i < 66; i++) w.step({ ...idle, move: 1 });
  expect(w.entities.removed.has("cup-2")).toBe(true);
});
it("retains run progress on respawn and clears it on quick restart", () => {
  const g = new Game();
  g.restart(level);
  const w = g.world;
  for (const x of [6, 120, 137]) {
    w.player.position.x = x;
    g.frame(17);
  }
  expect(g.state).toBe("DEAD");
  g.input.down("key", "jump");
  g.retry();
  expect(g.world.tick).toBe(3);
  expect(g.world.entities.beans).toBe(1);
  expect(g.world.player.position).toEqual(level.checkpoint!.spawn);
  expect(g.world.player.velocity).toEqual({ x: 0, y: 0 });
  expect(g.world.player.immunity).toBe(0);
  expect(g.input.sample()).toEqual(idle);
  g.restart();
  expect(g.world).toEqual(new World(level));
});
it("uses integer time, cup, stomp and exit points", () => {
  expect(score(60 * 90, 21, 2, 3, "standard").total).toBe(74);
  expect(score(60 * 90, 21, 2, 3, "secret").total).toBe(89);
  expect(score(0, 0, 0, 0, "standard").timeBonus).toBe(75);
  expect(score(999999, 0, 0, 0, "secret").timeBonus).toBe(0);
});
it("stays on the sidewalk and can jump into the first balcony via stripes", () => {
  const w = at(30);
  for (let i = 0; i < 150; i++) {
    const x = w.player.position.x;
    w.step({ ...idle, move: 1, jump: i === 24, held: i >= 24 });
    if (x > 40) break;
  }
  expect(w.player.position.x).toBeGreaterThan(40);
  expect(w.player.position.y).toBe(0);
  const upper = at(29);
  for (let i = 0; i < 142; i++)
    upper.step({
      ...idle,
      move: upper.player.position.x < 38 ? 1 : 0,
      jump: i === 4,
      held: true,
    });
  expect(upper.player.position.y).toBeCloseTo(3.6);
  expect(upper.entities.removed.has("bean-39")).toBe(true);
});
it("allows an interior traversal beneath the counter and across the grate", () => {
  const w = at(131);
  for (let i = 0; i < 180; i++) {
    const jump = i === 40 || i === 110;
    w.step({ ...idle, move: 1, jump, held: true });
  }
  expect(w.player.position.x).toBeGreaterThan(152);
  expect(w.player.position.y).toBe(0);
});

it.each([
  [21.45, 1],
  [23.4, -1],
])("kicks a mug away from x=%s without consuming the spin", (x, direction) => {
  const w = at(x);
  w.step({ ...idle, spin: true, move: direction });
  const mug = w.entities.enemies[0];
  expect(w.player.movement).toBe("SpinJump");
  expect(w.player.velocity.x * direction).toBeGreaterThan(0);
  expect(mug.launch).toEqual({ tick: 1, direction });
  expect(w.entities.removed.has(mug.id)).toBe(true);
  for (let i = 0; i < 15; i++) w.step(idle);
  expect(w.entities.stomps).toBe(1);
});
it("keeps hazards dangerous and spin reach local", () => {
  const w = at(21);
  w.step({ ...idle, spin: true });
  expect(w.entities.stomps).toBe(0);
  expect(at(34).step({ ...idle, spin: true })).toBe("DEAD");
});

it("requires a fresh grounded Down press on the seal", () => {
  const { x, y, w } = alley.secretExit!;
  const game = at(x + w / 2, y, alley);
  game.player.grounded = true;
  game.player.movement = "Grounded";
  expect(game.step(idle)).toBeUndefined();
  expect(game.entities.onEntrance(game.player)).toBe(true);
  expect(game.step({ ...idle, stomp: true })).toBe("LEVEL_COMPLETE");
  expect(game.entities.result?.exitType).toBe("secret");
});
it("keeps a stomp, a drop and a nearby Down press separate from entry", () => {
  const { x, y, w } = alley.secretExit!;
  const game = at(x + w / 2, y + 1, alley);
  game.step({ ...idle, stomp: true });
  for (let n = 0; n < 20; n++) game.step(idle);
  expect(game.entities.result).toBeUndefined();
  expect(game.entities.onEntrance(game.player)).toBe(true);
  game.step({ ...idle, stomp: true, jump: true, drop: true });
  expect(game.player.movement).toBe("Falling");
  expect(game.entities.result).toBeUndefined();
  const nearby = at(x - 0.1, y, alley);
  nearby.player.grounded = true;
  expect(nearby.step({ ...idle, stomp: true })).toBeUndefined();
});
