import { districts, type District } from "../../campaign/Districts";
import { vents, type BossSpec } from "../../entities/Boss";
import type { LevelDefinition } from "../LevelDefinition";

export function arena(
  district: District["id"],
  boss: BossSpec,
): LevelDefinition {
  const id = district === 4 ? "sunken-reserve-cathedral" : "arena-" + boss.id;
  const block = (key: string, x: number, y: number, w: number, h: number) => ({
    id: id + "-" + key,
    x,
    y,
    w,
    h,
  });
  return {
    id,
    boss,
    version: 1,
    theme: districts[district - 1].theme,
    spawn: { x: 4, y: 0 },
    deathY: -5,
    platforms: [
      block("floor", -2, -4, 18, 4),
      block("west", -2, 0, 2, 15),
      block("east", 14, 0, 2, 15),
    ],
    roofs:
      district === 2
        ? [
            block("west-rail", 1, 3.5, 2, 0.3),
            block("east-rail", 11, 3.5, 2, 0.3),
          ]
        : district === 4
          ? [
              block("west-walk", 2, 1.7, 3, 0.3),
              block("choir", 5.5, 4.7, 3, 0.3),
              block("east-walk", 9, 1.7, 3, 0.3),
            ]
          : [],
    ...(district === 4
      ? {
          vents: vents.map((x) =>
            block("grate" + x, x - 0.6, -0.22, 1.2, 0.22),
          ),
          seals: [4, 10].map((x) => block("seal" + x, x - 0.55, 0, 1.1, 0.18)),
          pads: [2.5, 6, 7.5, 10.5].map((x, i) => ({
            ...block("pad" + i, x, i === 0 || i === 3 ? 2 : 5, 1, 0.28),
            kind: i === 0 || i === 3 ? ("dash" as const) : ("gold" as const),
          })),
          brass: [0, 13.6].map((x) => block("pillar" + x, x, 0, 0.4, 6.8)),
        }
      : {}),
    awnings: [0, 12.5].map((x) => ({
      ...block("spring" + x, x, 1, 1.5, 0.3),
      impulse: district === 4 ? 10 : 13,
    })),
    powerUps: [
      { ...block("cream", 3.6, 0.2, 0.8, 1), kind: "whipped_cream_shield" },
    ],
    acts: [],
    collectibles: [],
    hazards: [],
    enemies: [],
    // Inert marker outside the sealed room. Only boss HP can finish this level.
    goal: block("sealed", 16, 0, 1, 1),
  };
}
