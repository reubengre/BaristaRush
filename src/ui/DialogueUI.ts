import { storyArt } from "./StoryArt";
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
    Joel: [pine, "#103530", "#ffba7a"],
    "???": [ink, pine, ink],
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
  if (key === "Joel")
    for (let x = 6; x < 26; x += 4)
      p.frame(x, 2 + Math.abs(16 - x) * 0.3, 5, 7, gold);
  if (key === "???") {
    p.oval(16, 15, 10, 10, ink);
    p.pattern(13, 10, ["xxxx", "   x", "   x", " xxx", " x", "  ", " x"], {
      x: gold,
    });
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
  replay = false;
  sequence(ids: readonly Scene[], done = () => {}) {
    const [first, ...rest] = ids;
    if (!first) return done();
    this.play(first, () => this.sequence(rest, done));
  }
  play(id: Scene, done = () => {}) {
    if (
      this.game.playtest
        ? !this.game.playtest.intro ||
          (!this.game.revealed &&
            (id === "finale_phase2_shift" || id === "finale_defeat"))
        : !this.replay && this.save.seenCutscenes.includes(id)
    ) {
      done();
      return;
    }
    const box = this.box,
      lines = scripts[id];
    let index = 0;
    this.game.setOverlay(true);
    box.dataset.scene = id;
    if (id === "opening_lockout") this.game.onCue?.("warning");
    if (id.endsWith("_outro")) this.game.onCue?.("smash");
    if (id === "finale_reveal") {
      if (!this.game.playtest) this.save.see(id);
      this.game.revealed = true;
    }

    this.finish = () => {
      box.close();
      this.game.setOverlay(false);
      if (!this.game.playtest) this.save.see(id);
      this.reset();
      done();
    };
    const show = () => {
      const [speaker, line] = lines[index];

      this.count = 0;
      this.text = line;
      box.innerHTML = `<div><b>${speaker}</b><p></p><button class="skip">Skip</button> ${index + 1}/${lines.length} · Next ▶</div>`;
      box.prepend(portrait(speaker));
      const art = storyArt(id, index);
      if (id === "finale_defeat")
        for (const member of [
          "Shon",
          "Kieran",
          "Damien",
          "Gwen",
          "Duy",
        ] as const)
          art.append(portrait(member));
      if (art.childElementCount) box.prepend(art);
      const hints: Partial<Record<Scene, string>> = {
        boss1_intro: "Rooftop Courtyard",
        boss2_intro: "Pressurized Foundry",
        boss3_intro: "Harbor Pier",
        finale_entry: "Sunken Reserve Cathedral",
        d1_intro: "Whipped Cream Shield · Double Espresso",
        d2_intro: "Cold Brew Dash · press Spin in midair",
        d3_intro: "Caramel Macchiato Bounce · lean into brass, then Jump",
        d4_intro: "Golden Reserve Overdrive · step on a gold pad",
      };
      const hint = hints[id];
      if (hint) {
        const small = document.createElement("small");
        small.textContent = hint;
        box.querySelector("p")!.after(small);
      }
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
