import type { District } from "../campaign/Districts";
import { Pixels } from "./Pixels";
import type { Pose } from "./Sprites";

// Source bounds exclude the transparent gutters between the sixteen cells.
const cells = {
  idle: [100, 26, 140, 283],
  run1: [370, 34, 205, 272],
  run2: [702, 32, 177, 273],
  run3: [991, 34, 225, 272],
  jump: [27, 340, 262, 278],
  fall: [344, 339, 254, 267],
  back: [655, 335, 254, 293],
  stomp: [962, 393, 270, 218],
  mug: [38, 643, 232, 279],
  bean: [379, 696, 190, 186],
  golden_cup: [680, 675, 204, 204],
  sign: [942, 690, 304, 218],
  awning: [12, 990, 292, 246],
  crest: [371, 995, 196, 224],
  crates: [639, 984, 286, 234],
  plant: [1006, 958, 180, 285],
} as const;
export type Cell = keyof typeof cells;
const sheet = document.querySelector<HTMLImageElement>("#street-sprites")!;
export const facade = document.querySelector<HTMLImageElement>("#street-cafe")!;
export function ready() {
  return (
    sheet.complete &&
    facade.complete &&
    sheet.naturalWidth > 0 &&
    facade.naturalWidth > 0
  );
}
export function poseFrame(pose: Pose, phase: number): Cell {
  if (pose === "run") return (["run1", "run2", "run3", "run2"] as const)[phase];
  if (pose === "spin") return phase % 2 ? "back" : "jump";
  return pose;
}
export function artFrame(name: Cell) {
  const [x, y, w, h] = cells[name];
  const picture = new Pixels(w, h);
  picture.ctx.drawImage(sheet, x, y, w, h, 0, 0, w, h);
  return picture;
}
// Half-unit stone coping, staggered brick courses and a shaded brass run.
// Drawing at double resolution keeps each masonry joint a single texel.
export function masonry(
  width: number,
  height: number,
  d?: District,
  roof = false,
) {
  const w = width * 2,
    h = height * 2;
  const a = new Pixels(w, h);
  a.box(0, 0, w, h, "#503639");
  const bricks = [
    "#844c40",
    "#a55c46",
    "#905042",
    "#965548",
    "#754236",
    "#8e4c3d",
  ];
  for (let y = 18; y < h; y += 6) {
    for (let x = -((y / 6) % 2) * 8; x < w; x += 16) {
      const index = Math.abs(
        (x * 7 + y * y + Math.floor(x / 15)) % bricks.length,
      );
      a.box(x + 1, y, 15, 5, bricks[index]);
      a.box(x + 1, y, 14, 1, "#b2765a");
      a.box(x + 2, y + 4, 12, 1, "#693f38");
      a.box(x + 4 + index, y + 2, 3, 1, "#a6644b");
    }
  }
  for (let x = 0; x < w; x += 24) {
    a.box(x, 0, 23, 13, "#805448");
    a.box(x, 0, 23, 2, "#e9b884");
    a.box(x + 1, 2, 22, 5, "#aa725a");
    a.box(x + 1, 7, 22, 1, "#ffe0b0");
    a.box(x + 1, 8, 22, 4, "#c99575");
    a.box(x + 2, 12, 20, 1, "#926252");
  }
  a.box(0, 13, w, 4, "#472e2c");
  if (h > 42) {
    a.box(0, 32, w, 14, "#452926");
    const brass = [
      "#8a5031",
      "#ca9046",
      "#f7cf7b",
      "#d4a353",
      "#ae7238",
      "#82542d",
      "#67412b",
      "#945f33",
    ];
    brass.forEach((c, n) => a.box(0, 33 + n, w, 1, c));
    for (let x = 14; x < w; x += 83) {
      a.frame(x, 29, 10, 17, "#543326");
      brass.forEach((c, n) => a.box(x + 1, 31 + n * 1.5, 8, 2, c));
      a.box(x + 1, 31, 1, 11, "#f5cd7c");
    }
  }
  if (d) {
    a.ctx.globalCompositeOperation = "source-atop";
    a.ctx.globalAlpha = d.id >= 3 ? 0.63 : 0.28;
    a.box(0, 0, w, h, d.tile);
    a.ctx.globalAlpha = 1;
    a.ctx.globalCompositeOperation = "source-over";
    a.box(0, 0, w, 2, d.edge);
  }
  if (roof) {
    a.box(0, h - 5, w, 5, "#241b18");
    a.box(1, h - 4, w - 2, 2, d?.accent ?? "#79be88");
    for (let x = 6; x < w; x += 24) a.frame(x, h - 7, 5, 6, "#ffcf73");
  }
  a.box(0, 0, 1, h, "#463336");
  a.box(w - 1, 0, 1, h, "#463336");
  return a;
}

// Below pavement, the painted sidewalk must never read as a walkable bridge.
export function cellar() {
  const a = new Pixels(1, 192);
  a.box(0, 0, 1, 192, "#17141f");
  for (const [i, color] of [
    "#483237",
    "#382933",
    "#2c222c",
    "#221c28",
  ].entries())
    a.box(0, i * 7, 1, 7, color);
  return a;
}
