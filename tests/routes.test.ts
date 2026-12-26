import { morningRush } from "../src/levels/morningRush";
import { Game } from "../src/core/Game";
import { it, expect } from "vitest";

// Keyboard timings for a continuous sprint, without teleportation or fixture edits.
it.each(["standard", "secret"])("clears %s from spawn exactly once", (exit) => {
  const g = new Game();
  g.restart(morningRush);
  g.input.down("D", "right");
  g.input.down("Shift", "sprint");
  const jumps = new Set([
    155, 322, 372, 440, 551, 658, 710, 763, 830, 1018, 1078, 1235, 1310, 1415,
    1531, 1581, 1650, 1752, 1802, 1873, 1925, 2047, 2105, 2177, 2357, 2501,
    2578, 2653,
  ]);
  for (let tick = 0; tick < 3000 && g.state === "PLAYING"; tick++) {
    if (jumps.has(tick)) {
      g.input.up("Space");
      g.input.down("Space", "jump");
    }
    if (exit === "secret" && tick === 1573) g.input.down("S", "stomp");
    g.frame(1000 / 60);
  }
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
