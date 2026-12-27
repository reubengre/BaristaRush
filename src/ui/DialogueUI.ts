import { Pixels, ink, ivory, gold, jade, pine } from "../rendering/Pixels";
import type { Game } from "../core/Game";
import type { SaveManager } from "../storage/SaveManager";
import type { PortraitKey } from "../story/StoryTypes";
import { scripts, type Scene } from "../story/scripts";
import "./story.css";

function portrait(key: PortraitKey) {
  const p = new Pixels(32, 32);
  const [cloth, hair, face] = {
    Shon: [pine, "#cac4a7", "#da915c"],
    Kieran: ["#bf4927", "#773c26", "#ffcb91"],
    Damien: ["#334564", ink, "#b86543"],
    Gwen: ["#973962", "#422548", "#ffb780"],
    Duy: ["#29566b", ink, "#e69b62"],
    Joel: ["#982e25", "#602922", "#ffba7a"],
  }[key];
  p.box(0, 0, 32, 32, pine);
  p.oval(15, 16, 14, 14, jade);
  p.frame(5, 25, 22, 10, cloth);
  p.frame(8, 7, 16, 18, face);
  p.box(9, 9, 2, 13, "#ac5639");
  p.frame(6, 6, 20, key === "Gwen" ? 19 : 9, hair);
  p.box(10, 12, 13, 10, face);
  p.box(12, 22, 9, 2, face);
  for (const x of [12, 19]) {
    p.box(x, 14, 3, 4, ink);
    p.box(x, 14, 1, 1, ivory);
    if (key === "Duy" || key === "Joel")
      p.frame(
        x - 2,
        key === "Joel" ? 7 : 13,
        7,
        6,
        key === "Joel" ? gold : "#76cbd1",
      );
  }
  p.box(15, 20, 4, 1, ink);
  p.box(13, 26, 6, 2, gold);
  if (key === "Damien" || key === "Shon") {
    p.oval(16, 8, 10, 5, ink);
    p.oval(16, 8, 9, 4, key === "Shon" ? ivory : gold);
    p.frame(5, 9, 23, 3, cloth);
  }
  if (key === "Kieran") p.frame(6, 8, 20, 4, cloth);
  if (key === "Gwen") p.frame(4, 14, 5, 7, gold);
  return p.canvas;
}
export class DialogueUI {
  private box = document.createElement("dialog");
  private text = "";
  private count = 0;
  private advance = () => {};
  private finish = () => {};
  constructor(
    private game: Game,
    private save: SaveManager,
    private reset: () => void,
    signal: AbortSignal,
  ) {
    const box = this.box;
    box.className = "story";
    box.setAttribute("aria-label", "Story dialogue");
    document.body.append(box);
    signal.addEventListener("abort", () => box.remove());
    box.onclick = (e) =>
      (e.target as Element).closest(".skip") ? this.finish() : this.advance();
    box.oncancel = (e) => {
      e.preventDefault();
      this.finish();
    };
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          !game.overlay ||
          document.querySelector<HTMLDialogElement>("#settings")?.open
        )
          return;
        e.stopImmediatePropagation();
        if (!box.open) return;
        e.preventDefault();
        if (e.repeat) return;
        if (e.key === "Escape") this.finish();
        else if (e.key === "Enter" || e.code === "Space") this.advance();
      },
      { capture: true, signal },
    );
  }
  draw(ms: number) {
    if (!this.box.open) return;
    this.count += ms / 26;
    this.box.querySelector("p")!.textContent = this.text.slice(
      0,
      Math.floor(this.count),
    );
  }
  play(id: Scene, done = () => {}) {
    if (this.save.data.seenScenes.includes(id) && id !== "joelWin") {
      done();
      return;
    }
    const box = this.box,
      lines = scripts[id];
    let index = 0;
    this.game.setOverlay(true);
    this.finish = () => {
      box.close();
      this.game.setOverlay(false);
      this.save.see(id);
      this.reset();
      done();
    };
    const show = () => {
      const [speaker, line] = lines[index];
      this.count = 0;
      this.text = line;
      box.innerHTML = `<div><b>${speaker}</b><p></p><button class="skip">Skip</button> ${index + 1}/${lines.length} · Next ▶</div>`;
      box.prepend(portrait(speaker));
    };
    this.advance = () => {
      if (this.count < this.text.length) {
        this.count = this.text.length;
        this.draw(0);
      } else if (++index === lines.length) this.finish();
      else show();
    };
    show();
    box.showModal();
  }
}
