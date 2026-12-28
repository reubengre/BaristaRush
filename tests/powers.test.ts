import { expect, it } from "vitest";
import { World, Player } from "../src/simulation/World";
import { damage } from "../src/systems/EntitySystem";
import { unpack } from "../src/replay/ReplayCodec";
import { StageRegistry } from "../src/campaign/StageRegistry";
import { arenas } from "../src/campaign/CampaignGraph";
const idle = unpack(1);
it("only grants an air dash from District 2, with one charge until landing", () => {
  for (const [i, l] of Object.values(arenas).entries()) {
    const w = new World(l);
    w.step({ ...idle, jump: true, held: true });
    w.step({ ...idle, spin: true });
    expect(w.player.dash).toBe(i === 0 ? 0 : 9);
    if (i) {
      const y = w.player.position.y;
      for (let n = 0; n < 8; n++) w.step({ ...idle, spin: true });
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
it("sticks briefly on brass and launches away with a fresh dash", () => {
  const w = new World(arenas.joel);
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
it("grants timed reserve protection, a longer dash and stronger spring", () => {
  const w = new World(arenas.joel),
    p = new Player({ x: 6.5, y: 5 });
  w.player = p;
  w.entities.contacts(p, 1);
  expect(p.overdrive).toBe(360);
  damage(p);
  expect(p.reserveShield).toBe(false);
  expect(p.immunity).toBeGreaterThan(0);
  p.grounded = false;
  w.step({ ...idle, spin: true });
  expect(p.dash).toBe(14);
  p.previous.y = 1.4;
  p.position = { x: 1, y: 1.2 };
  w.entities.land(p, false);
  expect(p.velocity.y).toBe(15);
  expect(p.dashed).toBe(false);
  for (let i = 1; i < 360; i++) w.entities.advance(p, i);
  expect(p.overdrive).toBe(0);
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
  expect(w.player.position.x).toBeCloseTo(0.34);
  expect(w.entities.removed.size).toBe(0);
});
