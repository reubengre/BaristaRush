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
function panel(a: Pixels, x: number, y: number, w: number, h: number) {
  a.box(x + 2, y + 2, w, h, ink);
  a.frame(x, y, w, h, "#b76538");
  a.frame(x + 2, y + 2, w - 4, h - 4, cocoa);
  a.box(x + 2, y + 1, w - 4, 1, gold);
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
  private art = new Pixels(400, 52);
  private player?: World["player"];
  private previous = 0;
  private until = 0;
  private chain = 0;
  constructor(private host: HTMLElement) {
    host.append(this.art.canvas);
  }
  draw(w: World) {
    const { entities: e, tick, player: p } = w;
    const a = this.art;
    const width = Math.max(
      350,
      Math.floor(innerWidth / Math.max(1, Math.round(innerWidth / 440))),
    );
    if (a.w !== width) a.canvas.width = a.w = width;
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
    panel(a, 5, 5, 126, 37);
    const palette = { r: coral, w: ivory, b: "#b52c35", k: ink };
    for (let i = 0; i < 3; i++) {
      const filled = i === 0 || (i === 1 && p.tier === 3) || p.espresso > 0;
      a.pattern(
        11 + 14 * i,
        11,
        [
          ".kkk..kkk.",
          "kwwwkkrrrk",
          "kwrrrrrrrk",
          "krrrrrrrbk",
          ".krrrrrbk.",
          "..krrrbk..",
          "...krbk...",
          "....kk....",
        ],
        filled ? palette : { r: "#815048", w: "#a56750", b: "#5e3839", k: ink },
      );
    }
    a.pattern(
      53,
      9,
      [
        "...yyyyy...",
        "yyygggggyyy",
        "yggghgggggy",
        "yggghgggggy",
        "yghhhhhhhgy",
        "yggghgggggy",
        ".ygghggggy.",
        ".ygggggggy.",
        "..ygggggy..",
        "...ygggy...",
        "....yyy....",
      ],
      {
        y: gold,
        g: p.tier === 3 ? jade : pine,
        h: p.tier === 3 ? ivory : "#52b88a",
      },
    );
    for (let i = 0; i < 3; i++) {
      const x = 73 + i * 17;
      a.frame(x, 10, 14, 12, ink, "#d38a4a");
      if (e.removed.has("cup-" + (i + 1)))
        a.pattern(
          x + 2,
          12,
          [
            "....y....",
            "...yyy...",
            "yyyyyyyyy",
            ".yyyyyyy.",
            "..yyyyy..",
            "..yyyyy..",
            ".yyy.yyy.",
            ".y.....y.",
          ],
          { y: gold },
        );
    }
    a.oval(16, 31, 5, 5, ink);
    a.oval(16, 31, 4, 4, gold);
    for (let j = -3; j <= 3; j++) a.box(15 - j * 0.5, 31 + j, 2, 1, cocoa);
    label(
      a,
      26,
      28,
      "BEANS " + String(e.beans).padStart(2, "0") + "/36",
      ivory,
    );
    if (p.espresso) {
      a.box(96, 29, 27, 5, ink);
      a.box(97, 30, (25 * p.espresso) / physics.espresso, 3, gold);
    } else if (p.tier === 3) label(a, 98, 28, "SAFE", jade);
    const center = Math.floor(width / 2);
    panel(a, center - 26, 5, 52, 19);
    label(a, center - 17, 11, "ACT " + act, e.checkpoint ? jade : gold);
    const x = width - 124;
    panel(a, x, 5, 92, 37);
    label(a, x + 6, 12, "SCORE", gold);
    label(a, x + 49, 12, String(points).padStart(6, "0"), ivory);
    label(a, x + 6, 27, "TIME", gold);
    label(a, x + 37, 27, time(tick), ivory);
    const cx = center - 39;
    panel(a, cx, 27, 78, 20);
    label(a, cx + 10, 31, "COMBO x" + Math.max(1, this.chain), ivory);
    a.box(cx + 6, 39, 66, 4, ink);
    a.box(cx + 7, 40, (64 * Math.max(0, this.until - tick)) / 120, 2, jade);
    this.host.setAttribute(
      "aria-label",
      `Act ${act}, ${e.beans}/36 beans, ${e.cups} cups, score ${points}, time ${time(tick)}, combo x${Math.max(1, this.chain)}`,
    );
  }
}
