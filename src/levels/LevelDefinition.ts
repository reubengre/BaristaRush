import type { Theme } from "../campaign/Districts";
export type Point = { x: number; y: number };
export type Rect = Point & { id: string; w: number; h: number };
export type Act = 1 | 2 | 3;
export type Enemy = Rect & {
  type: "mug" | "boiler" | "crab" | "sentinel";
  patrolMinX: number;
  patrolMaxX: number;
  speed: number;
};
export type Pickup = Rect & { act: Act; kind: "bean" | "golden_cup" };
export type PowerUp = Rect & {
  kind: "double_espresso" | "whipped_cream_shield";
};
export interface LevelDefinition {
  kit?: import("./DistrictMechanics").Mechanic;
  hooks?: Rect[];
  scalding?: Rect[];
  water?: Rect[];
  loose?: Rect[];
  updrafts?: Rect[];
  wind?: Rect[];
  secretWall?: Rect;
  brass?: Rect[];
  seals?: Rect[];
  vents?: Rect[];
  pads?: (Rect & { kind: "gold" | "dash" })[];
  boss?: import("../entities/Boss").BossSpec;
  theme?: Theme;
  totalBeans?: number;
  totalGoldenCups?: number;
  id: string;
  version: number;
  spawn: Point;
  deathY: number;
  platforms: (Rect & { dropThrough?: boolean; cracked?: boolean })[];
  goal: Rect;
  acts: { act: Act; name: string; x: number }[];
  roofs: Rect[];
  awnings: (Rect & { impulse: number })[];
  enemies: Enemy[];
  hazards: (Rect & { type: "spill" | "steam" | "sign" })[];
  collectibles: Pickup[];
  powerUps: PowerUp[];
  checkpoint?: Rect & { spawn: Point };
  grate?: Rect;
  secretExit?: Rect & { legacyStomp?: boolean };
}
