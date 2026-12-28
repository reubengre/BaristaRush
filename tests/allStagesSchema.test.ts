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
        l.kit === "awning_spin" ? 5 : 9.1,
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
  if (secret)
    jumps.push(
      ...({
        "pastry-alley": [21.6, 35.5],
        "loading-dock": [87, 99],
        "tide-market": [],
        "emerald-span": [124],
      }[l.id] ?? []),
    );
  const edges = street.slice(0, -1).map((r) => r.x + r.w);
  if (l.updrafts)
    for (let i = 0; i < jumps.length; i++)
      if (edges.some((x) => Math.abs(x - jumps[i] - 1.35) < 0.01))
        jumps[i] += 0.85;
  jumps.sort((a, b) => a - b);
  let held = false;
  for (let i = 0; i < 3600; i++) {
    const p = world.player;
    const x = p.position.x;
    while (jumps.length && jumps[0] < x - 2) jumps.shift();
    const jump =
      !(l.id === "tide-market" && x > 127 && x < 132) &&
      x >= jumps[0] &&
      p.grounded;
    if (jump) {
      jumps.shift();
      held = true;
    } else if (p.grounded) held = false;
    if (l.id === "tide-market" && p.hook && x > 122 && x < 123) held = false;
    if (secret && p.hook && x > 117 && x < 120) held = false;
    const stop =
      secret &&
      l.id === "emerald-span" &&
      x >= 142 &&
      !!l.secretWall &&
      !world.entities.removed.has(l.secretWall.id);
    const stomp = secret && world.entities.onEntrance(p);
    const end = world.step({
      ...idle,
      move: stop ? 0 : 1,
      jump,
      held,
      stomp,
      spin:
        l.id === "tide-market" && x > 127.4 && x < 127.6
          ? true
          : world.entities.cold
            ? !p.grounded &&
              !p.dashed &&
              edges.some((edge) => x > edge + 2.6 && x < edge + 4)
            : world.entities.shots.some(
                (s) => s.kind === "star" && Math.abs(s.x - x) < 1.45,
              ),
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
