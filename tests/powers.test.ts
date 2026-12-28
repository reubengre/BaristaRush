import { expect, it } from "vitest";
import { World, Player } from "../src/simulation/World";

import { unpack } from "../src/replay/ReplayCodec";
import { StageRegistry } from "../src/campaign/StageRegistry";
import { arenas } from "../src/campaign/CampaignGraph";
const idle = unpack(1);
it("only grants an air dash in District 2, with one charge until landing", () => {
  for (const [i, l] of Object.values(arenas).entries()) {
    const w = new World(l);
    w.step({ ...idle, jump: true, held: true });
    w.step({ ...idle, spin: true });
    expect(w.player.dash).toBe(i === 1 ? 16 : 0);
    if (i === 1) {
      const y = w.player.position.y;
      for (let n = 0; n < 15; n++) w.step({ ...idle, spin: true });
      expect(w.player.position.y).toBe(y);
      w.step({ ...idle, spin: true });
      expect(w.player.dash).toBe(0);
    }
  }
});
it("breaks a cracked crate with a horizontal sweep and preserves level data", () => {
  const l = StageRegistry.get("loading-dock")!,
    w = new World(l);
  const block = l.platforms.find((b) => b.id.includes("-crate-"))!;
  w.player = new Player({ x: block.x - 0.5, y: 0.55 });
  w.player.grounded = false;
  w.step({ ...idle, spin: true });
  expect(w.entities.removed.has(block.id)).toBe(true);
  expect(new World(l).entities.solids).toContain(block);
});
it("sticks briefly on brass and launches away without enabling a dash", () => {
  const w = new World(arenas.joel);
  w.boss!.phase = 3;
  w.boss!.hp = 2;
  w.player = new Player({ x: 0.75, y: 4 });
  const p = w.player;
  p.grounded = false;
  p.velocity.x = -4;
  p.dashed = true;
  w.step({ ...idle, move: -1 });
  expect(p.wall).toBe(18);
  w.step({ ...idle, jump: true });
  expect(p.velocity.x).toBeGreaterThan(0);
  expect(p.velocity.y).toBeGreaterThan(0);
  expect(p.dashed).toBe(false);
});
it("does not stack old reserve or dash powers across the vault cycle", () => {
  const w = new World(arenas.joel);
  for (const [i, kit] of [
    "awning_spin",
    "hook_crate",
    "wind_parry",
  ].entries()) {
    w.boss!.phase = i + 1;
    w.player = new Player({ x: 6.5, y: 5 });
    w.step({ ...idle, spin: true });
    expect(w.entities.kit).toBe(kit);
    expect(w.player.overdrive).toBe(0);
    expect(w.player.dash).toBe(0);
  }
});
it("smashes both brass floor seals only on a dive", () => {
  const w = new World(arenas.joel);
  for (const s of w.level.seals!) {
    const p = new Player({ x: s.x + 0.5, y: 0.5 });
    p.position.y = 0;
    w.entities.land(p, false);
    expect(w.entities.removed.has(s.id)).toBe(false);
    p.movement = "ButtStomp";
    w.entities.land(p, false);
    expect(w.entities.removed.has(s.id)).toBe(true);
    expect(p.velocity.y).toBeGreaterThan(0);
  }
});
it("does not mistake the crane arena for a destructible crate", () => {
  const w = new World(arenas.crate);
  w.player = new Player({ x: 0.4, y: 2 });
  w.player.grounded = false;
  w.step({ ...idle, spin: true, move: -1 });
  expect(w.player.position.x).toBeGreaterThanOrEqual(0.34);
  expect(w.entities.removed.size).toBe(0);
});

it("keeps thrown District 3 crates visible with unique IDs and interpolation coords", () => {
  const l = StageRegistry.get("drydock")!;
  const w = new World(l);
  const crate = l.loose![0];
  expect(crate).toBeDefined();
  // Pick up crate on the ground.
  w.player = new Player({ x: crate.x + 0.5, y: crate.y });
  w.player.grounded = true;
  w.step({ ...idle });
  expect(w.player.carried).toBeDefined();
  expect(w.entities.removed.has(crate.id)).toBe(true);

  // Throw crate with spin action.
  w.step({ ...idle, spin: true });
  expect(w.player.carried).toBeUndefined();
  expect(w.entities.shots).toHaveLength(1);
  const shot = w.entities.shots[0];
  expect(shot.id).not.toBe(crate.id);
  expect(w.entities.removed.has(shot.id)).toBe(false);
  expect(shot.prevX).toBeDefined();
  expect(shot.prevY).toBeDefined();

  const xBefore = shot.x;
  w.step({ ...idle });
  expect(shot.prevX).toBe(xBefore);
  expect(shot.x).not.toBe(xBefore);
});
