import { scriptedRun } from "./scriptedRun";
import { it, expect } from "vitest";

// Keyboard timings for continuous movement without a run key, without teleportation or fixture edits.
it.each(["standard", "secret"])("clears %s from spawn exactly once", (exit) => {
  const g = scriptedRun(exit);
  expect(g.state).toBe("LEVEL_COMPLETE");
  const result = g.world.entities.result;
  expect(result?.exitType).toBe(exit);
  expect(g.world.entities.checkpoint).toBe(true);
  g.frame(250);
  expect(g.world.entities.result).toBe(result);
  expect(g.world.tick).toBe(result?.tick);
  g.restart();
  expect(g.world.entities.result).toBeUndefined();
});
