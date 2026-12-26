import { it, expect } from "vitest";
import { arenas } from "../src/campaign/CampaignGraph";
import { World, Player } from "../src/simulation/World";
import { Boss } from "../src/entities/Boss";
import { stepBoss } from "../src/systems/BossSystem";
import { above } from "../src/simulation/Collision";
import { physics } from "../src/config/physics";

for (const level of Object.values(arenas)) {
  const spec = level.boss!;
  it(spec.name + " has safe spawn, side walls and accessible springs", () => {
    const [floor, left, right] = level.platforms;
    expect(above(level.spawn, floor)).toBe(true);
    expect(floor.y + floor.h).toBe(level.spawn.y);
    expect(left.x + left.w).toBe(0);
    expect(right.x).toBe(14);
    expect(Math.min(left.h, right.h)).toBeGreaterThan(9);
    const blocks = [
      ...level.platforms,
      ...level.awnings,
      ...level.roofs,
      ...level.powerUps,
      level.goal,
    ];
    expect(new Set(blocks.map((r) => r.id)).size).toBe(blocks.length);
    for (const r of [...level.awnings, ...level.roofs]) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(right.x);
      expect(r.y + r.h).toBeLessThan(
        physics.jump ** 2 / (2 * physics.rise) - 0.1,
      );
    }
  });
  it(spec.name + " repeats the complete pattern with full warnings", () => {
    function trace() {
      const b = new Boss(spec),
        p = new Player({ x: 7, y: 10 }),
        frames = [];
      for (const attack of spec.pattern) {
        expect(b.attack).toBe(attack);
        for (let t = 0; t < b.warning; t++) {
          expect(b.mode).toBe("warning");
          stepBoss(b, p);
        }
        while (b.mode === "attack") {
          stepBoss(b, p);
          frames.push([b.body.x, b.body.y, ...b.hazards]);
        }
        expect(b.mode).toBe("open");
        while (b.mode === "open") stepBoss(b, p);
      }
      return frames;
    }
    expect(trace()).toEqual(trace());
  });
  it(spec.name + " can be cleared with movement inputs alone", () => {
    const w = new World(level),
      b = w.boss!,
      p = w.player;
    const phases = new Set<number>();
    for (let tick = 0; tick < 4000; tick++) {
      phases.add(b.phase);
      const x = p.position.x;
      const target =
        b.mode === "open"
          ? b.body.x + 1
          : b.attack === "slam" && b.mode !== "stunned"
            ? b.mode === "attack" && b.ticks > 40
              ? 7 - b.direction * 4
              : 7 + b.direction * 2
            : b.attack === "drop" && b.mode === "attack"
              ? b.target > 7
                ? 5
                : 9
              : 7;
      const move =
        Math.abs(target - x - p.velocity.x * 0.06) < 0.11
          ? 0
          : Math.sign(target - x - p.velocity.x * 0.06);
      const jump =
        p.grounded &&
        ((b.mode === "open" &&
          Math.abs(target - x) < (b.attack === "slam" ? 2.8 : 3.6)) ||
          (b.mode === "attack" &&
            b.ticks === (b.attack === "wave" ? 2 : 7) &&
            !["slam", "cup", "drop"].includes(b.attack)));
      const spin = jump && b.attack === "slam";
      const result = w.step({
        move,
        jump: jump && !spin,
        held: true,
        spin,
        stomp: false,
        sprint: b.attack === "slam" && b.mode === "attack",
      });
      if (result) {
        expect(result, JSON.stringify({ tick, b, p })).toBe("LEVEL_COMPLETE");
        break;
      }
    }
    expect(b.hp).toBe(0);
    expect(phases.size).toBe(spec.id === "joel" ? 3 : 2);
  });
}
it.each(["Falling", "SpinJump", "ButtStomp"] as const)(
  "only accepts %s on an exposed hatch",
  (movement) => {
    const b = new Boss(arenas.express.boss!);
    function land() {
      const p = new Player({ x: 11, y: 1.6 });
      p.movement = movement;
      p.velocity.y = -10;
      p.position.y = 1.4;
      stepBoss(b, p);
      return p;
    }
    expect(land().movement).toBe("Dead");
    expect(b.hp).toBe(3);
    b.mode = "open";
    expect(land().velocity.y).toBeGreaterThan(0);
    expect(land().movement).not.toBe("Dead");
    expect(b.hp).toBe(2);
  },
);
it("absorbs side and steam damage with cream first", () => {
  for (const steam of [true, false]) {
    const b = new Boss(arenas.crate.boss!);
    const p = new Player({ x: steam ? 7 : 10, y: 0 });
    p.tier = 3;
    if (steam) {
      b.mode = "attack";
      b.ticks = 19;
    }
    stepBoss(b, p);
    expect(p.tier).toBe(1);
    expect(p.immunity).toBeGreaterThan(0);
    p.immunity = 0;
    expect(stepBoss(b, p)).toBe("DEAD");
  }
});
