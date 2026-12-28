import { morningRush } from "../src/levels/morningRush";
import { Game } from "../src/core/Game";
export function scriptedRun(exit = "standard") {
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
    if (exit === "secret" && tick === 1531) {
      g.input.up("D");
      g.input.down("A", "left");
      g.input.up("Space");
      jumps.clear();
    }
    if (exit === "secret" && tick > 1531 && g.world.player.position.x <= 201.3)
      g.input.down("S", "stomp");
    g.frame(1000 / 60);
  }
  return g;
}
