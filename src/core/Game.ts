import { Player, World } from "../simulation/World";
import type { LevelDefinition } from "../levels/LevelDefinition";
import { level } from "../levels/testLevel";
import { Clock } from "./GameLoop";
import { InputManager } from "../input/InputManager";
const allowed = {
  BOOT: ["MAIN_MENU"],
  MAIN_MENU: ["LEVEL_LOADING"],
  LEVEL_LOADING: ["PLAYING", "MAIN_MENU"],
  PLAYING: ["PAUSED", "DEAD", "LEVEL_COMPLETE", "LEVEL_LOADING"],
  PAUSED: ["PLAYING", "LEVEL_LOADING", "MAIN_MENU"],
  DEAD: ["LEVEL_LOADING", "MAIN_MENU"],
  LEVEL_COMPLETE: ["LEVEL_LOADING", "MAIN_MENU"],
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
export class Game {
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
  menu() {
    this.machine.transition("MAIN_MENU");
    this.input.clear();
    this.world = new World(level);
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
  restart(selected: LevelDefinition = this.world.level) {
    this.machine.transition("LEVEL_LOADING");
    this.input.clear();
    this.world = new World(selected);
    this.clock = new Clock();
    this.alpha = 0;
    this.machine.transition("PLAYING");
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
    if (this.state !== "PLAYING") return;
    this.alpha = this.clock.advance(ms, () => {
      if (this.state !== "PLAYING") return;
      const result = this.world.step(this.input.sample());
      if (result) {
        this.machine.transition(result);
        this.input.clear();
      }
    });
    if (this.state !== "PLAYING") this.alpha = 1;
  }
}
