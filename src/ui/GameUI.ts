import type { Game, State } from "../core/Game";
import { hz } from "../config/physics";
export class GameUI {
  private panel = document.querySelector("main")!;
  private title = document.querySelector("h1")!;
  private play = document.querySelector<HTMLButtonElement>("#play")!;
  private restart = document.querySelector<HTMLButtonElement>("#restart")!;
  private timer = document.querySelector("time")!;
  debug = document.querySelector("pre")!;
  private last?: State;
  private fps = 0;
  constructor(game: Game, reset: () => void, signal: AbortSignal) {
    this.play.addEventListener(
      "click",
      () => {
        if (game.state === "MAIN_MENU") game.restart();
        else game.resume();
        reset();
      },
      { signal },
    );
    this.restart.addEventListener(
      "click",
      () => {
        game.restart();
        reset();
      },
      { signal },
    );
  }
  draw({ world, state }: Game, ms: number) {
    if (this.last !== state) {
      this.last = state;
      this.panel.hidden = state === "PLAYING";
      this.timer.hidden = state === "MAIN_MENU";
      this.restart.hidden = state === "MAIN_MENU";
      this.play.hidden = state !== "MAIN_MENU" && state !== "PAUSED";
      if (state === "PAUSED") this.play.textContent = "Resume";
      if (state === "DEAD") this.title.textContent = "You fell!";
      if (state === "LEVEL_COMPLETE")
        this.title.textContent = "Level complete!";
      if (state === "PAUSED") this.title.textContent = "Paused";
    }
    const seconds = world.tick / hz;
    this.timer.textContent =
      Math.floor(seconds / 60) +
      ":" +
      ((Math.floor(seconds * 10) % 600) / 10).toFixed(1).padStart(4, "0");
    if (ms > 0) this.fps = this.fps * 0.9 + 100 / ms;
    if (!this.debug.hidden) {
      const p = world.player;
      this.debug.textContent = [
        Math.round(this.fps) + " FPS   tick " + world.tick,
        "pos " + p.position.x.toFixed(2) + " " + p.position.y.toFixed(2),
        "vel " + p.velocity.x.toFixed(2) + " " + p.velocity.y.toFixed(2),
        p.movement + " grounded=" + p.grounded,
      ].join("\n");
    }
  }
}
