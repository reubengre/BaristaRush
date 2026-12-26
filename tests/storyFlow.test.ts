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
it("opens bosses on reaching a district regardless of previous wins", () => {
  const { records } = new SaveManager(memory()).data;
  expect(bossAvailable("express", records, [])).toBe(true);
  expect(bossAvailable("crate", records, [])).toBe(false);
  records["espresso-square"].standardCleared = true;
  records["copper-crown"].standardCleared = true;
  for (const id of seals) expect(bossAvailable(id, records, [])).toBe(true);
});
it("requires three distinct persisted seals and stores the ending", () => {
  const store = memory();
  const s = new SaveManager(store);
  expect(gateOpen(["express", "express", "crate"])).toBe(false);
  for (const id of [...seals].reverse()) {
    expect(bossAvailable("joel", s.data.records, s.data.defeatedBosses)).toBe(
      false,
    );
    s.defeat("joel");
    expect(s.data.campaignComplete).toBe(false);
    s.defeat(id);
    s.defeat(id);
    expect(new SaveManager(store).data.defeatedBosses).toEqual(
      seals.filter((x) => s.data.defeatedBosses.includes(x)),
    );
  }
  expect(gateOpen(s.data.defeatedBosses)).toBe(true);
  s.defeat("joel");
  s.see("joelWin");
  expect(new SaveManager(store).data).toMatchObject({
    campaignComplete: true,
    seenScenes: ["joelWin"],
  });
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
