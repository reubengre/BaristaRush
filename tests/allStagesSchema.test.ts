import { it, expect } from "vitest";
import { stages, StageRegistry } from "../src/campaign/StageRegistry";
import { World } from "../src/simulation/World";
import { InputManager } from "../src/input/InputManager";
import { overlaps, above } from "../src/simulation/Collision";
import type { Stage } from "../src/levels/course";
import type { Point } from "../src/levels/LevelDefinition";

it("validates all 20 courses, unique IDs, quotas, supports and bounds", () => {
  expect(StageRegistry.size).toBe(20);
  const ids = new Set<string>();
  for (const [id, l] of StageRegistry) {
    expect(ids.has(id)).toBe(false);
    ids.add(id);
    expect(l.totalGoldenCups).toBe(3);
    expect(l.totalBeans).toBeGreaterThan(0);
    expect(l.acts.map((a) => a.act)).toEqual([1, 2, 3]);
    expect(l.checkpoint!.spawn.x).toBeGreaterThan(l.spawn.x);
    expect(l.checkpoint!.spawn.x).toBeLessThan(l.goal.x);
    if (l.secretExit) {
      expect(overlaps(l.spawn, l.secretExit)).toBe(false);
      expect(l.secretExit.x).toBeLessThan(l.goal.x);
    }
    for (const e of l.enemies) {
      expect(e.patrolMaxX).toBeGreaterThan(e.patrolMinX);
      expect(e.speed).toBeGreaterThan(0);
      expect(
        [...l.platforms, ...l.roofs].some(
          (b) =>
            b.x <= e.patrolMinX &&
            b.x + b.w >= e.patrolMaxX + e.w &&
            Math.abs(b.y + b.h - e.y) < 1e-6,
        ),
        e.id,
      ).toBe(true);
    }
    const objects = [
      ...l.platforms,
      ...l.roofs,
      ...l.awnings,
      ...l.enemies,
      ...l.hazards,
      ...l.collectibles,
      ...l.powerUps,
      l.goal,
      l.checkpoint!,
      ...(l.grate ? [l.grate] : []),
      ...(l.secretExit ? [l.secretExit] : []),
    ];
    for (const b of objects) {
      expect(b.id).toBeTruthy();
      expect(ids.has(b.id), b.id).toBe(false);
      ids.add(b.id);
      expect([b.x, b.y, b.w, b.h].every(Number.isFinite)).toBe(true);
      expect(
        b.w > 0 && b.h > 0 && b.x <= l.goal.x + 2 && b.y + b.h > l.deathY,
      ).toBe(true);
    }
    const supported = (p: Point) =>
      l.platforms.some((b) => above(p, b) && b.y + b.h === p.y);
    expect(supported(l.spawn), id).toBe(true);
    expect(supported(l.checkpoint!.spawn), id).toBe(true);
    expect(l.checkpoint!.x > l.spawn.x && l.checkpoint!.x < l.goal.x).toBe(
      true,
    );
    expect(overlaps(l.spawn, l.goal)).toBe(false);
    expect(l.collectibles.filter((b) => b.kind === "golden_cup")).toHaveLength(
      3,
    );
    expect(l.collectibles.filter((b) => b.kind === "bean")).toHaveLength(
      l.totalBeans,
    );
    for (const b of l.collectibles)
      expect(l.acts.filter((a) => a.x <= b.x).at(-1)?.act, b.id).toBe(b.act);
    const streets = l.platforms
      .filter((b) => b.y === -8)
      .sort((a, b) => a.x - b.x);
    for (let i = 1; i < streets.length; i++)
      expect(streets[i].x - streets[i - 1].x - streets[i - 1].w).toBeLessThan(
        5,
      );
  }
});
// Drive the actual kinematic model. No position edits, invulnerability or mock physics.
function traverse(l: Stage, secret: boolean) {
  const world = new World(l),
    idle = new InputManager().sample();
  const street = l.platforms.filter((b) => b.id.includes("-street-"));
  const jumps = [
    ...street
      .slice(0, -1)
      .filter((b) => b.x + b.w !== l.grate?.x)
      .map((b) => b.x + b.w - 1.35),
    ...l.enemies.filter((b) => b.y === 0).map((b) => b.x - 1.55),
    ...l.hazards.filter((b) => b.y === 0).map((b) => b.x - 2),
    ...l.platforms.filter((b) => b.y === 0).map((b) => b.x - 2.2),
  ];
  if (secret) {
    const approaches: Record<string, number[]> = {
      "loading-dock": [],
      "tide-market": [88],
      "emerald-span": [122],
      "bean-silos": [35.6, 50],
      "foghorn-quay": [90.6, 112],
      "sunset-turbines": [193.2],
    };
    jumps.push(...approaches[l.id]);
  }
  jumps.sort((a, b) => a - b);
  let held = false;
  for (let i = 0; i < 3600; i++) {
    const p = world.player;
    const jump = p.position.x >= jumps[0] && p.grounded;
    if (jump) {
      jumps.shift();
      held = true;
    } else if (p.grounded) held = false;
    const stomp =
      secret &&
      p.grounded &&
      Math.abs(p.position.y - l.secretExit!.y) < 0.01 &&
      Math.abs(p.position.x - l.secretExit!.x - 0.75) < 0.2;
    const end = world.step({
      ...idle,
      move:
        secret &&
        l.id === "bean-silos" &&
        p.position.x > 54.5 &&
        p.position.y === 6.7
          ? -1
          : 1,
      sprint: true,
      jump,
      held,
      stomp,
    });
    if (end) break;
  }
  expect(
    world.entities.result?.exitType,
    JSON.stringify(world.player.position),
  ).toBe(secret ? "secret" : "standard");
}
for (const { level } of stages.slice(1)) {
  it(level.id + " standard traversal", () => traverse(level, false));
  if (level.secretExit)
    it(level.id + " secret traversal", () => traverse(level, true));
}
