import type { LevelDefinition } from "./LevelDefinition";
export const level: LevelDefinition = {
  acts: [],
  roofs: [],
  awnings: [],
  enemies: [],
  hazards: [],
  collectibles: [],
  powerUps: [],
  id: "dev-test-01",
  version: 1,
  spawn: { x: 0, y: 0 },
  deathY: -6,
  platforms: [
    { id: "start", x: -8, y: -8, w: 18, h: 8 },
    { id: "canopy", x: 3, y: 2.5, w: 2, h: 0.6 },
    { id: "landing", x: 12, y: -8, w: 5, h: 8 },
    { id: "wall", x: 17, y: -8, w: 4, h: 9.5 },
    { id: "high", x: 21, y: -8, w: 4, h: 11 },
    { id: "finish", x: 25, y: -8, w: 12, h: 7 },
  ],
  goal: { id: "open", x: 32, y: -1, w: 1.6, h: 4 },
};
