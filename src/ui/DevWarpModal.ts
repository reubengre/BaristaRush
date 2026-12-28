import { CampaignGraph, arenas } from "../campaign/CampaignGraph";
import { StageRegistry } from "../campaign/StageRegistry";
import { districts } from "../campaign/Districts";
import { seals } from "../entities/Boss";
import type { Game } from "../core/Game";
import type { LevelDefinition } from "../levels/LevelDefinition";
import { secretCodeListener } from "../input/SecretCodeListener";
import { nameplate } from "../rendering/GateScene";
import "./warp.css";

export class DevWarpModal {
  private dialog?: HTMLDialogElement;
  constructor(
    private game: Game,
    title: HTMLElement,
    private reset: () => void,
    signal: AbortSignal,
  ) {
    secretCodeListener(game, title, () => this.open(), signal);
    signal.addEventListener("abort", () => this.close(), { once: true });
  }
  private close() {
    if (!this.dialog) return;
    this.dialog.close();
    this.dialog.remove();
    this.dialog = undefined;
    this.game.setOverlay(false);
    this.reset();
  }
  private open() {
    if (this.dialog || this.game.overlay) return;
    const dialog = document.createElement("dialog");
    this.dialog = dialog;
    dialog.className = "warp";
    dialog.setAttribute("aria-labelledby", "warp-heading");
    dialog.innerHTML = `<header><h2 id="warp-heading">Playtest Warp Menu</h2><button aria-label="Close">×</button></header>
      <div class="warp-options">
        <label><input type="radio" name="intro" value="play" checked>Play Intro Cutscene</label>
        <label><input type="radio" name="intro" value="skip">Skip Cutscene</label>
        <label><input type="checkbox" name="reveal" checked>Final reveal</label>
        <label><input type="checkbox" name="test" checked>Test Mode (No Save / No Leaderboard)</label>
      </div>
      <div class="warp-grid"></div>
      <small>★ Secret stage · Turning off Test Mode saves separate local practice scores only.</small>`;
    const intro = dialog.querySelector<HTMLInputElement>('[value="play"]')!;
    const reveal = dialog.querySelector<HTMLInputElement>('[name="reveal"]')!;
    const test = dialog.querySelector<HTMLInputElement>('[name="test"]')!;
    dialog.onchange = () => {
      reveal.disabled = !intro.checked;
    };
    dialog.oncancel = (e) => {
      e.preventDefault();
      this.close();
    };
    dialog.querySelector("button")!.onclick = () => this.close();
    const grid = dialog.querySelector(".warp-grid")!;
    for (const district of districts) {
      const column = document.createElement("div");
      column.style.setProperty("--district", district.accent);
      column.innerHTML = `<h3>District ${district.id}</h3>`;
      const add = (
        code: string,
        label: string,
        destination: LevelDefinition,
      ) => {
        const button = document.createElement("button");
        button.innerHTML = `<b>${code}</b> ${label}`;
        button.onclick = () => {
          const options = {
            intro: intro.checked,
            reveal: intro.checked && reveal.checked,
            testMode: test.checked,
          };
          this.close();
          this.game.warp(destination, options);
        };
        column.append(button);
      };
      for (const node of CampaignGraph.filter(
        (n) => n.districtId === district.id,
      )) {
        const secret = node.stageNumber.endsWith("-4");
        add(
          node.stageNumber + (secret ? " ★" : ""),
          node.title,
          StageRegistry.get(node.id)!,
        );
      }
      const boss = district.id === 4 ? "joel" : seals[district.id - 1];
      add(
        boss === "joel" ? "Final Boss" : "Boss",
        nameplate(boss, this.game.revealed),
        arenas[boss],
      );
      grid.append(column);
    }
    document.body.append(dialog);
    this.game.setOverlay(true);
    dialog.showModal();
  }
}
