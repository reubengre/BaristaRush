import { getActiveDistrictMechanic } from "../DistrictMechanics";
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
    kit: getActiveDistrictMechanic(district === 4 ? 5 : district),
    hooks:
      district >= 3
        ? [
            block("hook-left", 3.6, 6, 0.5, 0.5),
            block("hook-right", 10.4, 6, 0.5, 0.5),
          ]
        : [],
    wind:
      district === 4
        ? [
            block("west-wind", 0.5, 0, 1.5, 3.5),
            block("east-wind", 12, 0, 1.5, 3.5),
          ]
        : [],
    updrafts: district === 2 ? [block("exhaust", 0.2, 0, 1.3, 3.3)] : [],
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
              block("west-loft", 4.5, 3.2, 1.5, 0.3),
              block("choir", 5.5, 4.7, 3, 0.3),
              block("east-loft", 8.0, 3.2, 1.5, 0.3),
              block("east-walk", 9, 1.7, 3, 0.3),
            ]
          : [],
    ...(district === 4
      ? {
          vents: vents.map((x) =>
            block("grate" + x, x - 0.6, -0.22, 1.2, 0.22),
          ),
          seals: [4, 10].map((x) => block("seal" + x, x - 0.55, 0, 1.1, 0.18)),
          brass: [0, 13.6].map((x) => block("pillar" + x, x, 0, 0.4, 6.8)),
        }
      : {}),
    awnings:
      district === 2 || district === 3
        ? []
        : [0, 12.5].map((x) => ({
            ...block("spring" + x, x, 1, 1.5, 0.3),
            impulse: district === 4 ? 10 : 13,
          })),
    powerUps: [
      { ...block("cream", 3.6, 0.2, 0.8, 1), kind: "whipped_cream_shield" },
      ...(district === 4
        ? [
            {
              ...block("cream-west", 2.6, 2.2, 0.8, 1),
              kind: "whipped_cream_shield" as const,
            },
            {
              ...block("cream-east", 10.6, 2.2, 0.8, 1),
              kind: "whipped_cream_shield" as const,
            },
            {
              ...block("cream-choir", 6.6, 5.2, 0.8, 1),
              kind: "whipped_cream_shield" as const,
            },
          ]
        : []),
    ],
    acts: [],
    collectibles: [],
    hazards: [],
    enemies: [],
    // Inert marker outside the sealed room. Only boss HP can finish this level.
    goal: block("sealed", 16, 0, 1, 1),
  };
}
