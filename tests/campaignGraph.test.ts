import { visibleNodes } from "../src/campaign/CampaignGraph";
import { SaveManager } from "../src/storage/SaveManager";
import { score } from "../src/systems/ScoringSystem";
import { gate } from "../src/rendering/GateScene";
import { seals, type Seal } from "../src/entities/Boss";
import { bossAvailable } from "../src/campaign/CampaignGraph";
import { it, expect } from "vitest";
import {
  CampaignGraph as graph,
  stateOf,
  type Progress,
} from "../src/campaign/CampaignGraph";
import { StageRegistry } from "../src/campaign/StageRegistry";
import { StateMachine } from "../src/core/Game";
it("connects all districts, including secret-only stages and shortcuts", () => {
  const progress: Progress = {};
  const wins: Seal[] = [];
  expect(
    graph
      .filter((n) => stateOf(n, progress, wins) === "available")
      .map((n) => n.stageNumber),
  ).toEqual(["1-1"]);
  for (const n of graph) {
    if (n.districtId > wins.length + 1) {
      const boss = seals[wins.length];
      expect(stateOf(n, progress, wins)).toBe("locked");
      expect(bossAvailable(boss, progress, wins)).toBe(true);
      wins.push(boss);
    }
    if (n.stageNumber.endsWith("-5"))
      expect(
        bossAvailable(
          n.districtId === 4 ? "joel" : seals[n.districtId - 1],
          progress,
          wins,
        ),
      ).toBe(false);
    expect(n.mapX >= 0 && n.mapX <= 100 && n.mapY >= 0 && n.mapY <= 100).toBe(
      true,
    );
    expect(StageRegistry.get(n.id)?.theme).toBe(n.theme);
    expect(stateOf(n, progress, wins), n.id).toBe("available");
    if (n.secretUnlockTarget) {
      const hidden = graph.find((s) => s.id === n.secretUnlockTarget)!;
      const other = graph.some(
        (s) =>
          s !== n &&
          s.secretUnlockTarget === hidden.id &&
          progress[s.id]?.secretCleared,
      );
      expect(stateOf(hidden, progress, wins)).toBe(
        other ? "available" : "locked",
      );
      progress[n.id] = { standardCleared: true, secretCleared: false };
      expect(stateOf(hidden, progress, wins)).toBe(
        other ? "available" : "locked",
      );
      progress[n.id] = { standardCleared: false, secretCleared: true };
      expect(stateOf(n, progress, wins)).toBe("cleared_secret");
      expect(stateOf(hidden, progress, wins)).toBe("available");
      const direct = graph.find((s) => s.requires.includes(n.id))!;
      expect(stateOf(direct, progress, wins)).toBe("locked");
    }
    progress[n.id] = {
      standardCleared: true,
      secretCleared: !!n.secretUnlockTarget,
    };
  }
  expect(
    graph.filter((n) => stateOf(n, progress, wins).startsWith("cleared")),
  ).toHaveLength(20);
  expect(stateOf(graph[4], { [graph[3].id]: progress[graph[3].id] })).toBe(
    "available",
  );
  expect(
    stateOf(
      { ...graph[4], rule: "AND" },
      { [graph[3].id]: progress[graph[3].id] },
    ),
  ).toBe("locked");
});
it("guards overworld transitions", () => {
  const m = new StateMachine();
  expect(() => m.transition("OVERWORLD")).toThrow();
  m.transition("MAIN_MENU");
  m.transition("OVERWORLD");
  expect(() => m.transition("PLAYING")).toThrow();
  expect(m.state).toBe("OVERWORLD");
  m.transition("MAIN_MENU");
  m.transition("OVERWORLD");
  m.transition("LEVEL_LOADING");
  m.transition("PLAYING");
  expect(() => m.transition("OVERWORLD")).toThrow();
  m.transition("LEVEL_COMPLETE");
  m.transition("OVERWORLD");
});

it("keeps all four secret paths out of navigation until the matching second stage exit is saved", () => {
  let data = "";
  const store = () => ({
    getItem: () => data,
    setItem: (_: string, v: string) => {
      data = v;
    },
  });
  let save = new SaveManager(store);
  const visible = () => visibleNodes(save.data.discoveredSecrets);
  expect(visible()).toHaveLength(16);
  for (const d of [1, 2, 3, 4]) {
    const source = graph.find((n) => n.stageNumber === d + "-2")!;
    const target = graph.find((n) => n.stageNumber === d + "-4")!;
    expect(source.secretUnlockTarget).toBe(target.id);
    expect(visible()).not.toContain(target);
    save.select(target.id);
    expect(save.data.lastSelectedStageId).not.toBe(target.id);
    save.record(source.id, score(900, 1, 0, 0, "secret", []));
    save = new SaveManager(store);
    expect(visible()).toHaveLength(16 + d);
    expect(visible()).toContain(target);
    expect(save.districtName(d)).toBe("District " + d);
  }
  expect(gate(save)).not.toMatch(/joel/i);
  save.see("finale_reveal");
  expect(gate(save)).toContain("JOEL");
});
