import { Pixels, ink, ivory, gold, jade, pine } from "./Pixels";
import type { World } from "../simulation/World";
import type { Sprite } from "./BossScene";
import { unit } from "./CameraController";
const bronze = "#975138",
  brass = "#df9445",
  shadow = "#132035",
  teal = "#58efcf";
function ring(p: Pixels, x: number, y: number, r: number, colors: string[]) {
  for (const c of colors) {
    p.oval(x, y, r, r, c);
    r--;
  }
}
// A leaded rose, twelve lancets and the fractured bean at the heart of the vault.
function glass(cracked: boolean) {
  const p = new Pixels(512, 320);
  for (let y = 0; y < 320; y += 8) {
    p.box(
      0,
      y,
      512,
      8,
      ["#14192f", "#19243d", "#233450", "#273855", "#233450", "#19243d"][
        Math.min(5, Math.floor(y / 50))
      ],
    );
    for (let x = y % 16; x < 512; x += 32) p.box(x, y, 31, 1, "#131a30");
  }
  for (let x = 76; x < 450; x += 30) {
    p.frame(x, 110, 24, 210, shadow);
    for (let j = 0; j < 3; j++)
      p.frame(x + 4 + j * 5, 126 - (j % 2) * 9, 5, 112, "#265261");
  }
  ring(p, 256, 192, 80, [
    ink,
    bronze,
    gold,
    bronze,
    ink,
    "#396677",
    ink,
    brass,
    shadow,
  ]);
  for (let a = 0; a < 12; a++) {
    const rad = (Math.PI * a) / 6,
      dx = Math.cos(rad),
      dy = Math.sin(rad);
    for (let j = 0; j < 3; j++) {
      const d = 35 + j * 13;
      ring(
        p,
        256 + Math.round(d * dx),
        192 + Math.round(d * dy),
        j === 1 ? 13 : 10,
        [
          ink,
          bronze,
          j === 1 ? jade : "#338198",
          j === 1 ? "#62d8bf" : "#4b98b6",
        ],
      );
    }
    ring(p, 256 + Math.round(48 * dx), 192 + Math.round(48 * dy), 6, [
      shadow,
      gold,
      bronze,
    ]);
    ring(
      p,
      256 + Math.round(66 * Math.cos(rad + 0.26)),
      192 + Math.round(66 * Math.sin(rad + 0.26)),
      5,
      [ink, gold, "#f57950"],
    );
  }
  ring(p, 256, 192, 31, [ink, gold, bronze, ink, teal, pine]);
  for (let y = -20; y <= 20; y++) {
    const w = Math.round(15 * Math.sqrt(1 - (y * y) / 401)),
      x = 256 - Math.round(y * 0.34),
      split = x + Math.round(Math.sin(y * 0.35) * 4);
    p.box(x - w - 3, 192 + y, 2 * w + 7, 1, gold);
    p.box(x - w, 192 + y, 2 * w + 1, 1, bronze);
    p.box(split - 2, 192 + y, 5, 1, shadow);
    p.box(split, 192 + y, 1, 1, ivory);
  }
  if (cracked)
    for (let j = 0; j < 9; j++) {
      const a = j * 0.7;
      for (let i = 4; i < 78; i++) {
        const r = a + Math.sin(i / 6) * 0.08;
        p.box(256 + i * Math.cos(r), 192 + i * Math.sin(r), 3, 2, shadow);
      }
    }
  return p;
}
function siphons() {
  const p = new Pixels(512, 320);
  for (const side of [-1, 1])
    for (let n = 0; n < 3; n++) {
      const x = 256 + side * (95 + 23 * n),
        y = 156 + n * 28;
      for (let r = 8; r > 0; r--) {
        const color = [
          brass,
          brass,
          gold,
          ivory,
          brass,
          bronze,
          "#653531",
          ink,
        ][r - 1];
        p.box(x - r, y, 2 * r, 320 - y, color);
        for (let i = 0; i <= 36; i++) {
          const a = (i * Math.PI) / 36;
          p.oval(
            x + side * Math.round(15 - 15 * Math.cos(a)),
            y - Math.round(15 * Math.sin(a)),
            r,
            r,
            color,
          );
        }
        p.box(x + side * 30 - r, y, 2 * r, 28, color);
      }
      for (let k = y + 22; k < 320; k += 31) {
        p.frame(x - 11, k, 22, 8, bronze);
        p.box(x - 9, k + 1, 18, 2, gold);
        for (const d of [-7, 6]) p.box(x + d, k + 4, 2, 2, ink);
      }
    }
  return p;
}
function falls(frame: number) {
  const p = new Pixels(512, 320);
  for (const side of [-1, 1]) {
    const x = 256 + side * 125;
    p.frame(x - 12, 179, 24, 8, brass);
    for (let i = 0; i < 19; i++) {
      const color = ["#512437", "#76323a", "#a44630", "#c56938", "#ea9241"][
        Math.floor(i / 4)
      ];
      p.box(x - 9 + i, 187, 1, 133, color);
      for (let j = 0; j < 5; j++)
        p.box(
          x - 9 + i,
          187 + ((j * 29 + i * 13 + frame * 7) % 133),
          1,
          6 + (i % 8),
          i % 4 ? bronze : gold,
        );
    }
    for (let i = 0; i < 12; i++)
      p.oval(x + i * 3 - 17, 313 + ((i * 7 + frame) % 6), 4, 3, brass);
  }
  return p;
}
function lamps() {
  const p = new Pixels(512, 320);
  for (const d of [-1, 1]) {
    const x = 256 + d * 83;
    for (let i = 0; i < 29; i++) p.frame(x - 2, i * 5, 5, 7, bronze);
    for (let i = -20; i <= 20; i++) {
      const h = Math.round((i * i) / 40);
      p.box(x + i, 161 - h, 1, 5, bronze);
      p.box(x + i, 161 - h, 1, 1, gold);
    }
    for (const o of [-18, -9, 0, 9, 18]) {
      const y = 152 - Math.round((o * o) / 40);
      p.frame(x + o - 3, y, 7, 11, brass);
      p.oval(x + o, y - 3, 3, 6, "#ec6b36");
      p.oval(x + o, y - 2, 1, 4, ivory);
    }
    ring(p, x, 168, 6, [ink, gold, jade]);
  }
  return p;
}
export function cathedral(
  sprite: Sprite,
  x: number,
  tick: number,
  stage: number,
) {
  const phase = Math.floor(tick / 5) % 4;
  [() => glass(stage > 1), siphons, () => falls(phase), lamps].forEach(
    (make, i) =>
      sprite(
        "cathedral" +
          i +
          "-" +
          (i === 2 ? phase : i === 0 && stage > 1 ? 1 : 0),
        () => {
          const a = make();
          a.ctx.globalCompositeOperation = "source-atop";
          a.box(0, 0, a.w, a.h, "#232c40a0");
          return a;
        },
        168 + Math.round((168 - x) * [0.012, 0.035, 0.035, 0.065][i]),
        0,
        -9 + i,
      ),
  );
  for (let i = 0; i < 10; i++) {
    const rise = (i * 29 + Math.floor(tick / 2)) % 55;
    sprite(
      "mist" + (i % 3),
      () => {
        const a = new Pixels(18, 16);
        a.oval(8, 8, 6 + (i % 3), 5 + (i % 3), "#ffdfafa8");
        return a;
      },
      168 + (i % 2 ? -1 : 1) * (124 + Math.round(Math.sin(rise / 8) * 7)),
      rise,
      -5,
    );
  }
  for (let i = 0; i < 32; i++) {
    const h = (i * 47 + Math.floor(tick / 2)) % 200;
    sprite(
      "ember" + (i % 3),
      () => {
        const p = new Pixels(5, 6);
        p.oval(2, 3, i % 3 === 0 ? 2 : 1, 2, [ivory, brass, teal][i % 3]);
        return p;
      },
      ((i * 83) % 336) + Math.round(4 * Math.sin(h / 12)),
      h,
      -4,
    );
  }
}
export function furniture(w: World, sprite: Sprite, tick: number) {
  const l = w.level,
    e = w.entities,
    p = w.player;
  if (w.boss?.spec.id === "joel") {
    sprite(
      "mosaic",
      () => {
        const a = new Pixels(336, 30);
        a.frame(0, 0, 336, 30, pine);
        for (let i = 0; i < 336; i += 14) {
          a.frame(i, 0, 14, 8, bronze);
          a.box(i + 1, 1, 12, 2, ivory);
          for (let j = -6; j <= 6; j++)
            a.box(
              i + 7 + j,
              15 + Math.abs(j),
              1,
              13 - 2 * Math.abs(j),
              j % 2 ? gold : brass,
            );
          a.box(i + 6, 20, 3, 4, teal);
        }
        a.box(0, 28, 336, 1, gold);
        return a;
      },
      168,
      -30,
      1,
    );
  }
  for (const b of [
    ...(l.brass ?? []),
    ...(!l.kit ? (l.pads ?? []) : []),
    ...(l.vents ?? []),
    ...(l.seals ?? []),

    ...l.platforms.filter((r) => e.cold && r.cracked),
  ]) {
    if (e.removed.has(b.id)) continue;
    const width = Math.round(b.w * unit),
      height = Math.round(b.h * unit);
    const kind =
      "kind" in b
        ? b.kind
        : b.id.includes("seal")
          ? "seal"
          : b.id.includes("grate")
            ? "vent"
            : b.id.includes("crate") || b.id.includes("cargo")
              ? "box"
              : "pillar";
    const dim = e.compressed.has(b.id);
    sprite(
      "fixture" + kind + width + "-" + height + dim,
      () => {
        const a = new Pixels(width, height);
        a.frame(0, 0, width, height, bronze);
        if (kind === "pillar") {
          a.box(2, 1, 3, height - 2, gold);
          a.box(3, 1, 1, height - 2, ivory);
          for (let j = 0; j < height; j += 18) a.frame(0, j, width, 5, brass);
        } else if (kind === "box") {
          for (let i = 2; i < width - 2; i++)
            a.box(i, 2 + (i * (height - 5)) / width, 2, 2, gold);
          for (let i = 0; i < height - 1; i++)
            a.box(width / 2 + (Math.floor(i / 4) % 2) * 3, i, 4, 2, ink);
          a.box(1, 1, width - 2, 2, brass);
        } else if (kind === "vent") {
          for (let i = 2; i < width; i += 4) a.box(i, 1, 2, height - 2, ink);
        } else {
          a.box(
            1,
            1,
            width - 2,
            height - 2,
            dim ? shadow : kind === "dash" ? teal : gold,
          );
          for (let i = 3; i < width - 2; i += 6)
            a.box(i, 1, 2, 2, dim ? ink : ivory);
        }
        return a;
      },
      (b.x + b.w / 2) * unit,
      b.y * unit,
      2,
    );
  }
  if (w.boss?.spec.id === "joel") {
    for (const r of [
      ...l.roofs,
      ...(l.brass ?? []),
      ...(e.kit === "awning_spin" ? l.awnings : []),
    ]) {
      const width = Math.round(r.w * unit),
        h = Math.round(r.h * unit);
      sprite(
        "trim" + width + "-" + h,
        () => {
          const a = new Pixels(width, h + 4);
          a.box(0, h, width, 4, "#140e19ca");
          a.box(0, 0, width, 1, ink);
          a.box(0, 1, width, 2, ivory);
          a.box(0, 3, width, 1, gold);
          for (const x of [0, width - 1]) a.box(x, 0, 1, h, ink);
          a.box(0, h - 2, width, 2, pine);
          return a;
        },
        (r.x + r.w / 2) * unit,
        r.y * unit - 4,
        3,
      );
    }
  }
  if (p.overdrive || p.dash) {
    const f = Math.floor(tick / 4) % 4;
    sprite(
      "aura" + !!p.overdrive + f,
      () => {
        const a = new Pixels(64, 60);
        for (let i = 0; i < 22; i++) {
          const t = ((i + f / 4) * Math.PI) / 11;
          a.box(
            31 + 23 * Math.cos(t),
            29 + 27 * Math.sin(t),
            i % 2 ? 2 : 4,
            2,
            p.overdrive ? gold : teal,
          );
        }
        return a;
      },
      p.position.x * unit,
      p.position.y * unit - 5,
      5,
    );
  }
}
