import { districts, type District } from "../../campaign/Districts";
import type { BossSpec } from "../../entities/Boss";
import type { LevelDefinition } from "../LevelDefinition";

export function arena(
  district: District["id"],
  boss: BossSpec,
): LevelDefinition {
  const id = "arena-" + boss.id;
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
        ? [4, 8.5].map((x) => block("ledge" + x, x, 1.35, 1.5, 0.35))
        : [],
    awnings: [0, 12.5].map((x) => ({
      ...block("spring" + x, x, 1, 1.5, 0.3),
      impulse: 13,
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
