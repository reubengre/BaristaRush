import { validEntry } from "../src/leaderboard/LeaderboardTypes";
import { it, expect } from "vitest";
import { ReplayPlayer } from "../src/replay/ReplayPlayer";
import { decode, encode } from "../src/replay/ReplayCodec";
import { Game } from "../src/core/Game";
import { SaveManager } from "../src/storage/SaveManager";
import { scriptedRun } from "./scriptedRun";
import { StageRegistry } from "../src/campaign/StageRegistry";

it.each(["standard", "secret"])(
  "reproduces the complete %s result, without touching live state",
  (exit) => {
    const g = scriptedRun(exit);
    const { replay, ...result } = g.world.entities.result!;
    const ghost = new ReplayPlayer(decode(encode(replay!)));
    const snapshot = JSON.stringify(g.world);
    expect(ghost.finish()).toEqual(result);
    expect(ghost.world.player.position).toEqual(g.world.player.position);
    expect(ghost.world.tick).toBe(g.world.tick);
    expect(JSON.stringify(g.world)).toBe(snapshot);
    expect(ghost.world.entities.removed).not.toBe(g.world.entities.removed);
  },
);
it("locks ghost ticks to catch-up, pause and quick restart", () => {
  const replay = scriptedRun().world.entities.result!.replay!;
  const g = new Game();
  g.loadGhosts = () => new Map([["PB", new ReplayPlayer(replay)]]);
  g.restart(StageRegistry.get(replay.stageId));
  g.frame(100);
  g.pause();
  g.frame(1000);
  expect(g.ghosts.get("PB")!.world.tick).toBe(5);
  g.restart();
  expect(g.ghosts.get("PB")!.world.tick).toBe(0);
});
it("persists ranked PB separately, evicts disposable cache on quota and preserves v2", () => {
  const map = new Map<string, string>([["barista:top:pastry-alley", "cache"]]);
  const store = () => ({
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (key.includes(":pb:") && map.has("barista:top:pastry-alley"))
        throw Error("quota");
      map.set(key, value);
    },
    removeItem: (key: string) => map.delete(key),
  });
  const s = new SaveManager(store);
  const r = scriptedRun().world.entities.result!,
    id = r.replay!.stageId;
  s.defeat("express");
  s.see("opening_lockout");
  s.record(id, r);
  s.record(id, {
    ...r,
    activeKeystones: ["heavy"],
    isRanked: false,
    total: 999,
  });
  const loaded = new SaveManager(store);
  expect(loaded.ghost(id)?.replay).toEqual(r.replay);
  expect(loaded.data).toEqual(s.data);
  expect(map.has("barista:top:pastry-alley")).toBe(false);
});

it("retries a real checkpoint death on the next recorded tick", () => {
  const source = scriptedRun().world.entities.result!.replay!;
  const runs: typeof source.runs = [];
  const live = new ReplayPlayer(source);
  // Follow the winning route to the tape, then sprint without jumping.
  let taken = 0;
  for (const [n, m] of source.runs) {
    const count = Math.min(n, 1000 - taken);
    runs.push([count, m]);
    for (let i = 0; i < count; i++) live.step();
    taken += count;
    if (taken === 1000) break;
  }
  const w = live.world;
  expect(w.entities.checkpoint).toBe(true);
  const sprint = {
    move: 1,
    jump: false,
    held: false,
    spin: false,
    sprint: true,
    stomp: false,
  };
  let ticks = 0;
  while (ticks++ < 1800 && w.step(sprint) !== "DEAD") {}
  expect(w.player.movement).toBe("Dead");
  const last = runs.at(-1)!;
  if (last[1] === 34) last[0] += ticks + 1;
  else runs.push([ticks + 1, 34]);
  const ghost = new ReplayPlayer({ ...source, runs });
  ghost.finish();
  expect(ghost.world.tick).toBe(w.tick + 1);
  expect(ghost.world.player.previous).toEqual(w.level.checkpoint!.spawn);
  expect(ghost.world.entities.beans).toBe(w.entities.beans);
});

// Input log from the original stomp entrance before the brass seals.
it.each(["br-5.1", "br-5.2", "br-5.3", "br-5.4"] as const)(
  "plays a %s stomp exit and isolates new boards",
  (version) => {
    const runs: [number, number][] = [
      [155, 34],
      [1, 46],
      [166, 42],
      [1, 46],
      [49, 42],
      [1, 46],
      [67, 42],
      [1, 46],
      [110, 42],
      [1, 46],
      [106, 42],
      [1, 46],
      [51, 42],
      [1, 46],
      [52, 42],
      [1, 46],
      [66, 42],
      [1, 46],
      [187, 42],
      [1, 46],
      [59, 42],
      [1, 46],
      [156, 42],
      [1, 46],
      [74, 42],
      [1, 46],
      [104, 42],
      [1, 46],
      [115, 42],
      [1, 46],
      [41, 42],
      [1, 106],
      [7, 42],
      [1, 174],
      [2, 42],
    ];
    const old = decode(
      encode({
        stageId: "morning-rush-01",
        activeKeystones: [],
        rulesetVersion: version,
        runs: runs.map(([n, m]) => [n, version === "br-5.4" ? m : m & 127]),
      }),
    );
    const player = new ReplayPlayer(old);
    expect(player.world.level.version).toBe(version === "br-5.1" ? 1 : 2);
    const result = player.finish()!;
    expect(result).toMatchObject({ tick: 1584, total: 84, exitType: "secret" });
    expect(
      validEntry(
        {
          playerName: "Test",
          score: result.total,
          timeTicks: player.world.tick,
          exitType: "secret",
          replay: old,
        },
        old.stageId,
      ),
    ).toBe(false);
  },
);

it.each(["br-5.1", "br-5.2", "br-5.3"] as const)(
  "applies side attacks only to new inputs under %s",
  (version) => {
    const ghost = new ReplayPlayer({
      stageId: "morning-rush-01",
      activeKeystones: [],
      rulesetVersion: version,
      runs: [[1, 17]],
    });
    ghost.world.player.position = { x: 21.9, y: 0 };
    ghost.step();
    expect(ghost.world.player.movement).toBe(
      version === "br-5.3" ? "SpinJump" : "Dead",
    );
  },
);
it("keeps pre-dash ghosts on the old movement and entrance rules", () => {
  const ghost = new ReplayPlayer({
    stageId: "loading-dock",
    rulesetVersion: "br-5.5",
    activeKeystones: [],
    runs: [
      [1, 13],
      [1, 17],
    ],
  });
  ghost.step();
  ghost.step();
  expect(ghost.world.player.dash).toBe(0);
  expect(ghost.world.level.secretExit).toBeUndefined();
});
it("plays a br-6.0 walk at its recorded speed and auto-runs new movement", () => {
  for (const rulesetVersion of ["br-6.0", "br-6.1"] as const) {
    const ghost = new ReplayPlayer({
      stageId: "morning-rush-01",
      rulesetVersion,
      activeKeystones: [],
      runs: [[16, 2]],
    });
    for (let i = 0; i < 16; i++) ghost.step();
    expect(ghost.world.player.velocity.x).toBe(
      rulesetVersion === "br-6.0" ? 5 : 8,
    );
  }
});
