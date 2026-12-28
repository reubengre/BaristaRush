import type { Attack } from "../entities/Boss";
import { nameplate } from "../rendering/GateScene";
import { entryScenes, outros } from "../story/scripts";
import { CampaignGraph } from "../campaign/CampaignGraph";
import { DevWarpModal } from "./DevWarpModal";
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
const attacks: Partial<Record<Attack, string>> = {
  clap: "Twin-Tail Clap",
  stars: "Crown Star Volley",
  flood: "Rising Decaf Floor Flood",
  geysers: "Steam Geysers",
  crash: "Overheat Crash",
  jets: "Steam Jets",
  valves: "Falling Valves",
  cups: "Cup Volley",
  sweep: "Ground Sweep",
  claw: "Chain Claw",
};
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
  private nameRow = document.querySelector<HTMLElement>("#player-name-row");
  private nameInput = document.querySelector<HTMLInputElement>("#player-name");
  private settingsNameInput = document.querySelector<HTMLInputElement>(
    "#settings-player-name",
  );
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
    game.revealed = this.save.revealSeen;
    new DevWarpModal(game, this.title, reset, signal);
    this.dialogue = new DialogueUI(game, this.save, reset, signal);
    game.onStart = (w) => {
      const node = CampaignGraph.find((s) => s.id === w.level.id);
      if (node && !game.playtest) this.save.enter(node.districtId);
      const scenes = entryScenes(w.level.id, w.boss?.spec.id).filter(
        (id) =>
          id !== "opening_lockout" ||
          !this.save.seenCutscenes.includes(id) ||
          (this.dialogue.replay && node?.stageNumber === "1-1"),
      );
      if (game.playtest) {
        const options = game.playtest;
        this.dialogue.sequence(
          scenes.filter((id) =>
            id === "finale_reveal"
              ? options.reveal
              : options.intro && id !== "opening_lockout",
          ),
        );
      } else this.dialogue.sequence(scenes);
    };
    game.onPhaseTwo = () => this.dialogue.play("finale_phase2_shift");
    this.leaderboard = new LeaderboardPanel(game, this.save);
    this.overworld = new OverworldUI(
      game,
      this.save,
      reset,
      signal,
      this.dialogue,
      this.leaderboard,
    );
    this.map.addEventListener(
      "click",
      () => {
        if (game.state !== "PLAYING") game.overworld();
      },
      { signal },
    );

    const syncName = (value: string) => {
      if (this.nameInput) this.nameInput.value = value;
      if (this.settingsNameInput) this.settingsNameInput.value = value;
    };
    syncName(this.save.playerName);
    for (const input of [this.nameInput, this.settingsNameInput]) {
      if (!input) continue;
      input.addEventListener("keydown", (e) => e.stopPropagation(), { signal });
      input.addEventListener(
        "change",
        () => syncName(this.save.setPlayerName(input.value)),
        { signal },
      );
    }
    this.touch = touchOverlay(game, signal);
    this.pause.addEventListener("click", () => game.pause(), { signal });
    this.menu.addEventListener(
      "click",
      () => {
        if (game.state !== "PLAYING") game.menu();
      },
      { signal },
    );
    document.querySelector("#practice")!.addEventListener(
      "click",
      () => {
        game.restart(level, []);
        reset();
      },
      { signal },
    );
    this.play.addEventListener(
      "click",
      () => {
        if (game.state === "MAIN_MENU") {
          const saved = this.save.setPlayerName(
            this.nameInput?.value || this.save.playerName,
          );
          syncName(saved);
          game.restart(morningRush, game.selectedKeys);
        }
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
          ? b.spec.id === "siren"
            ? "LAND ▼"
            : b.spec.id === "express"
              ? "DASH → VALVE"
              : b.spec.id === "crate" || b.phase === 2
                ? "STOMP CRATE"
                : "SPIN ▼ CLASP"
          : b.mode === "stunned"
            ? "HIT"
            : b.windup
              ? "VALVE " + (b.duration - b.ticks)
              : b.attack === "mirror"
                ? "PARRY " + (b.index + 1) + "/4"
                : (attacks[b.attack] ?? b.attack).toUpperCase();
      const text =
        nameplate(b.spec.id, game.revealed) +
        " · P" +
        b.phase +
        (world.player.tier === 3 || world.player.reserveShield ? " ◆" : "") +
        (world.player.overdrive
          ? " GOLD " + Math.ceil(world.player.overdrive / 60)
          : "") +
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
      if (state === "LEVEL_COMPLETE" && b) {
        this.panel.hidden = true;
        this.pause.hidden = true;
        const id = b.spec.id;
        if (!game.playtest) this.save.defeat(id);
        this.dialogue.play(outros[id], () =>
          id === "joel" && !game.playtest
            ? credits(game, this.save)
            : game.overworld(),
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
      document.querySelector<HTMLElement>("#settings-open")!.hidden =
        !menu && state !== "PAUSED";
      document.body.dataset.screen = state;
      this.panel.scrollTop = 0;
      this.restart.hidden = menu || complete;
      this.play.textContent = menu
        ? this.save.data.activeKeystones.length
          ? "Play • Unranked"
          : "Play"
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
      if (this.nameRow) this.nameRow.hidden = !menu;
      for (const selector of ["#options", "section", "#tip"])
        document.querySelector<HTMLElement>(selector)!.hidden = !menu;
      this.results.show(
        world.level.id,
        complete && campaign ? result : undefined,
        complete && campaign && result && !game.playtest
          ? this.save.record(world.level.id, result)
          : false,
        game.playtest,
      );
      if (complete && campaign && result && !game.playtest)
        this.leaderboard.mount(
          document.querySelector("#results")!,
          world.level.id,
          result,
        );
    }
    this.touch();
    const { entities: e } = world;
    if (e.result) this.results.draw(e.result, ms);
    if (!this.timer.hidden) this.timer.textContent = time(world.tick);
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
