import { it, expect, vi } from "vitest";
import { secretCodeListener } from "../src/input/SecretCodeListener";
import { SaveManager } from "../src/storage/SaveManager";
import { StageRegistry } from "../src/campaign/StageRegistry";
import { arenas } from "../src/campaign/CampaignGraph";
import { createHash } from "node:crypto";
import { Game } from "../src/core/Game";
import { LocalScores } from "../src/storage/LocalScores";
import { TouchInput } from "../src/input/TouchInput";
import { GamepadInput } from "../src/input/GamepadInput";
import { InputManager } from "../src/input/InputManager";

it("persists strict improvements independently for both exits", () => {
  const data = new Map<string, string>();
  const get = () => ({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
  expect(new LocalScores(get).submit("rush", "standard", 30)).toBe(true);
  const next = new LocalScores(get);
  expect(next.submit("rush", "standard", 30)).toBe(false);
  expect(next.submit("rush", "standard", 35)).toBe(true);
  expect(next.submit("rush", "secret", 1)).toBe(true);
});
it("falls back to session records if storage is denied", () => {
  const scores = new LocalScores(() => {
    throw Error("denied");
  });
  expect(scores.submit("rush", "secret", 70)).toBe(true);
  expect(scores.submit("rush", "secret", 60)).toBe(false);
});
it("separates touch pointers, cancellation, held actions and short taps", () => {
  const input = new InputManager(),
    touch = new TouchInput(input);
  touch.press(1, "left");
  touch.press(2, "jump");
  touch.press(3, "spin");
  touch.cancel(3);
  expect(input.sample()).toMatchObject({ move: -1, jump: true, spin: false });
  touch.release(1);
  expect(input.sample()).toMatchObject({ move: 0, jump: false, held: true });
  touch.release(2);
  touch.press(4, "jump");
  touch.release(4);
  expect(input.sample()).toMatchObject({ jump: true, held: false });
});
it("maps gamepad deadzone, held buttons, disconnect, pause and restart", () => {
  const g = new Game(),
    pad = new GamepadInput();
  function poll(x: number, ...keys: number[]) {
    pad.poll(
      g,
      {
        axes: [x, 0],
        buttons: Array.from({ length: 16 }, (_, n) => ({
          pressed: keys.includes(n),
        })),
      },
      () => {},
    );
  }
  poll(0.24, 9);
  expect(g.state).toBe("PLAYING");
  expect(g.input.sample().move).toBe(0);
  poll(-0.26, 0);
  expect(g.input.sample()).toMatchObject({
    move: -1,
    sprint: true,
    jump: true,
  });
  poll(-0.26, 0);
  expect(g.input.sample().jump).toBe(false);
  poll(0, 15, 1, 13);
  expect(g.input.sample()).toMatchObject({ move: 1, spin: true, stomp: true });
  poll(0, 9);
  poll(0, 9);
  expect(g.state).toBe("PAUSED");
  poll(0, 0);
  poll(0, 9, 0);
  poll(0, 0);
  expect(g.input.sample().jump).toBe(false);
  poll(0, 3);
  pad.poll(g, undefined, () => {});
  expect(g.input.sample()).toEqual(new InputManager().sample());
  g.frame(100);
  poll(0, 8);
  expect(g.world.tick).toBe(0);
});
it("opens the map via Back and consumes gamepad navigation edges once", () => {
  const game = new Game(),
    pad = new GamepadInput();
  const actions: string[] = [];
  for (const key of [8, 15, 15, 0, 1]) {
    pad.poll(
      game,
      {
        axes: [],
        buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === key })),
      },
      () => {},
      (a) => actions.push(a),
    );
  }
  expect(game.state).toBe("OVERWORLD");
  expect(actions).toEqual(["next", "launch", "menu"]);
});
it("runs at full speed with a single touch pointer", () => {
  const game = new Game();
  game.restart();
  const touch = new TouchInput(game.input);
  touch.press(1, "right");
  for (let n = 0; n < 16; n++) game.frame(1000 / 60);
  expect(game.world.player.velocity.x).toBe(8);
  touch.release(1);
  expect(game.input.sample().move).toBe(0);
});

it("only an exact menu sequence or seven rapid touch taps requests a warp", async () => {
  const target = new EventTarget(),
    title = new EventTarget(),
    controller = new AbortController();
  const game = new Game(),
    open = vi.fn();
  vi.stubGlobal("window", target);
  vi.stubGlobal("document", { querySelector: () => null });
  const type = (keys: string) => {
    for (const key of keys)
      target.dispatchEvent(Object.assign(new Event("keydown"), { key }));
  };
  const code = "BEANS27";
  try {
    secretCodeListener(game, title as HTMLElement, open, controller.signal, {
      length: code.length,
      digest: createHash("sha256").update(code).digest("hex"),
    });
    type("BEANS28");
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(open).not.toHaveBeenCalled();
    type(code);
    await vi.waitFor(() => expect(open).toHaveBeenCalledTimes(1));
    game.overworld();
    type(code.toLowerCase());
    await vi.waitFor(() => expect(open).toHaveBeenCalledTimes(2));
    game.restart();
    type(code);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(open).toHaveBeenCalledTimes(2);
    game.pause();
    game.menu();
    const tap = () =>
      title.dispatchEvent(
        Object.assign(new Event("click"), {
          pointerType: "touch",
        }),
      );
    for (let i = 0; i < 6; i++) tap();
    expect(open).toHaveBeenCalledTimes(2);
    tap();
    expect(open).toHaveBeenCalledTimes(3);
  } finally {
    controller.abort();
    vi.unstubAllGlobals();
  }
});
it("isolates a warp across retries, completion, and a return to campaign play", () => {
  const store = { getItem: () => null, setItem: vi.fn() };
  const save = new SaveManager(() => store);
  const before = structuredClone(save.data);
  const game = new Game(),
    level = StageRegistry.get("reserve-summit")!;
  game.loadGhosts = vi.fn(() => new Map());
  const options = { intro: false, reveal: false, testMode: true };
  game.warp(level, options);
  game.restart();
  expect(game.playtest).toEqual(options);
  expect(game.loadGhosts).not.toHaveBeenCalled();
  const p = game.world.player;
  p.position = { x: level.goal.x + 0.5, y: 0 };
  game.frame(1000 / 60);
  expect(game.state).toBe("LEVEL_COMPLETE");
  const result = game.world.entities.result!;
  expect(result.isRanked).toBe(false);
  expect(result.replay).toBeUndefined();
  expect(save.record(level.id, result)).toBe(false);
  expect(save.data).toEqual(before);
  expect(store.setItem).not.toHaveBeenCalled();
  game.overworld();
  game.warp(arenas.joel, { ...options, intro: true, reveal: true });
  game.revealed = true;
  game.pause();
  game.overworld();
  expect(game.playtest).toBeUndefined();
  expect(game.revealed).toBe(false);
  game.restart(StageRegistry.get("morning-rush-01"));
  expect(game.loadGhosts).toHaveBeenCalledOnce();
});
