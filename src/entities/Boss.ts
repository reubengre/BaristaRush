import type { Rect } from "../levels/LevelDefinition";
export const seals = ["siren", "express", "crate"] as const;
export type Seal = (typeof seals)[number];
export type BossId = Seal | "joel";
export type Attack =
  | "sweep"
  | "cups"
  | "jets"
  | "valves"
  | "cargo"
  | "claw"
  | "clap"
  | "stars"
  | "flood"
  | "geysers"
  | "siren sweep"
  | "mirror"
  | "crash";
export interface BossSpec {
  id: BossId;
  name: string;
  hp: number;
  pattern: readonly Attack[];
  lid?: { height: number; depth: number; openTicks: number };
}
const flood = ["flood", "geysers", "siren sweep"] as const;
const rhythm = ["mirror", "mirror", "mirror", "mirror", "crash"] as const;
export const vents = [3, 7, 11];
export class Boss {
  hp: number;
  phase = 1;
  mode: "warning" | "attack" | "open" | "stunned" = "warning";
  ticks = 0;
  index = 0;
  origin = 10;
  target = 3;
  body: Rect;
  missile?: Rect & { life: number; startX: number; startY: number };
  get valveX() {
    return this.body.x + (this.body.x > 6 ? 0 : 2);
  }
  get weakY() {
    return this.spec.id === "express"
      ? 0.75
      : this.spec.id === "crate"
        ? 2.85
        : this.phase === 1
          ? 1.65
          : this.phase === 2
            ? 2.2
            : 3;
  }
  get openTicks() {
    return (
      this.spec.lid?.openTicks ??
      (this.spec.id === "joel" && this.phase === 1 ? 90 : 210)
    );
  }
  get windup() {
    return (
      this.spec.id === "express" && this.mode === "attack" && this.ticks >= 110
    );
  }
  hazards: Rect[] = [];
  crates: Rect[] = [];
  constructor(readonly spec: BossSpec) {
    this.hp = spec.hp;
    if (spec.id === "crate" || spec.id === "joel") this.origin = 6;
    this.body = {
      id: "engine",
      x: this.origin,
      y: 0,
      w: 2,
      h: { siren: 3.4, express: 1.5, crate: 3.7, joel: 3 }[spec.id],
    };
  }
  get defeated() {
    return this.hp === 0;
  }
  get invulnerableTicks() {
    return this.mode === "stunned" ? Math.max(0, 52 - this.ticks) : 0;
  }
  get pattern() {
    return this.spec.id !== "joel" || this.phase === 1
      ? this.spec.pattern
      : this.phase === 2
        ? flood
        : rhythm;
  }
  get attack() {
    return this.pattern[Math.max(0, this.index)];
  }
  get warning() {
    return this.attack === "crash" || this.phase === 3
      ? 36
      : this.phase === 2
        ? 42
        : 48;
  }
  get duration() {
    return this.attack === "mirror"
      ? 24
      : this.attack === "crash"
        ? 42
        : this.attack === "flood"
          ? 120
          : this.spec.id === "express"
            ? 200
            : 84;
  }
  get direction() {
    return this.origin > 6 ? -1 : 1;
  }
  get fromLeft() {
    return this.index % 2 === 0;
  }
  get aim() {
    return this.attack === "mirror" && !this.fromLeft
      ? 14 - this.target
      : this.target;
  }
}
