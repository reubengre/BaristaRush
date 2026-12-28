import { artFrame, ready } from "../rendering/StreetApproach";
import type { World } from "../simulation/World";
import { physics } from "../config/physics";
import {
  Pixels,
  label,
  ink,
  gold,
  ivory,
  jade,
  pine,
} from "../rendering/Pixels";
import { time } from "./ResultsUI";

const coral = "#ff5041",
  cocoa = "#502c28";
// Cache the pixel font, not whole strings. The timer changes every tick.
// Draw the outline layer first so neighboring letters never cover each other.
const glyphs = new Map<string, Pixels>();
function outlined(
  a: Pixels,
  x: number,
  y: number,
  word: string,
  color: string,
) {
  for (const layer of [ink, color]) {
    let left = x;
    for (const char of word) {
      const key = layer + char;
      let glyph = glyphs.get(key);
      if (!glyph) {
        glyph = new Pixels(14, 18);
        if (layer === ink) {
          for (let j = 0; j <= 4; j++)
            for (let i = 0; i <= 4; i++) label(glyph, i, j, char, ink, 2);
        } else {
          label(glyph, 3, 2, char, color, 2);
          label(glyph, 2, 2, char, color, 2);
        }
        glyphs.set(key, glyph);
      }
      a.ctx.drawImage(glyph.canvas, left - 2, y - 2);
      left += 12;
    }
  }
}
export function logo() {
  const a = new Pixels(144, 53);
  for (const [word, x, y, size, color] of [
    ["BARISTA", 10, 2, 3, ivory],
    ["RUSH", 38, 28, 3, gold],
  ] as const) {
    for (let dy = -1; dy < 4; dy++)
      for (let dx = -1; dx <= 1; dx++)
        label(a, x + dx, y + dy, word, ink, size);
    label(a, x, y + 1, word, "#b14c2e", size);
    label(a, x, y, word, color, size);
  }
  return a.canvas.toDataURL();
}

export class PixelHUD {
  private art = new Pixels(800, 116);
  private crest?: Pixels;
  private player?: World["player"];
  private previous = 0;
  private until = 0;
  private chain = 0;
  constructor(private host: HTMLElement) {
    host.append(this.art.canvas);
  }
  private lastTick = -1;
  draw(w: World) {
    const { entities: e, tick, player: p } = w;
    const a = this.art;
    const width = Math.max(
      680,
      Math.min(1050, Math.round((innerWidth / innerHeight) * 465)),
    );
    if (
      this.lastTick === tick &&
      this.player === p &&
      a.w === width &&
      this.crest
    )
      return;
    this.lastTick = tick;
    if (a.w !== width) {
      a.canvas.width = a.w = width;
      a.ctx.imageSmoothingEnabled = false;
    }
    a.ctx.clearRect(0, 0, a.w, a.h);
    const act =
      w.level.acts.filter((b) => b.x <= p.position.x).at(-1)?.act ?? 1;
    const points = e.beans + 10 * e.cups + e.stomps;
    // Display-only streak. It never feeds the score or the simulation.
    const count = e.beans + e.cups + e.stomps;
    if (this.player !== p) {
      this.previous = tick > 1 ? count : 0;
      this.until = 0;
      this.chain = 0;
      this.player = p;
    }
    if (tick >= this.until) this.chain = 0;
    if (count > this.previous) {
      this.chain += count - this.previous;
      this.until = tick + 120;
    }
    this.previous = count;
    if (ready()) {
      this.crest ??= artFrame("crest");
      a.ctx.drawImage(this.crest.canvas, 16, 17, 58, 66);
    }

    for (let i = 0; i < 5; i++) {
      const x = 82 + i * 22;
      const hearts = [
        ".kkk..kkk.",
        "kwwwkkwwwk",
        "kwrrrrrrwk",
        "kwrwrrrrwk",
        "kwrrrrrbwk",
        ".kwrrrbwk.",
        "..kwrbwk..",
        "...kwwk...",
        "....kk....",
      ];
      const palette: Record<string, string> = {
        k: ink,
        w: ivory,
        r: coral,
        b: "#a82c32",
      };
      hearts.forEach((row, j) =>
        [...row].forEach((c, n) => {
          if (palette[c]) a.box(x + n * 2, 21 + j * 2, 2, 2, palette[c]);
        }),
      );
    }
    outlined(a, 82, 46, "BEANS", gold);
    outlined(
      a,
      147,
      46,
      String(e.beans).padStart(2, "0") + "/" + (w.level.totalBeans ?? 36),
      "#fffdf5",
    );
    for (let i = 0; i < 3; i++) {
      const left = 82 + i * 34;
      const earned = w.level.collectibles.some(
        (b) =>
          b.kind === "golden_cup" && b.act === i + 1 && e.removed.has(b.id),
      );
      a.frame(left, 65, 28, 21, earned ? pine : cocoa);
      const brass = earned ? gold : "#c5976b";
      a.frame(left + 5, 69, 18, 7, cocoa, brass);
      a.oval(left + 13, 74, 5, 4, brass);
      a.box(left + 8, 68, 11, 6, brass);
      a.box(left + 7, 68, 13, 2, earned ? ivory : "#e8c99a");
      a.box(left + 12, 77, 3, 4, brass);
      a.box(left + 9, 80, 9, 2, brass);
      if (earned) a.box(left + 10, 70, 2, 5, ivory);
    }
    if (e.cold)
      outlined(
        a,
        195,
        68,
        p.overdrive
          ? "GOLD " + Math.ceil(p.overdrive / 60)
          : p.wall
            ? "JUMP"
            : p.dashed
              ? "DASH -"
              : "DASH +",
        p.overdrive ? gold : "#81ffea",
      );
    if (p.espresso) {
      outlined(a, 203, 23, "RUSH", gold);
      a.frame(201, 41, 54, 7, cocoa);
      a.box(203, 43, (50 * p.espresso) / physics.espresso, 3, gold);
    } else if (p.tier === 3) outlined(a, 203, 23, "SAFE", jade);
    const name = w.level.acts[act - 1].name.toUpperCase().replace("É", "E");
    a.frame(14, 88, 12 * (7 + name.length) + 14, 24, "#183934ed", ink);
    outlined(
      a,
      20,
      93,
      "ACT " + act + ": " + name,
      e.checkpoint ? jade : "#fffdf5",
    );
    const x = width - 174;
    outlined(a, x, 21, "SCORE:", gold);
    outlined(a, x + 80, 21, String(points).padStart(5, "0"), "#fffdf5");
    outlined(a, x, 45, "TIME:", gold);
    outlined(a, x + 63, 45, time(tick), "#fffdf5");
    outlined(a, x + 52, 70, "COMBO x" + Math.max(1, this.chain), gold);
    a.frame(x + 45, 90, 100, 14, ivory);
    a.frame(x + 47, 92, 96, 10, "#51464a");
    a.box(x + 49, 94, (92 * Math.max(0, this.until - tick)) / 120, 6, gold);
    this.host.setAttribute(
      "aria-label",
      `Act ${act}, ${e.beans}/${w.level.totalBeans ?? 36} beans, ${e.cups} cups, score ${points}, time ${time(tick)}, combo x${Math.max(1, this.chain)}`,
    );
  }
}
