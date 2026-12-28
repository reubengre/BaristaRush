import { vents, type Boss, type Attack } from "../entities/Boss";
import { Pixels, ink, ivory, gold, jade, pine } from "./Pixels";
import { unit } from "./CameraController";
export type Sprite = (
  key: string,
  make: () => Pixels,
  x: number,
  y: number,
  z: number,
) => void;
const rust = "#9e4825",
  brass = "#de8533",
  mint = "#73ffc3",
  red = "#ff542d",
  teal = "#4fffe7",
  iron = "#546076";
function rivet(p: Pixels, x: number, y: number, r = 3) {
  p.oval(x, y, r, r, ink);
  p.oval(x, y, r - 1, r - 1, brass);
  p.box(x - 1, y - 1, 2, 1, ivory);
}
function king(phase: number, f: number) {
  const p = new Pixels(134, 78),
    glow = [jade, teal, gold][phase - 1];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 48; i++) {
      const x = 67 + s * (11 + i),
        y =
          57 +
          Math.round(10 * Math.sin(i / 10 + f * 0.35)) -
          Math.max(0, i - 32);
      const r = 10 - Math.floor(i / 8);
      p.box(x, y - r, 1, 2 * r, ink);
      p.box(x, y - r + 2, 1, 2 * r - 4, phase === 3 ? brass : pine);
      p.box(x, y - r + 2, 1, r - 2, glow);
      if (i % 10 < 2) p.box(x, y - r + 1, 1, r * 2 - 2, i % 10 ? gold : brass);
      if (i % 10 === 5) p.box(x, y - r + 3, 1, 2, ivory);
      if (i === 47)
        for (let j = 0; j < 13; j++) {
          const span = 6 - Math.floor(j / 2);
          p.box(x + (s * j) / 3 - span, y - j, 2 * span + 1, 1, glow);
          p.box(x + (s * j) / 3, y - j, 1, 1, gold);
        }
      if (phase === 2 && i % 12 === 3) p.oval(x, y - r - 4 - f, 2, 3, mint);
    }
    for (let i = 0; i < 6; i++) {
      const x = 67 + s * (12 + i * 2);
      for (let j = 0; j < 36; j++)
        p.box(
          x + 3 * Math.sin(j / 7 + f * 0.6),
          16 + j,
          4,
          2,
          i % 2 ? "#092c30" : pine,
        );
    }
    p.oval(67 + s * 20, 44, 10, 10, ink);
    p.oval(67 + s * 20, 44, 9, 9, brass);
    p.oval(67 + s * 20, 42, 7, 6, gold);
    p.oval(67 + s * 20, 42, 4, 4, pine);
    p.frame(63 + s * 23, 51, 9, 12, gold);
  }
  for (let j = 0; j < 28; j++) {
    const w = 19 - Math.floor(j / 3);
    p.box(67 - w, 40 + j, 2 * w, 1, ink);
    p.box(68 - w, 40 + j, 2 * w - 2, 1, pine);
    for (const s of [-1, 1])
      p.box(65 + s * Math.abs(15 - j), 40 + j, 4, 1, j % 4 ? gold : brass);
  }
  p.oval(67, 55, 6, 6, ink);
  p.oval(67, 55, 5, 5, gold);
  p.oval(67, 55, 3, 4, glow);
  p.frame(55, 18, 25, 23, "#c6794f");
  p.box(60, 23, 18, 15, "#f3b77c");
  for (const x of [58, 69]) {
    p.box(x, 27, 7, 5, ink);
    p.box(x + 1, 29, 5, 2, glow);
  }
  p.box(64, 36, 6, 1, ink);
  for (let i = -2; i <= 2; i++) {
    const h = 19 - 4 * Math.abs(i);
    for (let y = 0; y < h; y++) {
      const w = Math.floor((y * 3) / h);
      p.box(67 + i * 7 - w, 21 - h + y, w * 2 + 1, 1, gold);
      p.box(67 + i * 7 - w, 21 - h + y, 1, 1, ivory);
    }
    rivet(p, 67 + i * 7, 21 - h, 2);
  }
  p.frame(50, 17, 35, 7, gold);
  p.box(53, 19, 28, 2, brass);
  p.oval(67, 20, 3, 3, jade);
  return p;
}
function machine(b: Boss, f: number) {
  const id = b.spec.id;
  if (id === "joel") return king(b.phase, f).outline();
  const h = Math.round(b.body.h * unit);
  const p = new Pixels(88, h + 5);
  if (id === "crate") {
    for (const x of [25, 54]) {
      p.frame(x, 20, 10, h - 16, iron);
      for (let i = 24; i < h; i += 9) p.frame(x - 2, i, 14, 5, brass);
      p.frame(x - 5, h - 5, 20, 10, rust);
    }
    p.frame(5, 6, 78, 9, gold);
    for (let i = 8; i < 80; i += 9)
      for (let j = 0; j < 6; j++) p.box(i + j, 7 + j, 3, 1, ink);
    p.frame(25, 5, 38, 32, brass);
    p.frame(28, 9, 32, 20, iron);
    p.frame(30, 11, 28, 16, "#234656");
    p.frame(31, 36, 26, 11, rust);
    for (let i = 0; i < 4; i++) p.box(34 + 6 * i, 38, 3, 6, ink);
  } else if (id === "express") {
    p.frame(16, 27, 56, 14, ink);
    for (let x = 23; x <= 65; x += 10) {
      p.oval(x, 33, 6, 6, iron);
      rivet(p, x, 33, 4);
      p.box(x - 2 + f, 30, 2, 2, ivory);
    }
    p.frame(14, 23, 61, 7, rust);
    p.box(15, 24, 59, 2, gold);
    p.frame(20, 7, 48, 19, iron);
    p.frame(62, 1, 10, 25, rust);
    p.frame(59, 1, 16, 6, brass);
    p.frame(15, 1, 10, 25, rust);
    p.frame(12, 1, 16, 6, brass);
    for (const x of [26, 57, 64]) p.frame(x, 7, 5, 19, brass);
    p.frame(31, 11, 25, 13, ink);
  } else {
    if (h > 50) {
      p.frame(23, 33, 42, h - 30, pine);
      for (let j = 40; j < h; j += 9) {
        p.frame(22, j, 44, 5, brass);
        p.box(25, j + 1, 38, 1, gold);
      }
      for (const x of [21, 52]) p.frame(x, h - 5, 16, 10, iron);
      rivet(p, 44, 55, 10);
    }
    p.frame(25, 6, 38, 34, pine);
    for (const x of [24, 49]) {
      p.frame(x, 35, 15, 13, brass);
      p.frame(x - 3, 42, 20, 7, pine);
      p.frame(x - 9, 16, 33, 12, brass);
      for (let i = 0; i < 6; i++)
        p.frame(x - 9 + i * 5, 13, 6, 10, i % 2 ? jade : ivory);
    }
    p.frame(27, 9, 34, 29, pine);
    p.frame(30, 13, 28, 12, ink);
    p.frame(2, 28 + f, 27, 6, iron);
    p.frame(2, 24 + f, 15, 9, brass);
    rivet(p, 44, 31, 6);
    rivet(p, 66, 31, 7);
  }
  for (const x of [34, 47]) {
    p.box(x, 16, 7, 5, ivory);
    p.box(x + 2, 16, 3, 4, red);
  }
  p.frame(30, b.mode === "open" ? 0 : 5, 28, 6, gold);
  return p.outline();
}
function shot(kind: Attack, w: number, h: number, phase: number) {
  const a = new Pixels(w, h);
  if (kind === "clap" || kind === "siren sweep") {
    const c = kind === "clap" ? jade : teal;
    for (let i = 0; i < w; i++) {
      const y = Math.round(4 * Math.sin(i * 0.23));
      a.box(i, h / 2 + y - 6, 1, 13, c);
      a.box(i, h / 2 + y - 6, 1, 2, ivory);
      if (i % 9 < 3) a.box(i, h / 2 + y - 7, 1, 15, gold);
    }
  } else if (kind === "cargo") {
    a.frame(1, 1, w - 2, h - 2, rust);
    for (let i = 2; i < h - 2; i++) {
      a.box(i, i, 3, 1, gold);
      a.box(w - 3 - i, i, 3, 1, gold);
    }
  } else if (kind === "sweep") {
    a.frame(0, 5, w, 8, iron);
    a.frame(1, 0, 16, 16, brass);
    rivet(a, 9, 7, 5);
  } else if (kind === "cups") {
    a.frame(2, 2, w - 4, h - 2, rust);
    a.frame(0, 0, w, 6, ivory);
    a.box(5, 8, 6, 4, gold);
  } else if (kind === "stars" || kind === "mirror") {
    for (let i = 0; i < w; i++) {
      const d = Math.abs(w / 2 - i);
      a.box(
        i,
        h / 2 - Math.max(1, h / 2 - 2 * d),
        1,
        Math.max(2, h - 4 * d),
        gold,
      );
    }
    a.box(w / 2 - 2, h / 2 - 2, 4, 4, ivory);
  } else if (kind === "flood") {
    a.frame(0, 0, w, h, "#542233");
    for (let i = 1; i < w - 4; i += 4) {
      a.box(i, 1, 4, Math.min(4, h - 1), i % 3 ? brass : gold);
      if (h > 8) a.box(i, 6 + (i % 5), 3, 2, rust);
    }
  } else if (kind === "valves") {
    rivet(a, 10, 10, 10);
    a.frame(1, 8, 19, 5, red);
  } else if (kind === "claw") {
    for (const x of [1, w - 8]) a.frame(x, 2, 7, h - 5, brass);
    a.frame(1, 0, w - 2, 8, iron);
    rivet(a, 12, 5, 4);
  } else {
    const color = phase === 2 ? teal : red;
    a.frame(0, 0, w, h, color);
    for (let i = 2; i < w - 2; i += 5)
      a.box(i, 2, 3, Math.max(1, Math.min(h - 4, 3 + (i % 7))), ivory);
  }
  return a.outline();
}
export function drawBoss(
  b: Boss,
  tick: number,
  sprite: Sprite,
  reduced = false,
  revealed = true,
) {
  const f = reduced ? 0 : [0, 1, 2, 3, 2, 1][Math.floor(tick / 7) % 6];
  const x = (b.body.x + 1) * unit,
    y = b.body.y * unit,
    top = y + b.body.h * unit;
  const hidden = b.spec.id === "joel" && !revealed;
  sprite(
    "boss-" + b.spec.id + b.phase + b.mode + f + hidden,
    () => {
      const a = machine(b, f);
      if (hidden) {
        a.ctx.globalCompositeOperation = "source-atop";
        a.box(0, 0, a.w, a.h, "#0b2026");
        a.box(59, 29, 6, 2, mint);
        a.box(70, 29, 6, 2, mint);
      }
      return a;
    },
    x,
    y,
    4,
  );
  if (hidden) return;
  if (
    (b.spec.id === "siren" || b.spec.id === "express") &&
    b.mode !== "stunned"
  ) {
    for (const side of [-1, 1]) {
      const cx = x + side * (b.spec.id === "siren" ? 11 : 23);
      for (let i = 0; i < 3; i++) {
        const rise = (i * 8 + (reduced ? 0 : Math.floor(tick / 2))) % 24;
        sprite(
          "puff" + i,
          () => {
            const p = new Pixels(13, 12);
            p.oval(6, 6, 3 + i, 3 + i, "#fff3cba6");
            p.oval(5, 4, 2, 2, ivory);
            return p;
          },
          cx + side * Math.round(rise / 4),
          top + rise,
          3,
        );
      }
    }
  }
  if (
    b.spec.id === "crate" &&
    b.mode === "stunned" &&
    b.hp === 2 &&
    b.ticks < 35
  ) {
    for (let i = 0; i < 12; i++) {
      sprite(
        "splinter" + (i % 2),
        () => {
          const a = new Pixels(9, 6);
          a.frame(0, 0, 9, 6, i % 2 ? gold : rust);
          return a;
        },
        55 + 32 * (i % 3) + (i % 2 ? 1 : -1) * b.ticks,
        20 * (i % 3) + b.ticks * (2 + (i % 4)) - b.ticks * b.ticks * 0.11,
        5,
      );
    }
  }
  if (b.mode === "open" || (b.mode === "warning" && b.spec.id !== "joel"))
    sprite(
      "lid" + b.mode + f,
      () => {
        const a = new Pixels(42, 10);
        a.frame(1, 4, 40, 6, b.mode === "open" ? mint : f % 2 ? red : gold);
        a.box(4, 5, 34, 1, ivory);
        if (b.mode === "open")
          for (let i = 0; i < 3; i++) a.box(8 + i * 11, f, 3, 4, mint);
        return a;
      },
      x,
      top - 4,
      5,
    );
  for (const r of b.hazards) {
    const w = Math.round(r.w * unit),
      h = Math.max(4, Math.round(r.h * unit)),
      cx = (r.x + r.w / 2) * unit;
    if (b.attack === "claw")
      for (let i = 0; i < 12; i++)
        sprite(
          "link",
          () => {
            const a = new Pixels(7, 8);
            a.frame(0, 0, 7, 8, iron);
            return a;
          },
          cx + ((x - cx) * i) / 12,
          r.y * unit + h + ((top - r.y * unit - h) * i) / 12,
          3,
        );
    sprite(
      "attack" + b.phase + r.id + w + "-" + h,
      () => shot(b.attack, w, h, b.phase),
      cx,
      r.y * unit,
      5,
    );
  }
  if (b.mode !== "warning" || !tick) return;
  if (b.attack === "crash") {
    const pulse = reduced ? 0 : Math.floor(b.ticks / 3) % 4;
    sprite(
      "pulse" + pulse,
      () => {
        const a = new Pixels(150, 44);
        for (let i = 0; i < 360; i++) {
          const t = (i * Math.PI) / 180;
          a.box(
            73 + Math.cos(t) * (52 + pulse * 6),
            20 + Math.sin(t) * (10 + pulse * 2),
            3,
            3,
            pulse % 2 ? ivory : red,
          );
        }
        return a;
      },
      x,
      -18,
      5,
    );
    return;
  }
  const marks =
    b.attack === "geysers"
      ? vents
      : b.attack === "mirror"
        ? [b.aim]
        : b.attack === "valves"
          ? [b.target, 14 - b.target]
          : b.attack === "cups"
            ? [1, 4, 7]
            : b.attack === "cargo"
              ? b.phase === 1
                ? [2.45, 4.05, 5.65]
                : [3, 11]
              : [1, 3, 5, 9, 11, 13];
  for (const m of marks)
    sprite(
      "alert" + f,
      () => {
        const a = new Pixels(14, 18);
        a.frame(0, 1, 14, 16, f % 2 ? red : gold);
        a.box(6, 3, 2, 7, ink);
        a.box(6, 12, 2, 2, ink);
        return a;
      },
      m * unit,
      b.attack === "siren sweep" ? 40 : 3,
      5,
    );
}
