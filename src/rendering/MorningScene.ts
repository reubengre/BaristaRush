import { Group, MathUtils } from "three";
import type { Game } from "../core/Game";
import { morningRush as l } from "../levels/morningRush";
import type { Rect } from "../levels/LevelDefinition";
import type { GameRenderer } from "./GameRenderer";
import { physics } from "../config/physics";

const cream = 0xffecc1,
  ink = 0x412124,
  gold = 0xffb615,
  red = 0xe63723,
  green = 0x087055;
export class MorningScene extends Group {
  private actors = new Map<string, Group>();
  private flag: Group;
  private aura = new Group();
  constructor(shape: GameRenderer["shape"]) {
    super();
    const actor = (b: Rect) => {
      const g = new Group();
      g.position.set(b.x + b.w / 2, b.y, 0);
      this.actors.set(b.id, g);
      this.add(g);
      return g;
    };
    for (const b of [...l.platforms, ...l.roofs]) {
      const x = b.x + b.w / 2,
        y = b.y + b.h;
      shape(this, b.h > 0.6 ? 0x904934 : green, x, y - b.h / 2, 0, b.w, b.h, 2);
      shape(this, ink, x, y - 0.32, 0, b.w, 0.18, 2.05);
      shape(this, cream, x, y - 0.09, 0, b.w, 0.18, 2.1);
      if (b.h > 2)
        for (let i = 1; i < b.w; i += 2) {
          shape(this, 0xb96942, b.x + i, y - 1.4, 1, 1.92, 1.7, 0.05);
          shape(this, 0x743426, b.x + i, y - 1.4, 1.05, 1.68, 1.46, 0.05);
        }
    }
    for (const a of l.awnings) {
      const g = actor(a);
      for (let i = 0; i < 10; i++) {
        const color = i % 2 ? cream : red,
          x = ((i - 4.5) * a.w) / 10;
        shape(g, color, x, 0.16, 0, a.w / 10, 0.28, 2);
        shape(g, color, x, 0, 0.94, 0.4, 0.48, 0.26, true);
      }
      shape(g, ink, 0, -0.08, 0, a.w, 0.12, 1.65);
    }
    for (const b of l.collectibles) {
      const g = actor(b);
      if (b.kind === "bean") {
        g.rotation.z = -0.45;
        shape(g, 0xffc04a, 0, 0.28, 0, 0.51, 0.7, 0.35, true);
        shape(g, 0x8b370e, 0, 0.28, 0.08, 0.43, 0.6, 0.33, true);
        shape(g, cream, 0, 0.28, 0.248, 0.055, 0.43, 0.04, true);
      } else {
        shape(g, gold, 0, 0.56, 0, 0.83, 0.8, 0.6, true);
        shape(g, ink, 0, 0.85, 0, 0.86, 0.14, 0.63, true);
        shape(g, gold, 0, 0.18, 0, 0.16, 0.3, 0.2);
        shape(g, gold, 0, 0.05, 0, 0.65, 0.12, 0.4);
        for (const n of [-1, 1])
          shape(g, gold, n * 0.43, 0.64, 0, 0.32, 0.4, 0.3, true);
        shape(g, cream, 0, 0.61, 0.3, 0.24, 0.24, 0.045).rotation.z = 0.78;
      }
    }
    for (const b of l.enemies) {
      const g = actor(b);
      shape(g, red, 0, 0.44, 0, 0.8, 0.69, 0.66);
      shape(g, ink, 0, 0.82, 0, 0.9, 0.13, 0.78);
      shape(g, red, 0.44, 0.52, 0, 0.4, 0.45, 0.35, true);
      for (const n of [-1, 1]) {
        shape(g, ink, n * 0.24, 0.1, 0, 0.31, 0.2, 0.54, true);
        shape(g, cream, n * 0.16, 0.51, 0.34, 0.21, 0.18, 0.05, true);
        shape(g, ink, n * 0.16, 0.62, 0.38, 0.28, 0.08, 0.06).rotation.z =
          n * 0.38;
      }
    }
    for (const b of l.hazards) {
      const g = actor(b);
      shape(g, ink, 0, 0.09, 0, 1.2, 0.2, 1, true);
      if (b.type === "steam") {
        for (const dx of [-0.32, 0, 0.32])
          shape(g, 0xff7840, dx, 0.61, 0, 0.31, 1.05, 0.4, true);
      } else if (b.type === "sign") {
        shape(g, gold, 0, 0.48, 0, 0.8, 0.87, 0.5);
        shape(g, ink, 0, 0.58, 0.28, 0.13, 0.36, 0.06);
        shape(g, ink, 0, 0.29, 0.28, 0.13, 0.13, 0.06);
      } else
        for (const dx of [-0.31, 0, 0.31])
          shape(g, red, dx, 0.18, 0.1, 0.23, 0.19, 0.3, true);
    }
    for (const b of l.powerUps) {
      const g = actor(b);
      const creamPower = b.kind === "whipped_cream_shield";
      shape(g, creamPower ? 0x168aba : 0xff7914, 0, 0.35, 0, 0.81, 0.67, 0.62);
      shape(g, cream, 0, 0.65, 0, 0.92, 0.13, 0.72);
      if (creamPower) {
        for (let i = 0; i < 3; i++)
          shape(
            g,
            0xffffff,
            0,
            0.76 + i * 0.13,
            0,
            0.8 - i * 0.23,
            0.36,
            0.58,
            true,
          );
      } else shape(g, ink, 0, 0.78, 0, 0.8, 0.2, 0.65);
      shape(
        g,
        creamPower ? cream : gold,
        0,
        0.35,
        0.34,
        0.31,
        0.31,
        0.05,
      ).rotation.z = 0.78;
    }
    const grate = actor(l.grate!);
    for (let i = -4.75; i < 5; i += 0.5)
      shape(grate, i % 1 === 0.25 ? gold : ink, i, 0.31, 0, 0.46, 0.6, 2);
    const gate = actor(l.secretExit!);
    shape(gate, 0x14cd76, 0, -0.06, 0, 2, 0.42, 2.4);
    for (let j = 0; j < 2; j++)
      for (const n of [-1, 1])
        shape(
          gate,
          0x0ba55a,
          n * 0.24,
          1 + j * 0.5,
          0,
          0.66,
          0.2,
          0.2,
        ).rotation.z = n * 0.6;
    const post = actor(l.checkpoint!);
    shape(post, ink, 0, 1.8, -0.6, 0.12, 3.6, 0.14);
    this.flag = new Group();
    post.add(this.flag);
    shape(this.flag, green, 0.65, 0, -0.6, 1.3, 0.8, 0.14);
    for (let i = 0; i < 6; i++)
      shape(
        this.flag,
        cream,
        i * 0.2 + 0.1,
        i % 2 ? 0.16 : -0.16,
        -0.5,
        0.2,
        0.32,
        0.1,
      );
    const bell = actor(l.goal);
    shape(bell, green, 0, 0.4, -0.6, 2, 0.8, 0.7);
    shape(bell, gold, 0, 1.05, -0.55, 1.6, 1.1, 0.9, true);
    shape(bell, ink, 0, 0.89, -0.52, 1.85, 0.16, 1);
    shape(bell, gold, 0, 1.65, -0.55, 0.27, 0.22, 0.24, true);
    this.add(this.aura);
    for (let i = 0; i < 14; i++)
      shape(
        this.aura,
        i % 2 ? cream : gold,
        Math.cos(i * 0.449) * 0.8,
        Math.sin(i * 0.449) * 0.91,
        0,
        0.11,
        0.11,
        0.11,
        true,
      );
  }
  update({ world, alpha }: Game, x: number, y: number) {
    const { entities: e, player: p, tick } = world;
    for (const b of e.enemies)
      this.actors.get(b.id)!.position.x =
        MathUtils.lerp(b.previousX, b.x, alpha) + b.w / 2;
    for (const [id, g] of this.actors)
      g.visible = !e.removed.has(id) && Math.abs(g.position.x - x) < 50;
    for (const a of l.awnings)
      this.actors.get(a.id)!.scale.y =
        1 -
        0.8 *
          Math.sin(
            (Math.PI * (e.compressed.get(a.id) ?? 0)) / physics.compression,
          );
    this.flag.position.y = e.checkpoint ? 3.2 : 1;
    this.aura.visible = p.tier > 1 || p.immunity > 0;
    this.aura.position.set(x, y + 0.7, 0.5);
    this.aura.rotation.z = tick * (p.espresso ? 0.14 : 0.025);
  }
}
