import { expect, it } from "vitest";
import { World, Player } from "../src/simulation/World";
import { Game } from "../src/core/Game";
import { InputManager } from "../src/input/InputManager";
import { GamepadInput } from "../src/input/GamepadInput";
import { TouchInput } from "../src/input/TouchInput";
import { StageRegistry, stages } from "../src/campaign/StageRegistry";
import { morningRush } from "../src/levels/morningRush";
import { ReplayPlayer } from "../src/replay/ReplayPlayer";
import { pack, unpack, validReplay } from "../src/replay/ReplayCodec";
import { RULESET_VERSION, type ReplayData } from "../src/replay/ReplayTypes";
const idle = new InputManager().sample();
const downJump = { ...idle, jump: true, held: true, drop: true, stomp: true };
it.each(["keyboard", "touch", "controller"])(
  "drops one tier with held down on %s",
  (device) => {
    const game = new Game();
    game.restart(StageRegistry.get("pastry-alley"));
    const w = game.world;
    w.player = new Player({ x: 40, y: 6.7 });
    const input = game.input,
      touch = new TouchInput(input),
      pad = new GamepadInput();
    const press = (jump: boolean) => {
      if (device === "controller")
        pad.poll(
          game,
          { axes: [0, 1], buttons: [{ pressed: jump }] },
          () => {},
        );
      else if (device === "touch")
        touch.press(jump ? 2 : 1, jump ? "jump" : "stomp");
      else if (jump) input.down("Space", "jump");
      else input.down("ArrowDown", "stomp");
    };
    press(false);
    game.frame(1000 / 60);
    press(true);
    game.frame(1000 / 60);
    expect(w.player.movement).toBe("Falling");
    expect(w.player.coyote).toBe(0);
    for (let t = 0; t < 60; t++) game.frame(1000 / 60);
    expect(w.player.position.y).toBeCloseTo(5);
    expect(w.player.grounded).toBe(true);
    w.step(downJump);
    for (let t = 0; t < 50; t++) w.step(idle);
    expect(w.player.position.y).toBe(0);
  },
);
it.each([41, 135, 177])("passes through suspended surfaces at %i", (x) => {
  const w = new World(morningRush);
  w.player = new Player({ x, y: 3.6 });
  w.step(downJump);
  expect(w.player.velocity.y).toBeLessThan(0);
  for (let i = 0; i < 40; i++) w.step(idle);
  expect(w.player.position.y).toBe(0);
});
it.each([0, 154])("preserves solid pavement and grates at %i", (x) => {
  const w = new World(morningRush);
  w.player = new Player({ x, y: 0 });
  w.step(downJump);
  expect(w.player.movement).toBe("Jumping");
  expect(w.entities.removed.has(morningRush.grate!.id)).toBe(false);
});
it("plays recorded drops and rejects new bits in older recordings", () => {
  const mask = pack(downJump);
  expect(unpack(mask)).toEqual(downJump);
  const replay: ReplayData = {
    stageId: "morning-rush-01",
    activeKeystones: [],
    rulesetVersion: RULESET_VERSION,
    runs: [[1, mask]],
  };
  expect(validReplay({ ...replay, rulesetVersion: "br-5.3" })).toBe(false);
  const g = new ReplayPlayer(replay);
  g.world.player = new Player({ x: 41, y: 3.6 });
  g.step();
  expect(g.world.player.movement).toBe("Falling");
});
it.each(["mug", "boiler", "crab", "sentinel"])(
  "keeps %s patrols bounded with district armor",
  (kind) => {
    const level = stages.find((s) =>
      s.level.enemies.some((e) => e.type === kind),
    )!.level;
    const w = new World(level);
    const e = w.entities.enemies[0];
    const speeds = new Set<string>();
    for (let n = 0; n < 240; n++) {
      if (kind === "sentinel" && n > 120)
        w.player.position = { x: e.x - 2, y: e.y };
      w.entities.advance(w.player, n);
      speeds.add(Math.abs(e.x - e.previousX).toFixed(5));
      expect(e.x).toBeGreaterThanOrEqual(e.patrolMinX);
      expect(e.x).toBeLessThanOrEqual(e.patrolMaxX);
    }
    if (kind !== "mug") expect(speeds.size).toBeGreaterThan(1);
    w.tick = 55;
    w.player = new Player({ x: e.x - 0.4, y: e.y });
    w.step({ ...idle, spin: true });
    if (kind !== "mug") {
      expect(e.launch).toBeUndefined();
      expect(w.entities.stomps).toBe(0);
      return;
    }
    expect(e.launch?.direction).toBe(1);
    expect(w.entities.stomps).toBe(1);
  },
);
it("retains mug patrols for old district ghosts", () => {
  const old = new ReplayPlayer({
    stageId: "loading-dock",
    rulesetVersion: "br-5.3",
    activeKeystones: [],
    runs: [[20, 1]],
  });
  expect(old.world.entities.enemies[0].type).toBe("mug");
  expect(StageRegistry.get("loading-dock")!.enemies[0].type).toBe("boiler");
});
