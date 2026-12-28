import { blowing } from "../levels/DistrictMechanics";
import type { World } from "../simulation/World";
import type { Rect } from "../levels/LevelDefinition";
import { Pixels, ink, ivory, pine, gold, jade } from "./Pixels";
import { unit } from "./CameraController";
import type { Sprite } from "./BossScene";
const copper = "#c16a33",
  mint = "#7ffff3",
  iron = "#394056";
export function halo(f: number, color: string, r = 13) {
  const a = new Pixels(2 * r + 5, 2 * r + 5);
  for (let i = 0; i < 48; i++) {
    const t = (i * Math.PI) / 24,
      x = r + 1 + Math.cos(t) * r,
      y = r + 1 + Math.sin(t) * r;
    a.box(x, y, 2, 2, (i + f * 3) % 12 < 4 ? ivory : color);
  }
  return a.outline();
}
function chest() {
  const a = new Pixels(24, 21);
  a.frame(0, 0, 24, 21, gold);
  a.frame(2, 2, 20, 17, "#864027");
  for (let x = 3; x < 20; x += 4) a.box(x, 3, 2, 15, copper);
  for (let i = 0; i < 16; i++) a.box(i + 3, 3 + i, 3, 1, gold);
  a.oval(12, 10, 5, 6, ink);
  a.oval(12, 10, 4, 5, "#eb9549");
  for (let i = 0; i < 9; i++) a.box(11 + Math.sin(i * 0.7), 6 + i, 2, 1, ink);
  for (const x of [1, 20]) a.box(x, 1, 3, 2, ivory);
  return a;
}
function bolt(f: number) {
  const a = new Pixels(18, 18);
  a.oval(9, 9, 7, 7, copper);
  for (let i = 1; i < 17; i++) {
    const r = Math.max(1, 7 - 2 * Math.abs(i - 9));
    a.box(i, 9 - r, 1, 2 * r, f % 2 ? gold : ivory);
  }
  a.box(7, 7, 5, 5, ivory);
  return a.outline();
}
export function traversalScene(
  w: World,
  sprite: (
    ...args: Parameters<Sprite>
  ) => { center: { set: (x: number, y: number) => void }; material: { rotation: number } } | void,
  tick: number,
  visible: (r: Rect) => boolean,
  alpha = 1,
) {
  const { level: l, entities: e, player: p, boss: b } = w;
  const f = Math.floor(tick / 5) % 4;
  const mid = (r: Rect) => (r.x + r.w / 2) * unit;
  const wind = e.kit === "wind_parry";
  const steam = e.kit === "vent_dash";
  if (wind || steam)
    for (const r of (wind ? l.wind : l.updrafts) ?? []) {
      if (!visible(r)) continue;
      const active = wind || blowing(w.tick);
      const width = Math.round(r.w * unit),
        height = Math.round(r.h * unit);
      sprite(
        "flow" + wind + width + "-" + height + "-" + f + active,
        () => {
          const a = new Pixels(width, height + 9);
          if (!wind) {
            a.frame(0, height, width, 9, iron);
            a.box(2, height + 1, width - 4, 2, active ? mint : copper);
            for (let i = 4; i < width - 3; i += 6)
              a.box(i, height + 3, 3, 5, ink);
          }
          if (active)
            for (let i = 0; i < 12; i++) {
              const y = (height * 3 + i * 37 - f * 5) % height;
              const x = wind
                ? ((i * 21 + f * 5) % (width - 16)) + 6
                : 5 + ((i * 17) % (width - 11));
              if (wind) {
                for (let j = 0; j < 9; j++)
                  a.box(x - j, y + j, 3, 2, j < 3 ? ivory : "#97fff9b0");
                a.box(x - 4, y, 7, 2, ivory);
                a.box(x + 1, y, 2, 7, ivory);
              } else {
                a.oval(x, y, 4, 8, "#bffaff9c");
                a.box(x, y - 8, 2, 7, ivory);
              }
            }
          return a;
        },
        mid(r),
        r.y * unit - 9,
        1,
        !!l.boss && r.x > 7,
      );
    }
  for (const r of l.scalding ?? [])
    if (visible(r))
      sprite(
        "scald" + f,
        () => {
          const a = new Pixels(194, 102);
          for (let x = 0; x < 194; x += 4) {
            const y = 29 + Math.round(3 * Math.sin(x / 8 + f));
            a.box(x, y, 4, 70, "#873420");
            a.box(x, y, 4, 6, copper);
            a.box(x, y, 4, 2, gold);
            if (x % 16 === 0)
              a.oval(x, 22 - ((x + 5 * f) % 17), 5, 6, "#ffe3b789");
          }
          return a;
        },
        mid(r),
        r.y * unit,
        1,
      );
  for (const r of l.water ?? [])
    if (visible(r))
      sprite(
        "harbor" + f,
        () => {
          const a = new Pixels(216, 71);
          a.box(0, 4, 216, 67, "#16405d");
          for (let i = 0; i < 216; i += 3) {
            const y = 3 + Math.round(2 * Math.sin(i / 6 + f * 1.57));
            a.box(i, y, 3, 6, "#328f9e");
            a.box(i, y, 3, 2, i % 5 ? mint : ivory);
            a.box(i, 12 + (i % 23), 4, 1, "#216581");
          }
          return a;
        },
        mid(r),
        r.y * unit,
        1,
      );
  if (e.kit === "hook_crate") {
    for (const r of l.hooks ?? [])
      if (visible(r)) {
        sprite(
          "crane-hook",
          () => {
            const a = new Pixels(39, 104);
            for (let j = 0; j < 68; j += 7) a.frame(16, j, 7, 9, iron);
            a.frame(0, 64, 39, 8, copper);
            for (let j = 2; j < 36; j += 6) a.box(j, 65, 3, 5, gold);
            a.oval(19, 75, 11, 11, ink);
            a.oval(19, 75, 9, 9, gold);
            a.oval(19, 75, 5, 5, iron);
            a.box(18, 73, 3, 3, ivory);
            a.frame(17, 84, 5, 13, gold);
            a.frame(18, 94, 12, 5, copper);
            a.frame(26, 89, 5, 8, gold);
            return a.outline();
          },
          r.x * unit,
          r.y * unit - 15,
          2,
        );
        // The grab ring hangs below the pulley, clear of the score on short screens.
        sprite(
          "catch" + f,
          () => halo(f, gold, 9),
          r.x * unit,
          r.y * unit - 36,
          3,
        );
        if (p.hook === r)
          for (let j = 0; j < 17; j++) {
            const t = j / 17;
            sprite(
              "cable" + (j % 2),
              () => {
                const a = new Pixels(5, 6);
                a.frame(0, 0, 5, 6, j % 2 ? gold : iron);
                return a;
              },
              (r.x + (p.position.x - r.x) * t) * unit,
              (r.y - 1 + (p.position.y + 2.2 - r.y) * t) * unit - 8,
              3,
            );
          }
      }
  }
  for (const r of [
    ...(l.loose ?? []),
    ...(b?.crates ?? []),
    ...e.shots,
    ...(b?.missile ? [b.missile] : []),
  ]) {
    if (e.removed.has(r.id) || !visible(r)) continue;
    const star = "kind" in r ? r.kind !== "bean" : r.id === "return";
    const shot = "dx" in r ? (r as import("../systems/Traversal").Missile) : undefined;
    const missile = r === b?.missile ? b.missile : undefined;
    const px =
      shot?.prevX !== undefined
        ? shot.prevX + (r.x - shot.prevX) * alpha
        : r.x;
    const py =
      shot?.prevY !== undefined
        ? shot.prevY + (r.y - shot.prevY) * alpha
        : r.y;
    const cx = (px + r.w / 2) * unit;
    if (star) {
      sprite("star" + f, () => bolt(f), cx, py * unit, 6);
      continue;
    }
    if (shot || missile) {
      const flying = sprite(
        "bean-case-fly",
        chest,
        cx,
        (py + r.h / 2) * unit,
        6,
      );
      if (flying) {
        flying.center.set(0.5, 0.5);
        const dir = shot
          ? shot.dx >= 0
            ? -1
            : 1
          : missile && 6.6 < missile.startX
            ? 1
            : -1;
        const age = shot
          ? 90 - shot.life + alpha
          : (missile?.life ?? 0) + alpha;
        flying.material.rotation = dir * age * 0.24;
      }
    } else {
      sprite("bean-case", chest, cx, py * unit, 6);
    }
  }
  if (wind && w.tick % 120 < 48)
    for (const t of e.enemies) {
      if (visible(t) && !e.removed.has(t.id))
        sprite("sight" + f, () => halo(f, gold), mid(t), t.y * unit - 4, 5);
    }
  if (p.carried)
    sprite(
      "bean-case",
      chest,
      p.position.x * unit,
      (p.position.y + 1.6) * unit,
      6,
    );
  if (p.spark || p.parry) {
    const a = p.parry ? mint : gold;
    sprite(
      "counter" + a + f,
      () => {
        if (p.parry) return halo(f, a, 22);
        const pix = new Pixels(48, 48);
        for (let i = 0; i < 8; i++) {
          const d = 12 + f * 3;
          const x = 23 + d * Math.sin(i * 0.785),
            y = 23 + d * Math.cos(i * 0.785);
          pix.box(x - 2, y, 6, 2, gold);
          pix.box(x, y - 2, 2, 6, ivory);
        }
        return pix.outline();
      },
      p.position.x * unit,
      p.position.y * unit - 7,
      8,
    );
  }
  if (l.secretWall && !e.removed.has(l.secretWall.id)) {
    sprite(
      "cracked-brass",
      () => {
        const a = new Pixels(15, 48);
        a.frame(0, 0, 15, 48, copper);
        a.box(1, 1, 3, 46, gold);
        for (let i = 0; i < 48; i++)
          a.box(6 + Math.sin(i * 0.5) * 3, i, 3, 1, ink);
        return a;
      },
      mid(l.secretWall),
      l.secretWall.y * unit,
      3,
    );
  }
}
