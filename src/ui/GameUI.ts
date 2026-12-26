import { LeaderboardPanel } from "./LeaderboardPanel";
import { DialogueUI } from "./DialogueUI";
import { credits } from "./EndingUI";
import { OverworldUI } from "./OverworldUI";
import { SaveManager } from "../storage/SaveManager";
import { StageRegistry } from "../campaign/StageRegistry";
import type { Game, State } from "../core/Game";
import { PixelHUD, logo } from "./PixelHUD";
import { morningRush } from "../levels/morningRush";
import { level } from "../levels/testLevel";
import { ResultsUI, time } from "./ResultsUI";
import { touchOverlay } from "./TouchOverlay";
function setupFullscreen(signal: AbortSignal) {
  if (!document.fullscreenEnabled) return;
  const toggle = document.querySelector<HTMLInputElement>("#fullscreen")!;
  const status = document.querySelector("#fullscreen-status")!;
  toggle.closest("label")!.hidden = false;
  const sync = () => {
    toggle.checked = !!document.fullscreenElement;
  };
  sync();
  document.addEventListener("fullscreenchange", sync, { signal });
  window.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Escape" &&
        !event.repeat &&
        document.fullscreenElement &&
        toggle.getClientRects().length
      ) {
        sync();
        toggle.click();
      }
    },
    { signal },
  );
  toggle.addEventListener(
    "change",
    async () => {
      status.textContent = "";
      try {
        if (toggle.checked) await document.documentElement.requestFullscreen();
        else await document.exitFullscreen();
      } catch {
        status.textContent = "The browser blocked the fullscreen change.";
      }
      sync();
    },
    { signal },
  );
}

export class GameUI {
  private dialogue: DialogueUI;
  private bar = document.createElement("div");
  private leaderboard: LeaderboardPanel;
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
    this.bar.className = "bossbar";
    document.body.append(this.bar);
    signal.addEventListener("abort", () => this.bar.remove());
    this.dialogue = new DialogueUI(game, this.save, reset, signal);
    this.leaderboard = new LeaderboardPanel(game, this.save);
    this.overworld = new OverworldUI(
      game,
      this.save,
      reset,
      signal,
      this.dialogue,
      this.leaderboard,
    );
    this.map.addEventListener("click", () => game.overworld(), { signal });
    setupFullscreen(signal);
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
  draw(game: Game, ms: number) {
    const { world, state } = game,
      b = world.boss;
    this.dialogue.draw(ms);
    this.bar.hidden = !b || state !== "PLAYING";
    if (b && !this.bar.hidden) {
      const hint =
        b.mode === "open"
          ? b.attack === "slam"
            ? "SPIN ▼"
            : "STOMP ▼"
          : b.mode === "stunned"
            ? "HIT"
            : b.attack.toUpperCase();
      const text =
        (game.overlay && b.spec.id === "joel"
          ? "Boiler King • ???"
          : b.spec.name) +
        " · P" +
        b.phase +
        " · " +
        (world.player.tier === 3 ? "◆ " : "") +
        "<br>" +
        "▰".repeat(b.hp) +
        "▱".repeat(b.spec.hp - b.hp) +
        " · " +
        hint;
      if (this.bar.innerHTML !== text) this.bar.innerHTML = text;
    }
    if (this.last !== state) {
      this.last = state;
      this.panel.hidden = state === "PLAYING" || state === "OVERWORLD";
      this.overworld.draw();
      if (state === "OVERWORLD") this.dialogue.play("opening");
      if (state === "LEVEL_COMPLETE" && b) {
        this.panel.hidden = true;
        this.pause.hidden = true;
        const id = b.spec.id;
        this.save.defeat(id);
        this.dialogue.play(`${id}Win`, () =>
          id === "joel" ? credits(game, this.save) : game.overworld(),
        );
        this.touch();
        return;
      }
      const campaign = StageRegistry.has(world.level.id);
      this.map.hidden = state !== "MAIN_MENU" && !campaign && !b;
      const menu = state === "MAIN_MENU",
        playing = state === "PLAYING",
        complete = state === "LEVEL_COMPLETE";
      const result = world.entities.result;
      this.pause.hidden = !playing;
      this.timer.hidden = !playing || campaign || !!b;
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
      if (complete && campaign && result)
        this.leaderboard.mount(
          document.querySelector("#results")!,
          world.level.id,
          result,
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
