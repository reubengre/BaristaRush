import { observe, type Cue } from "./Cues";
import { ReplayRecorder } from "../replay/ReplayRecorder";
import type { ReplayPlayer } from "../replay/ReplayPlayer";
import type { GhostKind } from "../replay/ReplayTypes";
import { StageRegistry } from "../campaign/StageRegistry";
import type { Keystone } from "../campaign/Keystones";
import { Player, World } from "../simulation/World";
import type { LevelDefinition } from "../levels/LevelDefinition";
import { level } from "../levels/testLevel";
import { Clock } from "./GameLoop";
import { InputManager } from "../input/InputManager";
const allowed = {
  BOOT: ["MAIN_MENU"],
  MAIN_MENU: ["LEVEL_LOADING", "OVERWORLD"],
  OVERWORLD: ["MAIN_MENU", "LEVEL_LOADING"],
  LEVEL_LOADING: ["PLAYING", "MAIN_MENU"],
  PLAYING: ["PAUSED", "DEAD", "LEVEL_COMPLETE", "LEVEL_LOADING"],
  PAUSED: ["PLAYING", "LEVEL_LOADING", "MAIN_MENU", "OVERWORLD"],
  DEAD: ["LEVEL_LOADING", "MAIN_MENU", "OVERWORLD"],
  LEVEL_COMPLETE: ["LEVEL_LOADING", "MAIN_MENU", "OVERWORLD"],
} as const;
export type State = keyof typeof allowed;
export class StateMachine {
  private current: State = "BOOT";
  get state() {
    return this.current;
  }
  transition(next: State) {
    const targets: readonly State[] = allowed[this.current];
    if (!targets.includes(next)) throw new Error(this.current + " -> " + next);
    this.current = next;
  }
}
export interface WarpOptions {
  intro: boolean;
  reveal: boolean;
  testMode: boolean;
}
export class Game {
  private warpOptions?: Readonly<WarpOptions>;
  private priorReveal = false;
  get playtest() {
    return this.warpOptions;
  }
  warp(destination: LevelDefinition, options: WarpOptions) {
    if (this.state !== "MAIN_MENU" && this.state !== "OVERWORLD") return;
    this.priorReveal = this.revealed;
    this.warpOptions = { ...options };
    this.setOverlay(false);
    this.restart(destination, []);
  }
  private leaveWarp() {
    if (!this.playtest) return;
    this.revealed = this.priorReveal;
    this.warpOptions = undefined;
  }
  onStart?: (world: World) => void;
  onPhaseTwo?: () => void;
  onCue?: (event: Cue) => void;
  uiClick(confirm: boolean) {
    this.onCue?.(confirm ? "confirm" : "click");
  }
  private recorder?: ReplayRecorder;
  ghosts = new Map<GhostKind, ReplayPlayer>();
  ghostNames = new Map<GhostKind, string>();
  loadGhosts?: (id: string) => Map<GhostKind, ReplayPlayer>;
  loadGhostNames?: (id: string) => Map<GhostKind, string>;
  revealed = false;
  overlay = false;
  setOverlay(open: boolean) {
    this.overlay = open;
    this.input.clear();
    this.world.player.buffer = 0;
  }
  selectedKeys: readonly Keystone[] = [];
  private machine = new StateMachine();
  get state() {
    return this.machine.state;
  }
  world = new World(level);
  input = new InputManager();
  clock = new Clock();
  alpha = 0;
  constructor() {
    this.machine.transition("MAIN_MENU");
  }
  overworld() {
    this.machine.transition("OVERWORLD");
    this.leaveWarp();
    this.input.clear();
  }
  menu() {
    this.machine.transition("MAIN_MENU");
    this.input.clear();
    this.leaveWarp();
    this.world = new World(level);
    this.ghosts.clear();
    this.ghostNames.clear();
    this.recorder = undefined;
    this.alpha = 0;
  }
  retry() {
    if (this.state !== "DEAD") return;
    const { checkpoint } = this.world.level;
    if (!checkpoint || !this.world.entities.checkpoint) {
      this.restart();
      return;
    }
    this.machine.transition("LEVEL_LOADING");
    this.world.player = new Player(checkpoint.spawn);
    this.input.clear();
    this.alpha = 0;
    this.machine.transition("PLAYING");
  }
  restart(
    selected?: LevelDefinition,
    keys: readonly Keystone[] = this.world.rules.activeKeystones,
  ) {
    this.machine.transition("LEVEL_LOADING");
    this.input.clear();
    this.world = new World(selected ?? this.world.source, keys);
    const id = this.world.level.id;
    if (this.playtest) this.revealed = this.priorReveal;
    this.recorder =
      !this.playtest && StageRegistry.has(id)
        ? new ReplayRecorder(id, this.world.rules.activeKeystones)
        : undefined;
    this.ghosts = (this.recorder && this.loadGhosts?.(id)) || new Map();
    this.ghostNames = (this.recorder && this.loadGhostNames?.(id)) || new Map();
    this.clock = new Clock();
    this.alpha = 0;
    this.machine.transition("PLAYING");
    this.onStart?.(this.world);
  }
  pause() {
    this.input.clear();
    if (this.state === "PLAYING") this.machine.transition("PAUSED");
  }
  resume() {
    if (this.state === "PAUSED") {
      this.input.clear();
      this.machine.transition("PLAYING");
    }
  }
  frame(ms: number) {
    if (this.overlay || this.state !== "PLAYING") return;
    this.alpha = this.clock.advance(ms, () => {
      if (this.overlay || this.state !== "PLAYING") return;
      const input = this.input.sample();
      this.recorder?.record(input);
      const report = this.onCue && observe(this.world, this.onCue);
      const b = this.world.boss,
        hp = b?.hp;
      const result = this.world.step(input);
      if (b?.spec.id === "joel" && hp === 5 && b.hp === 4) this.onPhaseTwo?.();
      report?.();
      for (const [kind, ghost] of this.ghosts)
        if (!ghost.step()) this.ghosts.delete(kind);
      const summary = this.world.entities.result;
      if (summary && this.playtest)
        this.world.entities.result = Object.freeze({
          ...summary,
          isRanked: false,
          playtest: true,
        });
      else if (summary && this.recorder)
        this.world.entities.result = Object.freeze({
          ...summary,
          replay: this.recorder.finish(),
        });
      if (result) {
        this.machine.transition(result);
        this.input.clear();
      }
    });
    if (this.state !== "PLAYING") this.alpha = 1;
  }
}
