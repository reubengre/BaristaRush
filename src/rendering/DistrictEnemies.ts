import type { Enemy } from "../levels/LevelDefinition";
import { Pixels, ink, ivory, gold } from "./Pixels";

// Frames face left. The bottom row sits on the patrol surface.
export function districtEnemy(
  kind: Exclude<Enemy["type"], "mug">,
  frame: number,
  charged: boolean,
) {
  const a = new Pixels(40, 40);
  const bob = [0, 1, 0, -1][frame];
  const copper = "#bd582e",
    shine = "#ffdb83",
    shadow = "#622e2a",
    steel = "#40526c";
  function eye(x: number, y: number) {
    a.frame(x, y, 13, 7, ink);
    a.box(x + 1, y + 2, 10, 3, "#ef4129");
    a.box(x + 2, y + 2, 5, 3, ivory);
    a.box(x + 7, y + 1, 4, 1, gold);
    a.box(x + 1, y + 1, 4, 2, ink);
  }
  function disc(x: number, y: number, r: number, c: string) {
    a.oval(x, y, r, r, ink);
    a.oval(x, y, r - 1, r - 1, c);
  }
  if (kind === "boiler") {
    // Riveted copper tank, pressure dial and a coal-fired drive wheel.
    for (const x of [13, 26]) {
      disc(x, 33, 5, steel);
      disc(x, 33, 3, gold);
      a.box(x + [0, 2, 0, -2][frame], 33 + [2, 0, -2, 0][frame], 2, 2, shadow);
    }
    for (let i = 0; i < 3; i++) {
      const y = 10 - ((frame * 2 + i * 4) % 10);
      a.oval(27 + i * 2, y, 2 + i, 1 + i, charged ? shine : "#ffeac9");
    }
    a.frame(23, 9, 8, 12, copper);
    a.frame(21, 8, 12, 4, gold);
    a.oval(17, 18, 9, 8, copper);
    a.box(13, 12, 6, 2, shine);
    a.frame(7, 16, 25, 16, copper);
    a.box(8, 17, 3, 13, "#ff9452");
    a.box(26, 17, 5, 14, shadow);
    for (const y of [15, 28]) {
      a.frame(5, y, 29, 5, gold);
      for (const x of [8, 16, 24, 30]) a.box(x, y + 1, 2, 2, shadow);
    }
    eye(6, 20);
    disc(25, 23, 6, shine);
    disc(25, 23, 4, charged ? "#ff512c" : ivory);
    for (let i = 0; i < 4; i++)
      a.box(25 + (charged ? i : -i), 23 - i, 2, 2, ink);
  } else if (kind === "crab") {
    // Cold-brew crab with articulated coral pincers and a blue shell.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = 19 + side * (5 + i * 4),
          lift = (i % 2 ? 1 : -1) * bob * side;
        a.frame(x - 2, 29, 5, 8 + lift, "#eb6335");
        a.box(x - 1 + side, 36 + lift, 4, 2, gold);
      }
      const x = 19 + side * 15,
        y = 22 + side * bob * 2;
      a.box(x - 1, y, 4, 8, "#ce422a");
      a.oval(x, y, 4, 5, "#f0542b");
      a.box(x - 3, y - 6, 3, 5, "#ff9260");
      a.box(x + 2, y - 7, 2, 5, "#ffbb72");
      a.box(x, y - 5, 2, 4, ink);
    }
    a.oval(19, 25, 12, 9, "#144063");
    a.oval(19, 23, 11, 7, "#1287a0");
    a.box(12, 19, 14, 3, "#63eee1");
    for (const x of [13, 23]) {
      a.frame(x - 1, 12 + bob, 4, 10, "#238f94");
      disc(x, 13 + bob, 5, "#e6fff2");
      a.box(x - 3, 12 + bob, 4, 5, ink);
      a.box(x - 2, 13 + bob, 1, 1, ivory);
    }
    a.frame(11, 25, 14, 5, ink);
    for (let i = 0; i < 3; i++) a.box(13 + i * 4, 26, 2, 2, ivory);
    a.box(16, 31, 8, 2, "#59cfc9");
  } else {
    // Emerald sentry with a winding crown and folding gilded wings.
    const y = 21 + bob;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = side < 0 ? 2 + i * 2 : 26;
        a.frame(x, y - 7 + i * 5 + (charged ? -3 : 0), 12 - i * 2, 6, gold);
        a.box(x + 1, y - 6 + i * 5 + (charged ? -3 : 0), 7 - i * 2, 2, ivory);
      }
      a.frame(18 + side * 6, 31, 5, 7, "#13715e");
      a.box(17 + side * 6, 36, 7, 2, gold);
    }
    disc(20, y, 12, "#105343");
    disc(20, y, 10, "#20ae86");
    a.box(13, y - 6, 12, 3, "#80ffe0");
    eye(10, y - 2);
    a.frame(13, y + 6, 13, 5, gold);
    for (let i = 0; i < 3; i++) a.box(15 + i * 4, y + 7, 2, 3, ink);
    a.frame(11, y - 12, 17, 5, gold);
    for (const x of [11, 18, 25]) a.box(x, y - 16, 3, 5, gold);
    disc(19, y - 14, 4, charged ? "#ff4338" : "#b781f2");
    a.box(18, y - 16, 2, 2, ivory);
  }
  return a.outline();
}
