import { it, expect } from "vitest";
import { physics } from "../src/config/physics";
import { rulesFor, keystones } from "../src/campaign/Keystones";
import { Game } from "../src/core/Game";
import { morningRush as l } from "../src/levels/morningRush";
import { World } from "../src/simulation/World";
import { InputManager } from "../src/input/InputManager";
const idle = new InputManager().sample();
it("applies independent immutable physics copies and deterministic stacking", () => {
  const before = structuredClone(physics);
  const all = keystones.map((k) => k.id);
  const rules = rulesFor(all);
  expect(rules).toEqual(rulesFor(all.reverse()));
  expect(rules.physics).not.toBe(physics);
  expect(rules.physics).toMatchObject({
    sprint: 9.6,
    walk: 6,
    rise: 24 * 1.2,
    fall: 36 * 1.2,
    stomp: 28 * 1.2,
  });
  expect(rules.physics.groundAccel).toBeGreaterThan(physics.groundAccel);
  expect(physics).toEqual(before);
  expect(rulesFor().isRanked).toBe(true);
  const fast = new World(l, ["triple"]);
  for (let i = 0; i < 20; i++) fast.step({ ...idle, move: 1, sprint: true });
  expect(fast.player.velocity.x).toBeCloseTo(9.6);
  const heavy = new World(l, ["heavy"]);
  heavy.step({ ...idle, jump: true, held: true });
  expect(heavy.player.velocity.y).toBeCloseTo(11 - 28.8 / 60);
  for (let i = 0; i < 8; i++) heavy.step({ ...idle, held: true });
  heavy.step({ ...idle, stomp: true });
  for (let i = 0; i < 8; i++) heavy.step(idle);
  expect(heavy.player.velocity.y).toBeCloseTo(-33.6);
});
it("removes cream and increases patrol speed once per restart", () => {
  const g = new Game();
  g.restart(l, ["decaf"]);
  for (let i = 0; i < 3; i++) {
    expect(g.world.level.powerUps.map((p) => p.kind)).toEqual([
      "double_espresso",
    ]);
    expect(g.world.entities.enemies[0].speed).toBe(l.enemies[0].speed * 1.25);
    g.restart();
  }
  expect(l.powerUps).toHaveLength(3);
});
it("requires a clean restart when No Safety Net is active", () => {
  const g = new Game();
  g.restart(l, ["unsafe"]);
  g.world.player.position.x = 120;
  g.frame(17);
  expect(g.world.entities.checkpoint).toBe(false);
  g.world.player.position.x = 137;
  g.frame(17);
  expect(g.state).toBe("DEAD");
  g.retry();
  expect(g.world.tick).toBe(0);
  expect(g.world.player.position).toEqual(l.spawn);
  expect(g.world.rules.checkpoints).toBe(false);
});
it("tags each modified run and clears flags when a base level is launched", () => {
  const g = new Game();
  for (const keys of [...keystones.map((k) => [k.id]), []]) {
    g.restart(l, keys);
    g.world.player.position.x = l.goal.x;
    g.frame(17);
    expect(g.world.entities.result).toMatchObject({
      isRanked: keys.length === 0,
      activeKeystones: keys,
    });
  }
});
