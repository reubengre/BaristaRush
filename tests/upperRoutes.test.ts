import { it, expect } from "vitest";
import { stages } from "../src/campaign/StageRegistry";
import { World, Player } from "../src/simulation/World";
import type { Stage } from "../src/levels/course";
import { unpack } from "../src/replay/ReplayCodec";

// Isolate each approach. Start at rest and use held jumps, releasing the direction to brake for short landings.
function climb(
  level: Stage,
  x: number,
  y: number,
  target: number,
  move = 1,
  heavy = false,
) {
  const w = new World(level, heavy ? ["heavy"] : []);
  w.player = new Player({ x, y });
  const landings = [];
  for (let i = 0; i < 210; i++) {
    const p = w.player;
    w.step({
      ...unpack(1),
      move: Math.abs(p.velocity.x) >= 5 ? 0 : move,
      jump: p.grounded,
      held: true,
    });
    if (p.grounded) {
      landings.push([p.position.x.toFixed(1), p.position.y]);
      if (
        Math.abs(p.position.y - target) < 0.01 &&
        Math.abs(p.position.x - x) > 1.6
      )
        return;
    }
  }
  throw Error(JSON.stringify({ id: level.id, x, y, target, heavy, landings }));
}
for (const { level } of stages.slice(1)) {
  it(level.id + " upper routes", () => {
    for (const a of level.awnings.filter((a) => a.y < 2)) {
      const x = a.x + a.w / 2;
      const roof = level.roofs.find((r) => r.x >= x && r.x < x + 12)!;
      for (const heavy of [false, true])
        climb(level, x - 3.1, 0, roof.y + roof.h, 1, heavy);
    }
    if (level.kit !== "awning_spin") {
      const lifts =
        level.hooks?.filter((h) => h.id.includes("hoist")) ??
        level.updrafts?.filter((r) => r.y === 0) ??
        level.wind!.filter((r) => r.h > 3);
      expect(lifts.length).toBeGreaterThan(0);
      for (const lift of lifts) {
        const w = new World(level);
        w.player = new Player({ x: lift.x - (level.hooks ? 3 : 0), y: 0 });
        for (let tick = 0; tick < 160; tick++) {
          // Stay inside the column before dashing toward the catwalk.
          const vent = !!level.updrafts;
          w.step({
            ...unpack(1),
            jump: tick === 0,
            held: true,
            move: vent && tick < 29 ? 0 : 1,
            spin: vent && tick === 68,
          });
          if (w.player.grounded) break;
        }
        expect(w.player.grounded).toBe(true);
        expect(
          w.player.position.y,
          JSON.stringify([lift.id, w.player.position]),
        ).toBeGreaterThanOrEqual(3.5);
      }
      return;
    }
    for (const tower of level.roofs.filter(
      (r) => Math.abs(r.y + r.h - 6.7) < 0.01,
    )) {
      for (const heavy of [false, true])
        climb(level, tower.x - 1.4, 5, 6.7, 1, heavy);
    }
    for (const r of level.roofs.filter(
      (r) => Math.abs(r.y + r.h - 1.7) < 0.01,
    )) {
      for (const heavy of [false, true]) {
        climb(level, r.x - 1.7, 0, 1.7, 1, heavy);
        climb(level, r.x + 0.5, 1.7, 6.1, 1, heavy);
      }
    }
  });
}
it("Morning Rush loft return", () => climb(stages[0].level, 193, 3.6, 8, -1));
it("connects neighboring skywalks with a controlled jump", () => {
  for (const { level } of stages.slice(1)) {
    const high = level.roofs
      .filter((r) => r.y + r.h >= 3.5)
      .sort((a, b) => a.x - b.x);
    for (const [index, b] of high.entries()) {
      const next = high[index + 1];
      if (!next) continue;
      const gap = next.x - b.x - b.w;
      if (gap <= 0 || gap > 10) continue;
      expect(gap, level.id).toBeLessThanOrEqual(2);
      for (const heavy of [false, true])
        climb(level, b.x + b.w - 0.65, b.y + b.h, next.y + next.h, 1, heavy);
    }
  }
});
it("Morning Rush spring approaches", () => {
  for (const heavy of [false, true])
    for (const [x, y, top] of [
      [30, 0, 3.6],
      [65, 3.6, 4.5],
      [125, 0, 3.6],
      [192, 3.6, 6],
      [282, 0, 4],
      [306, 4, 5],
    ])
      climb(stages[0].level, x, y, top, 1, heavy);
});
