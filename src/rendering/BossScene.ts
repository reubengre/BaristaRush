import type { Boss, Attack } from "../entities/Boss";
import { Pixels, ink, ivory, gold, jade, pine } from "./Pixels";
import { unit } from "./CameraController";
type Sprite = (
  key: string,
  make: () => Pixels,
  x: number,
  y: number,
  z: number,
) => void;
const copper = "#b95628",
  mint = "#76ffbe",
  red = "#ff502c",
  aqua = "#59def5";
function engine(b: Boss, frame: number) {
  const p = new Pixels(52, 42),
    id = b.spec.id;
  const trim =
    id === "siren" ? aqua : id === "crate" ? gold : id === "joel" ? red : jade;
  const open = b.mode === "open";
  for (const x of [10, 41]) {
    p.oval(x, 34, 7, 7, ink);
    p.oval(x, 34, 5, 5, copper);
    p.oval(x, 34, 3, 3, gold);
    p.box(x - 1, 32 + frame, 3, 2, ink);
  }
  p.frame(1, 26, 50, 8, copper);
  p.box(3, 27, 46, 2, gold);
  p.frame(5, 8, 42, 21, trim);
  p.frame(7, 10, 38, 17, ink);
  if (id === "express") {
    p.frame(0, 4, 8, 23, copper);
    p.frame(0, 4, 9, 5, gold);
    p.frame(44, 10, 8, 15, gold);
    p.frame(46, 13, 5, 9, pine);
    for (let x = 10; x < 44; x += 6) p.box(x, 8, 4, 5, ivory);
  } else if (id === "crate") {
    for (const x of [0, 44]) {
      p.frame(x, 5, 8, 33, gold);
      for (let j = 0; j < 4; j++) p.box(x + 1, 10 + j * 6, 6, 3, copper);
    }
  } else if (id === "siren") {
    for (const x of [1, 45]) p.frame(x, 12, 6, 12, "#ff6faf");
    p.frame(10, 24, 32, 5, aqua);
  } else {
    for (const x of [0, 43]) p.frame(x, 7, 9, 22, copper);
    for (let x = 11; x < 44; x += 6) p.frame(x, 22, 5, 9, frame ? gold : red);
    for (let x = 13; x < 41; x += 8) p.frame(x, 0, 6, 10, gold);
  }
  for (const x of [13, 31]) {
    p.box(x, 15, 8, 6, open ? mint : ivory);
    p.box(x + 3, 16, 3, 5, ink);
    for (let j = 0; j < 9; j++)
      p.box(x + j, 13 + Math.floor((x === 13 ? j : 8 - j) / 3), 1, 3, ink);
  }
  p.frame(13, 4, 26, 7, open ? mint : gold);
  p.box(16, 5, 20, 1, ivory);
  if (open)
    for (let i = 0; i < 5; i++) p.box(20 + i, frame + i, 12 - i * 2, 2, mint);
  return p;
}
function projectile(kind: Attack, w: number, h: number) {
  const p = new Pixels(w, h);
  if (kind === "cup" || kind === "drop") {
    p.frame(2, 2, w - 4, h - 2, copper);
    p.frame(0, 0, w, 6, ivory);
    if (kind === "drop")
      for (let i = 0; i < 16; i++) {
        p.box(i + 5, i + 7, 3, 2, gold);
        p.box(w - i - 7, i + 7, 3, 2, gold);
      }
    else p.oval(9, 11, 3, 4, ink);
  } else {
    for (let i = 0; i < 4; i++) {
      const y = (i % 2) * 4;
      p.frame((i * w) / 4, y, w / 4, h - y, kind === "surge" ? aqua : red);
      p.box((i * w) / 4 + 2, y + 3, 2, h - y - 5, ivory);
    }
  }
  return p;
}
export function drawBoss(
  b: Boss,
  tick: number,
  sprite: Sprite,
  reduced = false,
) {
  const f = reduced ? 0 : Math.floor(tick / 12) % 2;
  const { x, y } = b.body;
  sprite(
    "boss-" + b.spec.id + b.mode + f,
    () => engine(b, f),
    (x + 1) * unit,
    y * unit,
    4,
  );
  for (const h of b.hazards)
    sprite(
      "shot-" + b.attack,
      () =>
        projectile(b.attack, Math.round(h.w * unit), Math.round(h.h * unit)),
      (h.x + h.w / 2) * unit,
      h.y * unit,
      5,
    );
  if (b.mode !== "warning") return;
  if (f)
    sprite(
      "warning-glint",
      () => {
        const a = new Pixels(44, 5);
        a.frame(0, 0, 44, 5, gold);
        a.box(3, 1, 38, 2, ivory);
        return a;
      },
      (x + 1) * unit,
      y * unit + 39,
      5,
    );
  const mark = (x: number, y: number, down: boolean) =>
    sprite(
      "danger-" + down + f + b.direction,
      () => {
        const p = new Pixels(18, 18);
        p.oval(9, 9, 8, 8, ink);
        p.oval(9, 9, 6, 6, f ? red : gold);
        for (let i = 0; i < 5; i++) {
          if (down) p.box(4 + i, 7 + i, 11 - 2 * i, 1, ink);
          else
            p.box(6 + (b.direction > 0 ? i : 4 - i), 4 + i, 1, 11 - 2 * i, ink);
        }
        return p;
      },
      x * unit,
      y * unit,
      5,
    );
  if (b.attack === "drop") {
    mark(b.target, 0, true);
    mark(b.target, 4, true);
  } else if (b.attack === "slam") {
    for (let i = 1; i <= 3; i++)
      mark(x + 1 + (8 * b.direction * i) / 3, 0, true);
  } else
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      mark(
        x + 1 + b.direction * 11 * t,
        b.attack === "cup" ? (1 - t) * (1 + 16 * t) : 0.1,
        false,
      );
    }
}
