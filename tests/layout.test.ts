import { it, expect, vi, afterEach } from "vitest";
import type { DialogueUI } from "../src/ui/DialogueUI";
import type { LeaderboardPanel } from "../src/ui/LeaderboardPanel";
import { Game } from "../src/core/Game";
import {
  CameraController,
  arenaSkirts,
  unit,
} from "../src/rendering/CameraController";
import { gate } from "../src/rendering/GateScene";
import { OverworldUI } from "../src/ui/OverworldUI";
import { SaveManager } from "../src/storage/SaveManager";
import { stages } from "../src/campaign/StageRegistry";

afterEach(() => vi.unstubAllGlobals());

it("ignores a stale overworld Menu click while playing", () => {
  const game = new Game();
  game.restart();
  let click!: (event: unknown) => void;
  const root = {
    addEventListener(name: string, handler: typeof click) {
      if (name === "click") click = handler;
    },
  };
  vi.stubGlobal("document", { querySelector: () => root });
  vi.stubGlobal("window", new EventTarget());
  const args: ConstructorParameters<typeof OverworldUI> = [
    game,
    new SaveManager(),
    vi.fn(),
    new AbortController().signal,
    {} as DialogueUI,
    {} as LeaderboardPanel,
  ];
  new OverworldUI(...args);
  expect(() =>
    click({ target: { closest: () => ({ dataset: { action: "menu" } }) } }),
  ).not.toThrow();
  expect(game.state).toBe("PLAYING");
});
it("only draws locks for unavailable district fights", () => {
  const save = new SaveManager();
  expect(gate(save)).not.toContain('class="ready"');
  save.data.records["espresso-square"].standardCleared = true;
  const html = gate(save);
  expect(html).toMatch(/data-boss="siren"[^>]*><i[^>]*class="ready"/);
  expect(html.match(/class="lock"/g)).toHaveLength(3);
  expect(html).toContain('data-boss="vault" disabled');
  save.defeat("siren");
  expect(gate(save)).toMatch(/data-boss="siren"[^>]*><i[^>]*class="ready".*✓/);
});
it("preserves current modifiers on stage changes unless explicitly reset", () => {
  const game = new Game();
  game.restart(stages[0].level, ["heavy"]);
  game.restart(stages[1].level);
  expect(game.world.rules.activeKeystones).toEqual(["heavy"]);
  game.restart(stages[2].level, []);
  expect(game.world.rules.activeKeystones).toEqual([]);
});
it.each([
  [844, 390, 2],
  [667, 375, 2],
  [1280, 720, 3],
])("frames %i x %i at scale %i", (width, height, scale) => {
  vi.stubGlobal("innerWidth", width);
  vi.stubGlobal("innerHeight", height);
  const c = new CameraController();
  c.resize();
  c.follow(0, 0, false, true);
  expect(c.right).toBe(Math.ceil(width / scale));
  expect(c.top).toBe(Math.ceil(height / scale));
  expect((-c.position.y * height) / c.top).toBeGreaterThan(
    Math.min(height * 0.16, 76) + 12,
  );
});
it.each([1280 / 720, 844 / 390, 2.4])(
  "extends the arena beyond the viewport at %f",
  (aspect) => {
    const width = Math.ceil(248 * aspect);
    const [left, right] = arenaSkirts(width);
    expect((left.x + left.w) * unit).toBe(-2 * unit);
    expect(right.x).toBe(16);
    expect(left.x * unit).toBeLessThan(7 * unit - width / 2);
    expect((right.x + right.w) * unit).toBeGreaterThan(7 * unit + width / 2);
  },
);
