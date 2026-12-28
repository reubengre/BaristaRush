import { keyboard } from "../src/input/KeyboardInput";
import { it, expect, vi } from "vitest";
import { Game, StateMachine } from "../src/core/Game";
import { Clock, GameLoop } from "../src/core/GameLoop";
import { InputManager } from "../src/input/InputManager";
function start() {
  const game = new Game();
  game.restart();
  return game;
}
function ticks(g: Game, n: number) {
  for (let i = 0; i < n; i++) g.frame(1000 / 60);
}
it("takes 60 steps per second and preserves fractional ticks after discard", () => {
  const clock = new Clock(),
    step = vi.fn();
  for (let i = 0; i < 100; i++) clock.advance(10, step);
  expect(step).toHaveBeenCalledTimes(60);
  clock.advance(5, step);
  expect(clock.advance(500, step)).toBeCloseTo(0.3);
  expect(step).toHaveBeenCalledTimes(65);
  expect(clock.discardedMs).toBeCloseTo(500 - 5000 / 60);
});
it("matches worlds under 30, 60 and 144 Hz render schedules", () => {
  function run(hz: number) {
    const g = start();
    g.input.down("Space", "jump");
    g.input.down("D", "right");
    for (let i = 0; i < hz; i++) g.frame(1000 / hz);
    expect(g.world.tick).toBe(60);
    return g.world;
  }
  expect(run(30)).toEqual(run(60));
  expect(run(144)).toEqual(run(60));
});
it("consumes one logical edge across bindings and catch-up steps", () => {
  const input = new InputManager();
  input.down("Z", "jump");
  expect(input.sample().jump).toBe(true);
  input.down("W", "jump");
  input.up("Z");
  expect(input.sample()).toMatchObject({ held: true, jump: false });
  input.up("W");
  input.down("Space", "jump");
  input.up("Space");
  expect(input.sample()).toMatchObject({ jump: true, held: false });
  const g = start();
  g.input.down("Z", "jump");
  g.frame(100);
  expect(g.world.player.buffer).toBe(0);
});
it("guards transitions", () => {
  const m = new StateMachine();
  expect(() => m.transition("PLAYING")).toThrow();
  expect(m.state).toBe("BOOT");
  m.transition("MAIN_MENU");
  m.transition("LEVEL_LOADING");
  m.transition("PLAYING");
  expect(() => m.transition("MAIN_MENU")).toThrow();
  expect(m.state).toBe("PLAYING");
});
it("freezes timers and clears keys until deliberate resume", () => {
  const g = start();
  g.input.down("X", "spin");
  ticks(g, 5);
  g.input.down("S", "stomp");
  ticks(g, 2);
  g.pause();
  const before = JSON.stringify(g.world);
  ticks(g, 100);
  expect(JSON.stringify(g.world)).toBe(before);
  expect(g.input.sample()).toEqual(new InputManager().sample());
  g.resume();
  ticks(g, 1);
  expect(g.world.player.delay).toBe(5);
});
it("dies in the gap and resets every transient field", () => {
  const g = start();
  g.input.down("D", "right");
  ticks(g, 180);
  expect(g.state).toBe("DEAD");
  expect(g.world.player.movement).toBe("Dead");
  g.restart();
  g.input.down("X", "spin");
  g.frame(520);
  g.input.down("Z", "jump");
  g.restart();
  expect(g).toEqual(start());
});
it("can clear the real course once and replay", () => {
  const g = start();
  g.input.down("D", "right");
  ticks(g, 67);
  for (let i = 0; i < 3; i++) {
    g.input.down("Z", "jump");
    ticks(g, i === 2 ? 85 : 65);
    g.input.up("Z");
    expect(
      g.world.player.grounded,
      JSON.stringify(g.world.player.position),
    ).toBe(true);
  }
  ticks(g, 140);
  expect(g.state).toBe("LEVEL_COMPLETE");
  const tick = g.world.tick;
  ticks(g, 30);
  expect(g.world.tick).toBe(tick);
  g.restart();
  expect(g).toEqual(start());
});
it("schedules one animation and cancels on disposal", () => {
  const request = vi.fn(() => 42),
    cancel = vi.fn();
  vi.stubGlobal("requestAnimationFrame", request);
  vi.stubGlobal("cancelAnimationFrame", cancel);
  try {
    const loop = new GameLoop(() => {});
    loop.start();
    loop.start();
    expect(request).toHaveBeenCalledTimes(1);
    loop.dispose();
    expect(cancel).toHaveBeenCalledWith(42);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("keeps one keyboard binding across restarts and suspends on visibility loss", () => {
  const g = start(),
    reset = vi.fn(),
    controller = new AbortController();
  const target = new EventTarget(),
    doc = Object.assign(new EventTarget(), { hidden: true });
  vi.stubGlobal("window", target);
  vi.stubGlobal("document", doc);
  function press(code: string) {
    const event = Object.assign(new Event("keydown", { cancelable: true }), {
      code,
    });
    target.dispatchEvent(event);
    return event.defaultPrevented;
  }
  try {
    keyboard(g, reset, vi.fn(), controller.signal);
    for (let i = 0; i < 10; i++) press("KeyR");
    expect(reset).toHaveBeenCalledTimes(10);
    expect(press("ArrowRight")).toBe(true);
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(g.state).toBe("PAUSED");
    expect(g.input.sample().move).toBe(0);
    doc.hidden = false;
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(g.state).toBe("PAUSED");
    controller.abort();
    press("KeyR");
    expect(reset).toHaveBeenCalledTimes(10);
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([120, 144])(
  "tracks fractional movement at %i Hz without changing simulation speed",
  async (rate) => {
    const { CameraController, unit } =
      await import("../src/rendering/CameraController");
    const camera = new CameraController();
    const game = start();
    game.input.down("D", "right");
    const positions = [];
    for (let i = 0; i < rate; i++) {
      game.frame(1000 / rate);
      const { previous, position } = game.world.player;
      camera.follow(
        (previous.x + (position.x - previous.x) * game.alpha) * unit,
        0,
        false,
        true,
      );
      if (i >= rate / 2) positions.push(camera.position.x);
    }
    expect(game.world.tick).toBe(60);
    for (let i = 1; i < positions.length; i++)
      expect(positions[i] - positions[i - 1]).toBeCloseTo((8 * unit) / rate);
  },
);
