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
  expect(
    graph
      .filter((n) => stateOf(n, progress) === "available")
      .map((n) => n.stageNumber),
  ).toEqual(["1-1"]);
  for (const n of graph) {
    expect(n.mapX >= 0 && n.mapX <= 100 && n.mapY >= 0 && n.mapY <= 100).toBe(
      true,
    );
    expect(StageRegistry.get(n.id)?.theme).toBe(n.theme);
    expect(stateOf(n, progress), n.id).toBe("available");
    if (n.secretUnlockTarget) {
      const hidden = graph.find((s) => s.id === n.secretUnlockTarget)!;
      expect(stateOf(hidden, progress)).toBe("locked");
      progress[n.id] = { standardCleared: true, secretCleared: false };
      expect(stateOf(hidden, progress)).toBe("locked");
      progress[n.id] = { standardCleared: false, secretCleared: true };
      expect(stateOf(n, progress)).toBe("cleared_secret");
      expect(stateOf(hidden, progress)).toBe("available");
      const direct = graph.find((s) => s.requires.includes(n.id))!;
      expect(stateOf(direct, progress)).toBe("locked");
    }
    progress[n.id] = {
      standardCleared: true,
      secretCleared: !!n.secretUnlockTarget,
    };
  }
  expect(
    graph.filter((n) => stateOf(n, progress).startsWith("cleared")),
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
