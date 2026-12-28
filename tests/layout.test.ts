import { readFileSync } from "node:fs";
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

it("uses Play and a Fullscreen toggle button on the Title Screen and triggers opening_lockout on Play", () => {
  const html = readFileSync("index.html", "utf8");
  expect(html).toContain('<button id="play">Play</button>');
  expect(html).toContain(
    '<button type="button" id="fullscreen" hidden>Fullscreen</button>',
  );
  expect(html).not.toContain('<input type="checkbox" id="fullscreen"');

  const gameUI = readFileSync("src/ui/GameUI.ts", "utf8");
  expect(gameUI).toContain('"Play"');
  expect(gameUI).toContain('"Play • Unranked"');
  expect(gameUI).not.toContain("1-1   Morning Rush");
  expect(gameUI).not.toContain(
    'state === "MAIN_MENU" &&\n        !this.save.seenCutscenes.includes("opening_lockout")',
  );
  expect(gameUI).not.toContain(
    'this.dialogue.play("opening_lockout");',
  );

  const settings = readFileSync("src/ui/Settings.ts", "utf8");
  expect(settings).toContain('"Exit Fullscreen"');
  expect(settings).toContain('"Fullscreen"');
});

it("provides Player Name inputs on Title Screen and Settings and renders ghost holder names", () => {
  const html = readFileSync("index.html", "utf8");
  expect(html).toContain('id="player-name"');
  expect(html).toContain('id="settings-player-name"');

  const ghostRenderer = readFileSync("src/rendering/GhostRenderer.ts", "utf8");
  expect(ghostRenderer).toContain("holderName?: string");
  expect(ghostRenderer).toContain('kind + " " + clean');

  const panel = readFileSync("src/ui/LeaderboardPanel.ts", "utf8");
  expect(panel).toContain("game.loadGhostNames");
  expect(panel).toContain('names.set("#1", top.playerName)');
  expect(panel).toContain('names.set("PB", save.displayName)');
});
