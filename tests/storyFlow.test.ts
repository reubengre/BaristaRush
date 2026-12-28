import { CampaignGraph as graph, stateOf } from "../src/campaign/CampaignGraph";
import { gate, nameplate } from "../src/rendering/GateScene";
import { scripts, entryScenes, outros } from "../src/story/scripts";
import { it, expect } from "vitest";
import { Game } from "../src/core/Game";
import { SaveManager } from "../src/storage/SaveManager";
import { arenas, bossAvailable, gateOpen } from "../src/campaign/CampaignGraph";
import { score } from "../src/systems/ScoringSystem";
import { seals } from "../src/entities/Boss";
function memory() {
  let value = "";
  return () => ({
    getItem: () => value || null,
    setItem: (_: string, v: string) => {
      value = v;
    },
  });
}

it("requires each district clear, boss and then the final summit even with stale records", () => {
  const store = memory(),
    s = new SaveManager(store);
  const { records, defeatedBosses: wins } = s.data;
  for (const id of ["joel", ...seals] as const) s.defeat(id);
  expect(wins).toEqual([]);
  for (const [i, id] of seals.entries()) {
    expect(bossAvailable(id, records, wins)).toBe(false);
    records[graph[i * 5 + 4].id].standardCleared = true;
    expect(bossAvailable(id, records, wins)).toBe(true);
    expect(stateOf(graph[i * 5 + 5], records, wins)).toBe("locked");
    s.defeat(id);
    s.defeat(id);
    expect(stateOf(graph[i * 5 + 5], records, wins)).toBe("available");
    expect(new SaveManager(store).data.defeatedBosses).toEqual(
      seals.slice(0, i + 1),
    );
  }
  expect(gateOpen(wins, records)).toBe(false);
  records[graph[19].id].standardCleared = true;
  expect(gateOpen(wins, records)).toBe(true);
  expect(gate(s)).not.toMatch(/joel/i);
  expect(nameplate("joel", s.revealSeen)).toBe("???");
  s.see("finale_entry");
  expect(new SaveManager(store).revealSeen).toBe(false);
  s.see("finale_reveal");
  expect(nameplate("joel", new SaveManager(store).revealSeen)).toBe(
    "JOEL — THE SIREN KING",
  );
  s.defeat("joel");
  expect(gate(new SaveManager(store))).toContain("Champion Crown");
});
it("previews never reveal a district until launch", () => {
  const store = memory(),
    s = new SaveManager(store);
  for (const [i, name] of [
    "Espresso Quarter",
    "The Copper Roastery",
    "Foghorn Harbor",
    "Summit Turbines",
  ].entries()) {
    s.select(graph[i * 5].id);
    expect(s.districtName(i + 1)).toBe("District " + (i + 1));
    s.enter(i + 1);
    expect(new SaveManager(store).districtName(i + 1)).toBe(name);
  }
});
it("orders and persists unique scenes across direct starts and the map", () => {
  const store = memory(),
    s = new SaveManager(store);
  for (const [i, n] of graph.entries()) {
    const scenes = entryScenes(n.id);
    expect(scenes).toEqual([
      "opening_lockout",
      "d" + n.districtId + "_intro",
      "brief_" + n.stageNumber.replace("-", "_"),
    ]);
    for (const id of scenes) {
      expect(scripts[id].length).toBeGreaterThan(0);
      s.see(id);
    }
    if (i % 5 === 4) {
      const id = n.districtId === 4 ? "joel" : seals[n.districtId - 1];
      for (const scene of entryScenes("", id)) s.see(scene);
      if (id === "joel") s.see("finale_phase2_shift");
      s.see(outros[id]);
    }
  }
  expect(s.seenCutscenes).toHaveLength(35);
  expect(s.seenCutscenes.slice(-4)).toEqual([
    "finale_entry",
    "finale_reveal",
    "finale_phase2_shift",
    "finale_defeat",
  ]);
  expect(new SaveManager(store).seenCutscenes.sort()).toEqual(
    Object.keys(scripts).sort(),
  );
});
it("upgrades v1 in place without changing any record or selection", () => {
  const store = memory(),
    s = new SaveManager(store);
  s.record("morning-rush-01", score(222, 13, 1, 3, "secret", [], ["cup-1"]));
  s.toggle("heavy");
  s.select("cloud-bar");
  const { activeKeystones, records, lastSelectedStageId } = s.data;
  store().setItem(
    "",
    JSON.stringify({
      schemaVersion: 1,
      activeKeystones,
      records,
      lastSelectedStageId,
    }),
  );
  expect(new SaveManager(store).data).toEqual(s.data);
  expect(JSON.parse(store().getItem()!).schemaVersion).toBe(2);
});
it("freezes dialogue ticks and clears both edges and held movement", () => {
  const game = new Game();
  game.restart(arenas.express);
  for (const open of [true, false]) {
    game.input.down("D", "right");
    game.input.down("X", "spin");
    game.world.player.buffer = 4;
    game.setOverlay(open);
    expect(game.input.sample()).toMatchObject({ move: 0, spin: false });
    expect(game.world.player.buffer).toBe(0);
    game.frame(100);
    expect(game.world.tick).toBe(open ? 0 : 5);
  }
});
it("freezes on the exact 4 HP step, even during a catch-up frame", () => {
  const g = new Game(),
    order: string[] = [];
  g.onStart = (w) => order.push(...entryScenes(w.level.id, w.boss?.spec.id));
  g.onPhaseTwo = () => {
    order.push("finale_phase2_shift");
    g.setOverlay(true);
  };
  g.restart(arenas.joel);
  const b = g.world.boss!,
    p = g.world.player;
  b.hp = 5;
  b.mode = "open";
  p.grounded = false;
  p.position = { x: 7, y: b.weakY + 0.04 };
  p.movement = "SpinJump";
  p.velocity.y = -10;
  g.frame(100);
  expect(order).toEqual([
    "finale_entry",
    "finale_reveal",
    "finale_phase2_shift",
  ]);
  expect(b.hp).toBe(4);
  expect(g.world.tick).toBe(1);
  g.frame(100);
  expect(g.world.tick).toBe(1);
  g.setOverlay(false);
  g.frame(100);
  expect(order).toHaveLength(3);
});
