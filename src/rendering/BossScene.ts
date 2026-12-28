import { halo } from "./TraversalScene";
import { vents, type Boss, type Attack } from "../entities/Boss";
import { Pixels, ink, ivory, gold, jade, pine } from "./Pixels";
import { unit } from "./CameraController";
export type Sprite = (
  key: string,
  make: () => Pixels,
  x: number,
  y: number,
  z: number,
  flip?: boolean,
  scale?: number,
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
function twinTails(phase: number, f: number) {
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
  }
  return p.outline();
}

// Match the player atlas pipeline. Trim transparent gutters and sample two
// texels per world pixel, with a single dark silhouette around the cel.
const bounds = {
  siren: [27, 10, 571, 560],
  express: [639, 70, 590, 480],
  crate: [24, 618, 586, 619],
  joel: [650, 594, 560, 649],
} as const;
function machine(b: Boss, sheet: HTMLImageElement, hidden: boolean) {
  const id = b.spec.id;
  const [sx, sy, sw, sh] = bounds[id];
  const h = Math.round(b.body.h * unit * 2);
  const w = Math.max(2 * unit * b.body.w, Math.round((h * sw) / sh));
  const p = new Pixels(w + 2, h + 2);
  p.ctx.drawImage(sheet, sx, sy, sw, sh, 1, 1, w, h);
  const data = p.ctx.getImageData(0, 0, p.w, p.h);
  const rgba = data.data;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) {
      rgba[i + 3] = 0;
      continue;
    }
    rgba[i + 3] = 255;
    if (hidden) {
      rgba[i] = 11;
      rgba[i + 1] = 32;
      rgba[i + 2] = 38;
      continue;
    }
    // Warm the second-phase machines' brass and tip the crown into gold.
    if (
      b.phase > 1 &&
      rgba[i] > rgba[i + 1] * 1.25 &&
      rgba[i + 1] > rgba[i + 2]
    ) {
      rgba[i] += 24;
      rgba[i + 1] += b.phase === 3 ? 37 : -14;
    }
    for (let c = i; c < i + 3; c++) rgba[c] = rgba[c] & 248;
  }
  p.ctx.putImageData(data, 0, 0);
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
  if (b.spec.id === "joel")
    sprite(
      "tails-" + b.phase + f + hidden,
      () => {
        const tails = twinTails(b.phase, f);
        if (hidden) {
          tails.ctx.globalCompositeOperation = "source-atop";
          tails.box(0, 0, tails.w, tails.h, "#0b2026");
        }
        return tails;
      },
      x,
      y,
      3,
    );
  const sheet = document.querySelector<HTMLImageElement>("#boss-sprites")!;
  if (sheet.complete && sheet.naturalWidth) {
    const flip = b.spec.id === "express" && b.direction > 0;
    sprite(
      "boss-" + b.spec.id + "-" + b.phase + "-" + b.body.h + hidden,
      () => machine(b, sheet, hidden),
      x - (b.spec.id === "crate" ? 5 : 0),
      y,
      4,
      flip,
      0.5,
    );
  }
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
  if (b.spec.id === "crate" && b.mode !== "stunned") {
    for (const side of [-1, 1])
      sprite(
        "hover" + f,
        () => {
          const a = new Pixels(16, 11);
          a.frame(1, 0, 14, 5, iron);
          a.box(3, 4, 10, 3, teal);
          a.box(5, 6, 6, 2 + f, ivory);
          return a;
        },
        x + side * 18,
        y - 4,
        5,
      );
  }
  if (b.spec.id === "express") {
    sprite(
      "boiler-spikes",
      () => {
        const a = new Pixels(38, 10);
        for (let x = 4; x < 38; x += 9)
          for (let i = 0; i < 8; i++)
            a.box(x - (i >> 1), i, 1 + (i >> 1) * 2, 1, i < 3 ? ivory : red);
        a.frame(0, 7, 38, 3, brass);
        return a.outline();
      },
      x,
      top - 3,
      5,
    );
  }
  if (
    b.spec.id !== "siren" &&
    (b.mode === "open" || b.windup || b.missile?.id === "return")
  ) {
    const cx = b.spec.id === "express" ? b.valveX * unit : x;
    const cy = b.weakY * unit;
    const color = b.windup ? red : f % 2 ? teal : gold;
    sprite(
      "valve" + color + f,
      () => halo(f, color, 12 + f),
      cx,
      cy - 14 - f,
      6,
    );
    const kind =
      b.spec.id === "express"
        ? "valve"
        : b.attack === "clap"
          ? "clasp"
          : "glass";
    sprite(
      "target" + kind,
      () => {
        const a = new Pixels(22, 19);
        if (kind === "valve") {
          rivet(a, 11, 9, 9);
          a.frame(2, 6, 18, 6, teal);
          a.box(5, 7, 11, 1, ivory);
        } else if (kind === "clasp") {
          a.frame(0, 4, 22, 10, brass);
          a.frame(4, 1, 14, 16, gold);
          a.frame(7, 4, 8, 10, jade);
          a.box(8, 5, 3, 4, ivory);
        } else {
          a.frame(1, 1, 20, 17, gold);
          a.frame(3, 3, 16, 13, teal);
          for (let i = 3; i < 16; i++)
            a.box(10 + Math.sin(i * 0.7) * 3, i, 2, 1, ink);
          a.box(4, 4, 4, 2, ivory);
        }
        return a;
      },
      cx,
      cy - 9,
      6,
    );
  }
  if (b.spec.id === "siren" && (b.mode === "open" || b.mode === "warning"))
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
    if (r.id === "flood")
      for (let i = 0; i < 14; i++) {
        sprite(
          "bubble" + (i % 3),
          () => {
            const a = new Pixels(10, 10);
            a.oval(5, 5, 2 + (i % 3), 2 + (i % 3), brass);
            a.box(4, 3, 2, 2, ivory);
            return a.outline();
          },
          12 + 24 * i,
          h - 6 + ((i * 3 + f * 2) % 8),
          6,
        );
      }
    if (r.id === "mirror")
      sprite("parry-star" + f, () => halo(f, gold), cx, r.y * unit - 4, 6);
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
  sprite(
    "telegraph" + Math.floor((48 * b.ticks) / b.warning),
    () => {
      const a = new Pixels(52, 6);
      a.frame(0, 0, 52, 6, iron);
      a.box(2, 2, Math.floor((48 * b.ticks) / b.warning), 2, gold);
      return a;
    },
    x,
    top + 4,
    6,
  );
  if (b.attack === "mirror")
    sprite("parry-ring" + f, () => halo(f, gold), b.aim * unit, 7 * unit, 6);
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
              ? [2, 4, 10]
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
      Math.abs(m * unit - x) < unit
        ? top + 9
        : b.attack === "siren sweep"
          ? 40
          : 3,
      5,
    );
}
