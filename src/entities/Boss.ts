import type { Rect } from "../levels/LevelDefinition";
export const seals = ["express", "crate", "siren"] as const;
export type Seal = (typeof seals)[number];
export type BossId = Seal | "joel";
export type Attack =
  "charge" | "cup" | "steam" | "drop" | "surge" | "slam" | "wave";
export interface BossSpec {
  id: BossId;
  name: string;
  hp: number;
  pattern: readonly Attack[];
}
export class Boss {
  hp: number;
  phase = 1;
  mode: "warning" | "attack" | "open" | "stunned" = "warning";
  ticks = 0;
  index = 0;
  origin = 10;
  target = 3;
  body: Rect = { id: "engine", x: 10, y: 0, w: 2, h: 1.5 };
  hazards: Rect[] = [];
  constructor(readonly spec: BossSpec) {
    this.hp = spec.hp;
  }
  get attack() {
    return this.spec.pattern[this.index];
  }
  get warning() {
    return 84 - 16 * this.phase;
  }
  get duration() {
    return this.attack === "slam"
      ? 108
      : this.attack === "cup"
        ? 80
        : 66 - 6 * this.phase;
  }
  get direction() {
    return this.origin === 10 ? -1 : 1;
  }
}
