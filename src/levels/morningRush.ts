import type { Act, LevelDefinition, Pickup, Rect } from "./LevelDefinition";
function slab(id: string, x: number, top: number, w: number, h = 0.6): Rect {
  return { id, x, y: top - h, w, h };
}
function ground(x: number, end: number, top = 0) {
  return slab("street-" + x, x, top, end - x, 8 + top);
}
function beans(act: Act, ...points: [number, number][]): Pickup[] {
  return points.map(([x, y]) => ({
    id: "bean-" + x,
    act,
    kind: "bean",
    x,
    y,
    w: 0.45,
    h: 0.55,
  }));
}
function cup(act: Act, x: number, y: number): Pickup {
  return { id: "cup-" + act, act, kind: "golden_cup", x, y, w: 0.7, h: 0.8 };
}
export const originalMorningRush: LevelDefinition = {
  id: "morning-rush-01",
  version: 1,
  spawn: { x: 0, y: 0 },
  deathY: -6,
  acts: [
    { act: 1, name: "Street Approach", x: 0 },
    { act: 2, name: "Café Rooftops", x: 120 },
    { act: 3, name: "Final Rush", x: 240 },
  ],
  platforms: [
    ground(-10, 50),
    ground(52, 94),
    ground(96, 152),
    ground(152, 162, -2),
    ground(162, 216),
    ground(218, 266),
    ground(268, 296),
    ground(298, 330),
    ground(333, 361),
    ground(363, 388),
    { ...slab("counter", 132, 3.6, 9), dropThrough: true },
    { ...slab("shelf", 174, 3.6, 10), dropThrough: true },
    slab("tunnel-step", 160, -1, 2, 1),
  ],
  grate: slab("break-lane", 152, 0, 10),
  roofs: [
    slab("terrace", 37, 3.6, 32),
    slab("balcony", 71, 4.5, 19),
    slab("roof", 141, 3.6, 28),
    slab("loft", 169, 3.6, 28),
    slab("pocket", 180, 8, 7),
    slab("chimney", 202, 6, 12),
    slab("ridge", 289, 4, 21),
    slab("spire", 313, 5, 11),
  ],
  awnings: [
    [7, 1.5],
    [18, 1.6],
    [31, 1.6],
    [66, 4.6],
    [83, 1.6],
    [126, 1.5],
    [145, 1.6],
    [193, 4.8],
    [208, 1.5],
    [246, 1.5],
    [261, 1.6],
    [283, 1.6],
    [307, 5],
    [327, 1.5],
    [345, 1.6],
    [357, 1.5],
  ].map(([x, y]) => ({ ...slab("awning-" + x, x, y, 4, 0.3), impulse: 14 })),
  enemies: [
    [22, 27, 0],
    [72, 78, 0],
    [101, 107, 0],
    [148, 150, 0],
    [175, 180, 3.6],
    [189, 195, 0],
    [224, 230, 0],
    [250, 256, 0],
    [274, 279, 0],
    [301, 306, 0],
    [315, 321, 5],
    [337, 343, 0],
    [368, 374, 0],
  ].map(([x, end, y]) => ({
    id: "mug-" + x,
    type: "mug",
    x,
    y,
    w: 0.85,
    h: 0.86,
    patrolMinX: x,
    patrolMaxX: end,
    speed: x >= 240 ? 2 : 1.25,
  })),
  hazards: [
    34, 60, 89, 112, 137, 166, 181, 199, 211, 234, 258, 287, 311, 325, 351, 377,
  ].map((x, i) => ({
    id: "hazard-" + x,
    x,
    y: 0,
    w: 1.1,
    h: [0.22, 0.9, 1.15][i % 3],
    type: i % 3 === 0 ? "spill" : i % 3 === 1 ? "sign" : "steam",
  })),
  collectibles: [
    ...beans(
      1,
      [6, 1],
      [8, 2],
      [11, 3],
      [14, 1],
      [39, 4],
      [45, 4],
      [49, 4],
      [56, 4],
      [65, 4],
      [53, 0.5],
      [76, 5],
      [97, 0.6],
    ),
    cup(1, 81, 5),
    ...beans(
      2,
      [128, 2],
      [135, 4],
      [148, 4],
      [154, 0.5],
      [156, -1.6],
      [158, -1.6],
      [163, 4],
      [171, 4],
      [188, 0.6],
      [197, 6],
      [205, 6.5],
      [219, 0.5],
    ),
    cup(2, 183, 8.5),
    ...beans(
      3,
      [247, 2],
      [264, 2],
      [268, 1],
      [281, 0.6],
      [293, 4.5],
      [299, 4.5],
      [310, 6],
      [314, 5.5],
      [332, 2],
      [347, 2],
      [362, 2],
      [375, 0.5],
    ),
    cup(3, 322, 5.5),
  ],
  powerUps: [
    { id: "cream", kind: "whipped_cream_shield", x: 16, y: 0.4, w: 0.85, h: 1 },
    { id: "foam", kind: "whipped_cream_shield", x: 123, y: 0.4, w: 0.85, h: 1 },
    { id: "double", kind: "double_espresso", x: 272, y: 0.45, w: 0.85, h: 1 },
  ],
  checkpoint: {
    id: "tape",
    x: 120,
    y: 0,
    w: 1,
    h: 14,
    spawn: { x: 121, y: 0 },
  },
  secretExit: { id: "tube", legacyStomp: true, x: 209, y: 6, w: 2, h: 0.5 },
  goal: { id: "bell", x: 382, y: 0, w: 2, h: 14 },
};

export const previousMorningRush: LevelDefinition = {
  ...originalMorningRush,
  version: 2,
  secretExit: { id: "tube", x: 200.25, y: 6, w: 1.5, h: 0.5 },
  roofs: [
    ...originalMorningRush.roofs.map((r) =>
      r.id === "chimney"
        ? slab("chimney", 199, 6, 15)
        : r.id === "spire"
          ? slab("spire", 312, 5, 12)
          : r,
    ),
    // Return to the high cup from the loft even after defeating the mug.
    slab("loft-step", 188, 5.2, 3.5),
    slab("pocket-step", 185, 6.7, 3.5),
  ],
};

export const morningRush: LevelDefinition = {
  ...previousMorningRush,
  kit: "awning_spin",
  version: 3,
  theme: "market",
  secretExit: undefined,
  hazards: previousMorningRush.hazards.map((h) =>
    h.type === "steam" ? { ...h, type: "sign", h: 0.9 } : h,
  ),
};
