import { expect, it } from "vitest";
import { SaveManager } from "../src/storage/SaveManager";
import { score } from "../src/systems/ScoringSystem";
const id = "pastry-alley";
it("persists cleared exits, distinct cups and independent bests and restores selection", () => {
  let text = "";
  const get = () => ({
    getItem: () => text || null,
    setItem: (_: string, v: string) => {
      text = v;
    },
  });
  const save = new SaveManager(get);
  save.record(id, score(100, 5, 1, 2, "standard", [], ["pastry-alley-cup-1"]));
  save.record(id, score(200, 11, 1, 2, "secret", [], ["pastry-alley-cup-1"]));
  save.record(
    id,
    score(
      42,
      20,
      2,
      15,
      "standard",
      ["heavy"],
      ["pastry-alley-cup-1", "pastry-alley-cup-3"],
    ),
  );
  save.toggle("decaf");
  save.select("pastry-alley");
  const restored = new SaveManager(get);
  expect(restored.data).toEqual(save.data);
  expect(restored.data.records[id]).toEqual({
    standardCleared: true,
    secretCleared: true,
    bestRankedTimeTicks: 100,
    bestRankedScore: 111,
    bestKeystoneScore: 129,
    bestKeystoneTimeTicks: 42,
    bestBeans: 20,
    goldenCupsFound: ["pastry-alley-cup-1", "pastry-alley-cup-3"],
  });
  expect(restored.totals()).toEqual({ beans: 20, cups: 2, cleared: 1 });
});
it("sanitizes corrupt records and unknown toggles", () => {
  for (const raw of [
    "broken",
    "null",
    '{"schemaVersion":5}',
    JSON.stringify({
      schemaVersion: 1,
      activeKeystones: ["bogus"],
      records: {
        [id]: {
          standardCleared: "true",
          bestBeans: -2,
          goldenCupsFound: ["bogus"],
        },
      },
    }),
  ]) {
    const save = new SaveManager(() => ({
      getItem: () => raw,
      setItem: () => {},
    }));
    expect(save.totals()).toEqual({ beans: 0, cups: 0, cleared: 0 });
    expect(save.data.activeKeystones).toEqual([]);
  }
});
it("retains progress in memory on blocked reads and quota failures", () => {
  for (const save of [
    new SaveManager(() => {
      throw Error("blocked");
    }),
    new SaveManager(() => ({
      getItem: () => null,
      setItem: () => {
        throw Error("quota");
      },
    })),
  ]) {
    save.record(id, score(500, 3, 0, 1, "standard"));
    expect(save.sessionOnly).toBe(true);
    expect(save.totals().beans).toBe(3);
  }
});
it("retains discoveries from older exit locations when migrating a profile", () => {
  const old = {
    schemaVersion: 2,
    records: {
      "morning-rush-01": { secretCleared: true },
      "bean-silos": { secretCleared: true },
    },
  };
  const save = new SaveManager(() => ({
    getItem: () => JSON.stringify(old),
    setItem: () => {},
  }));
  expect(save.data.discoveredSecrets).toEqual([
    "patio-promenade",
    "steam-vault",
  ]);
});

it("sanitizes, persists, and falls back to Barista for player name", () => {
  const data = new Map<string, string>();
  const store = () => ({
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  });

  const s1 = new SaveManager(store);
  expect(s1.playerName).toBe("");
  expect(s1.displayName).toBe("Barista");

  expect(s1.setPlayerName("   ")).toBe("Barista");
  expect(new SaveManager(store).displayName).toBe("Barista");

  expect(s1.setPlayerName("  <Reuben!> 1234567890  ")).toBe("Reuben 123456789");
  const s2 = new SaveManager(store);
  expect(s2.playerName).toBe("Reuben 123456789");
  expect(s2.displayName).toBe("Reuben 123456789");
});
