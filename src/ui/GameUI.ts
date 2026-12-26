import type { Game, State } from "../core/Game";
import { physics } from "../config/physics";
import { morningRush } from "../levels/morningRush";
import { level } from "../levels/testLevel";
import { ResultsUI, time } from "./ResultsUI";
import { touchOverlay } from "./TouchOverlay";
export class GameUI {
  private panel = document.querySelector("main")!;
  private title = document.querySelector("h1")!;
  private play = document.querySelector<HTMLButtonElement>("#play")!;
  private restart = document.querySelector<HTMLButtonElement>("#restart")!;
  private timer = document.querySelector("time")!;
  debug = document.querySelector("pre")!;
  private last?: State;
  private hud = document.querySelector("aside")!;
  private slots = this.hud.querySelectorAll("i");
  private buff = this.hud.querySelector<HTMLElement>("#buff")!;
  private bar = this.hud.querySelector("progress")!;
  private menu = document.querySelector<HTMLButtonElement>("#menu")!;
  private pause = document.querySelector<HTMLButtonElement>("#pause")!;
  private results = new ResultsUI();
  private touch;
  private logo = this.title.innerHTML;
  private fps = 0;
  constructor(game: Game, reset: () => void, signal: AbortSignal) {
    this.touch = touchOverlay(game, signal);
    this.pause.addEventListener("click", () => game.pause(), { signal });
    this.menu.addEventListener("click", () => game.menu(), { signal });
    document.querySelector("#practice")!.addEventListener(
      "click",
      () => {
        game.restart(level);
        reset();
      },
      { signal },
    );
    this.play.addEventListener(
      "click",
      () => {
        if (game.state === "MAIN_MENU") game.restart(morningRush);
        else if (game.state === "DEAD") game.retry();
        else if (game.state === "LEVEL_COMPLETE") game.restart();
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
      const menu = state === "MAIN_MENU",
        playing = state === "PLAYING",
        complete = state === "LEVEL_COMPLETE";
      const result = world.entities.result;
      this.timer.hidden = this.pause.hidden = !playing;
      this.hud.hidden = !playing || world.level !== morningRush;
      this.menu.hidden = menu;
      this.restart.hidden = menu || complete;
      this.play.textContent = menu
        ? "1-1   Morning Rush   ➜"
        : complete
          ? "Replay"
          : state === "PAUSED"
            ? "Resume"
            : world.entities.checkpoint
              ? "Respawn"
              : "Retry";
      this.title.innerHTML = menu
        ? this.logo
        : complete
          ? world.level === level
            ? "Level complete!"
            : result?.exitType === "secret"
              ? "Secret Exit Found"
              : "Standard Clear"
          : state === "PAUSED"
            ? "Paused"
            : "Spilled!";
      for (const selector of ["#options", "section", "#tip"])
        document.querySelector<HTMLElement>(selector)!.hidden = !menu;
      this.results.show(
        world.level.id,
        world.level === morningRush ? result : undefined,
      );
    }
    this.touch();
    const { entities: e, player: p } = world;
    if (e.result) this.results.draw(e.result, ms);
    this.timer.textContent = time(world.tick);
    if (!this.hud.hidden) {
      const act =
        world.level.acts.filter((a) => p.position.x >= a.x).at(-1)?.act ?? 1;
      this.hud.firstElementChild!.textContent =
        "Act " +
        act +
        (e.checkpoint ? " ⚑" : "") +
        " • " +
        e.beans +
        " / 36 beans ";
      this.slots.forEach((cup, n) =>
        cup.classList.toggle("full", e.removed.has("cup-" + (n + 1))),
      );
      this.buff.textContent =
        p.tier === 3 ? " 🛡 Cream" : p.espresso ? " ⚡ Double" : "";
      this.bar.hidden = !p.espresso;
      this.bar.max = physics.espresso;
      this.bar.value = p.espresso;
    }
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
