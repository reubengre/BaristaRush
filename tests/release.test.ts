import { it, expect, vi } from "vitest";
import { loadPreferences, savePreferences } from "../src/storage/Preferences";
import { AudioEngine } from "../src/audio/AudioEngine";
import { zone } from "../src/audio/Music";
import { Game } from "../src/core/Game";
import { Feel } from "../src/rendering/Feel";
import { arenas } from "../src/campaign/CampaignGraph";
import { StageRegistry } from "../src/campaign/StageRegistry";
import { RULESET_VERSION } from "../src/replay/ReplayTypes";
import { ReplayPlayer } from "../src/replay/ReplayPlayer";
import { scriptedRun } from "./scriptedRun";

it("loads legacy preferences independently of the v2 campaign and clamps bounded controls", () => {
  const data = new Map([
    ["barista:campaign:v1", "old campaign"],
    ["barista:settings", '{"music":-1,"sfx":105,"opacity":1,"mute":true}'],
  ]);
  const store = () => ({
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  });
  const p = loadPreferences(true, true, store);
  expect(p).toEqual({
    music: 0,
    sfx: 100,
    mute: true,
    opacity: 25,
    shake: true,
    reduced: true,
    touch: true,
  });
  p.music = 87;
  p.reduced = false;
  p.opacity = 60;
  savePreferences(p, store);
  expect(loadPreferences(true, false, store)).toEqual(p);
  expect(data.get("barista:campaign:v1")).toBe("old campaign");
});
it("defaults to OS motion preference and survives blocked storage and missing AudioContext", () => {
  const blocked = (): never => {
    throw Error("blocked");
  };
  const prefs = loadPreferences(true, false, blocked);
  expect(prefs.reduced).toBe(true);
  savePreferences(prefs, blocked);
  const engine = new AudioEngine(prefs);
  engine.unlock();
  engine.update(new Game());
  engine.play("jump");
  const feel = new Feel(prefs);
  feel.cue("hit", new Game().world);
  expect(feel.draw(vi.fn(), undefined)).toBe(0);
});
it("selects music from live state without changing simulation", () => {
  const g = new Game();
  expect(zone(g)).toBe("kiosk");
  g.restart(arenas.express);
  expect(zone(g)).toBe("boss");
  g.restart(arenas.joel);
  expect(zone(g)).toBe("joel");
  g.restart(StageRegistry.get("tide-market"));
  expect(zone(g)).toBe("docks");
  expect(zone(scriptedRun())).toBe("victory");
});
it("observes live jumps once and never emits from a ghost", () => {
  const g = new Game(),
    emit = vi.fn();
  g.onCue = emit;
  g.restart(StageRegistry.get("morning-rush-01"));
  g.input.down("space", "jump");
  g.frame(100);
  expect(emit.mock.calls).toEqual([["jump"]]);
  g.pause();
  g.frame(1000);
  expect(emit).toHaveBeenCalledTimes(1);
  expect(RULESET_VERSION).toBe("br-6.0");
  const replay = scriptedRun("secret").world.entities.result!.replay!;
  expect(new ReplayPlayer(replay).finish()).toMatchObject({
    tick: 1582,
    total: 84,
    exitType: "secret",
  });
  expect(emit).toHaveBeenCalledTimes(1);
});
