import { StageRegistry } from "../src/campaign/StageRegistry";
import { it, expect } from "vitest";
import { level } from "../src/levels/testLevel";
import { World } from "../src/simulation/World";
import { collide } from "../src/simulation/Collision";
import { InputManager, type InputFrame } from "../src/input/InputManager";
const idle = new InputManager().sample();
function fixture() {
  const world = new World(level);
  const p = world.player;
  function run(n: number, input: Partial<InputFrame> = {}) {
    for (let i = 0; i < n; i++) world.step({ ...idle, ...input });
  }
  return { p, run };
}
it("accelerates, runs without a modifier, brakes and reverses", () => {
  const { p, run } = fixture();
  run(1, { move: 1 });
  expect(p.velocity.x).toBe(0.75);
  run(15, { move: 1 });
  expect(p.velocity.x).toBe(8);
  run(12, { move: 1, sprint: false });
  expect(p.velocity.x).toBe(8);
  run(10);
  expect(p.velocity.x).toBe(0);
  run(1, { move: -1 });
  expect(p.facing).toBe(-1);
});
it("uses air acceleration, rising gravity and capped free fall", () => {
  const { p, run } = fixture();
  run(1, { jump: true, held: true });
  expect(p.velocity.y).toBeCloseTo(10.6);
  run(1, { move: 1, held: true });
  expect(p.velocity.x).toBeCloseTo(25 / 60);
  p.position.y = 100;
  run(80);
  expect(p.velocity.y).toBe(-22);
  run(300);
  expect(p.position.y).toBe(0);
  expect(p.grounded).toBe(true);
});
it("stops at canopy and at wall", () => {
  const { p, run } = fixture();
  p.position.x = 4;
  run(1, { jump: true, held: true });
  run(7, { held: true });
  expect(p.position.y).toBeCloseTo(1.1);
  expect(p.movement).toBe("Falling");
  run(40);
  p.position.x = 16;
  run(30, { move: 1 });
  expect(p.position.x).toBeCloseTo(16.66);
  expect(p.velocity.x).toBe(0);
});
it("sweeps across thin obstacles even at extreme velocities", () => {
  const thin = [{ id: "thin", x: 0, y: 0, w: 0.01, h: 0.01 }];
  const p = { x: 0, y: 4 };
  expect(collide(p, { x: 0, y: -600 }, thin)).toBe(true);
  expect(p.y).toBe(0.01);
  const q = { x: 4, y: 0 };
  collide(q, { x: -600, y: 0 }, thin);
  expect(q.x).toBeCloseTo(0.35);
});
it.each([
  [6, true],
  [7, false],
] as const)("coyote jump on tick %i", (tick, works) => {
  const { p, run } = fixture();
  p.position.x = 10.33;
  p.velocity.x = 5;
  run(1, { move: 1 });
  expect(p.coyote).toBe(6);
  run(tick - 1);
  run(1, { jump: true, held: true });
  expect(p.velocity.y > 0).toBe(works);
});
it.each([
  [0.35, true],
  [0.37, false],
] as const)("buffers until landing from %f", (height, works) => {
  const { p, run } = fixture();
  p.position.y = height;
  p.grounded = false;
  p.movement = "Falling";
  run(1, { jump: true, held: true });
  run(8, { held: true });
  expect(p.movement).toBe(works ? "Jumping" : "Grounded");
});
it("cuts only once and rejects a second air jump", () => {
  const short = fixture(),
    long = fixture();
  for (const { run } of [short, long]) run(1, { jump: true, held: true });
  short.run(2);
  expect(short.p.velocity.y).toBeCloseTo(10.6 * 0.45 - 0.8);
  short.run(1, { jump: true, held: true });
  expect(short.p.velocity.y).toBeLessThan(4);
  long.run(26, { held: true });
  short.run(23);
  expect(long.p.position.y).toBeGreaterThan(2);
  expect(short.p.grounded).toBe(true);
});
it("spin takes priority and persists through descent to landing", () => {
  const { run, p } = fixture();
  run(1, { spin: true, jump: true, stomp: true });
  expect(p.velocity.y).toBeCloseTo(9.6);
  run(30);
  expect(p.velocity.y).toBeLessThan(0);
  expect(p.movement).toBe("SpinJump");
  run(20);
  expect(p.movement).toBe("Grounded");
});
it("stomps only in air, freezes eight ticks then drops straight to ground", () => {
  const { p, run } = fixture();
  run(1, { stomp: true });
  expect(p.movement).toBe("Grounded");
  run(1, { spin: true });
  run(14);
  const before = { ...p.position };
  run(1, { stomp: true, spin: true });
  run(7, { move: 1 });
  expect(p.position).toEqual(before);
  run(1, { stomp: true });
  expect(p.velocity.y).toBe(-28);
  run(5);
  expect(p.grounded).toBe(true);
  expect(p.position.y).toBe(0);
});
it("only a live roaster pulse with Jump held lifts the runner and refreshes the dash", () => {
  const stage = StageRegistry.get("loading-dock")!;
  const vent = stage.updrafts![0];
  for (const [tick, held, active] of [
    [0, true, true],
    [0, false, false],
    [90, true, false],
  ] as const) {
    const w = new World(stage);
    w.tick = tick;
    w.player.position = { x: vent.x + 1, y: 1 };
    w.player.dashed = true;
    w.player.grounded = false;
    w.step({ ...idle, held });
    expect(w.player.velocity.y > 0).toBe(active);
    expect(w.player.dashed).toBe(!active);
  }
});
it("launches a carried crate into an armored dock patrol", () => {
  const stage = StageRegistry.get("undertow")!;
  const w = new World(stage),
    c = stage.loose![0];
  w.player.position = { x: c.x + 0.5, y: 0 };
  w.step(idle);
  expect(w.player.carried?.id).toBe(c.id);
  w.step({ ...idle, spin: true });
  expect(w.player.carried).toBeUndefined();
  for (let i = 0; i < 30; i++) w.step(idle);
  expect(w.entities.stomps).toBe(1);
});
