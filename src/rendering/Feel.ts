import type { Sprite } from "three";
import type { World } from "../simulation/World";
import type { Cue } from "../core/Cues";
import type { Preferences } from "../storage/Preferences";
import { Pixels, ivory, gold } from "./Pixels";
import { unit } from "./CameraController";

type Draw = (
  key: string,
  make: () => Pixels,
  x: number,
  y: number,
  z: number,
) => Sprite;
export class Feel {
  private world?: World;
  private squash = 0;
  private shake = 0;
  private particles: { x: number; y: number; age: number; ripple: boolean }[] =
    [];
  constructor(private prefs: Preferences) {}
  get reduced() {
    return this.prefs.reduced;
  }
  cue(event: Cue, w: World) {
    if (this.world !== w) this.reset(w);
    if (this.reduced) return;
    const ripple = event === "spring" || event === "awning";
    if (event === "land" || event === "slam" || ripple) {
      this.squash = event === "slam" ? -0.25 : -0.13;
      this.particles.push({ ...w.player.position, age: 0, ripple });
    }
    if (event === "jump" || event === "spin" || event === "dive")
      this.squash = 0.14;
    if (this.prefs.shake && ["slam", "hit", "defeat"].includes(event))
      this.shake = event === "defeat" ? 160 : 95;
  }
  private reset(w: World) {
    this.world = w;
    this.squash = this.shake = 0;
    this.particles = [];
  }
  advance(w: World, ms: number) {
    if (w !== this.world || this.reduced) this.reset(w);
    this.squash *= Math.exp(-ms / 70);
    this.shake = this.prefs.shake ? Math.max(0, this.shake - ms) : 0;
    for (const p of this.particles) p.age += ms;
    this.particles = this.particles.filter((p) => p.age < 220);
  }
  draw(draw: Draw, actor: Sprite | undefined) {
    if (actor && Math.abs(this.squash) > 0.005) {
      actor.scale.x = Math.round(actor.scale.x * (1 - this.squash * 0.7));
      actor.scale.y = Math.round(actor.scale.y * (1 + this.squash));
    }
    for (const p of this.particles) {
      const i = Math.floor(p.age / 45);
      for (const sign of [-1, 1]) {
        draw(
          "puff" + p.ripple + i,
          () => {
            const a = new Pixels(14, 8);
            if (p.ripple) {
              a.box(1, 4, 12 - i * 2, 2, gold);
              a.box(4, 1, 6 - i, 1, ivory);
            } else {
              a.oval(5, 4, 4 - i, 3 - Math.floor(i / 2), ivory);
              a.box(10, 2, 2, 2, ivory);
            }
            return a;
          },
          p.x * unit + sign * (8 + i * (p.ripple ? 7 : 4)),
          p.y * unit + i,
          7,
        );
      }
    }
    return this.shake
      ? Math.round((Math.sin(this.shake * 0.17) * this.shake) / 42)
      : 0;
  }
}
