import { stages } from "../src/campaign/StageRegistry";
import { World } from "../src/simulation/World";
import { unpack } from "../src/replay/ReplayCodec";
import { getActiveDistrictMechanic } from "../src/levels/DistrictMechanics";
import { scriptedRun } from "./scriptedRun";
import { it, expect } from "vitest";

// Keyboard timings for continuous movement without a run key, without teleportation or fixture edits.
it.each(["standard", "secret"])("clears %s from spawn exactly once", (exit) => {
  const g = scriptedRun(exit);
  expect(g.state).toBe("LEVEL_COMPLETE");
  const result = g.world.entities.result;
  expect(result?.exitType).toBe(exit);
  expect(g.world.entities.checkpoint).toBe(exit === "standard");
  g.frame(250);
  expect(g.world.entities.result).toBe(result);
  expect(g.world.tick).toBe(result?.tick);
  g.restart();
  expect(g.world.entities.result).toBeUndefined();
});
it("isolates all 20 stages and never allows a second district's move", () => {
  for (const [i, { level }] of stages.entries()) {
    const d = Math.floor(i / 5) + 1;
    const w = new World(level);
    expect(w.entities.kit).toBe(getActiveDistrictMechanic(d));
    expect(w.entities.cold).toBe(d === 2);
    expect(w.entities.wallEnabled).toBe(d === 4);
    expect(!!level.awnings.length).toBe(d === 1);
    expect(!!level.hooks?.length).toBe(d === 3);
    expect(!!level.updrafts?.length).toBe(d === 2);
    expect(!!level.wind?.length).toBe(d === 4);
    w.step({ ...unpack(1), spin: true });
    expect(w.player.movement === "SpinJump").toBe(d === 1);
    expect(w.player.parry > 0).toBe(d === 4);
    if (d === 2 || d === 3) expect(w.player.spark).toBeGreaterThan(0);
  }
});
