import { OverworldUI } from "./OverworldUI";
import { SaveManager } from "../storage/SaveManager";
import { StageRegistry } from "../campaign/StageRegistry";
import type { Game, State } from "../core/Game";
import { PixelHUD, logo } from "./PixelHUD";
import { morningRush } from "../levels/morningRush";
import { level } from "../levels/testLevel";
import { ResultsUI, time } from "./ResultsUI";
import { touchOverlay } from "./TouchOverlay";
export class GameUI {
  private save = new SaveManager();
  private map = document.querySelector<HTMLButtonElement>("#map")!;
  private overworld: OverworldUI;
  navigate = (action: import("../input/GamepadInput").MapAction) =>
    this.overworld.navigate(action);
  private panel = document.querySelector("main")!;
  private title = document.querySelector("h1")!;
  private play = document.querySelector<HTMLButtonElement>("#play")!;
  private restart = document.querySelector<HTMLButtonElement>("#restart")!;
  private timer = document.querySelector("time")!;
  debug = document.querySelector("pre")!;
  private last?: State;
  private hud = document.querySelector("aside")!;
  private pixels = new PixelHUD(this.hud);
  private menu = document.querySelector<HTMLButtonElement>("#menu")!;
  private pause = document.querySelector<HTMLButtonElement>("#pause")!;
  private results = new ResultsUI();
  private touch;
  private logo = this.title.innerHTML;
  private fps = 0;
  constructor(game: Game, reset: () => void, signal: AbortSignal) {
    document.documentElement.style.setProperty("--logo", "url(" + logo() + ")");
    this.overworld = new OverworldUI(game, this.save, reset, signal);
    this.map.addEventListener("click", () => game.overworld(), { signal });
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
        if (game.state === "MAIN_MENU")
          game.restart(morningRush, game.selectedKeys);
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
      this.panel.hidden = state === "PLAYING" || state === "OVERWORLD";
      this.overworld.draw();
      const campaign = StageRegistry.has(world.level.id);
      this.map.hidden = state !== "MAIN_MENU" && !campaign;
      const menu = state === "MAIN_MENU",
        playing = state === "PLAYING",
        complete = state === "LEVEL_COMPLETE";
      const result = world.entities.result;
      this.pause.hidden = !playing;
      this.timer.hidden = !playing || campaign;
      this.hud.hidden = !playing || !campaign;
      this.menu.hidden = menu;
      this.restart.hidden = menu || complete;
      this.play.textContent = menu
        ? this.save.data.activeKeystones.length
          ? "1-1 Morning Rush • Unranked"
          : "1-1   Morning Rush   ➜"
        : complete
          ? "Replay"
          : state === "PAUSED"
            ? "Resume"
            : world.entities.checkpoint
              ? "Respawn"
              : "Retry";
      this.title.classList.toggle("logo", menu);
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
        complete && campaign ? result : undefined,
        complete && campaign && result
          ? this.save.record(world.level.id, result)
          : false,
      );
    }
    this.touch();
    const { entities: e } = world;
    if (e.result) this.results.draw(e.result, ms);
    this.timer.textContent = time(world.tick);
    if (!this.hud.hidden) this.pixels.draw(world);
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
