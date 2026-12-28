import { districtCourse } from "./DistrictMechanics";
import type { Act, LevelDefinition, Rect } from "./LevelDefinition";
import { districts, type District } from "../campaign/Districts";
export type Stage = LevelDefinition & {
  theme: District["theme"];
  totalBeans: number;
  totalGoldenCups: 3;
};
type Feature =
  | "spill"
  | "steam"
  | "sign"
  | "mug"
  | "step"
  | "gap"
  | "tower"
  | "chain"
  | "spin"
  | "hatch"
  | "pocket"
  | "terrace";
type Section = [name: string, ...features: [Feature, number][]];
export interface Plan {
  id: string;
  totalBeans: number;
  // Optional continuation of the high route past the cup, over the next obstacle.
  skywalks: [
    start: number,
    top: number,
    width: number,
    guard?: "mug" | "steam",
  ][];
  end: number;
  checkpoint: number;
  espresso: number;
  shield: number;
  secret?: [left: number, top: number];
  sections: [Section, Section, Section];
}
// Coordinates are authored in world units. Each feature owns its visible geometry,
// rewards and trigger bounds. Gaps and pockets cut the pavement after layout.
export function course(district: District["id"], plan: Plan) {
  const previous = layout(district, plan, 2);
  return {
    ...districtCourse(previous, district),
    previous,
    legacy: layout(district, plan, 1),
  };
}

// Replay the original geometry for br-5.1 input logs, including patrols and triggers.
function layout(district: District["id"], plan: Plan, version: 1 | 2): Stage {
  const current = version === 2;
  const { id, sections, end, checkpoint, shield, espresso } = plan;
  const theme = districts[district - 1].theme;
  const cuts: [number, number][] = [];
  const rect = (
    name: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ): Rect => ({ id: id + "-" + name, x, y, w, h });
  const l: Stage = {
    id,
    version,
    theme,
    totalBeans: plan.totalBeans,
    totalGoldenCups: 3,
    spawn: { x: 0, y: 0 },
    deathY: -6,
    platforms: [],
    awnings: [],
    roofs: [],
    enemies: [],
    hazards: [],
    collectibles: [],
    acts: sections.map(([name, ...features], i) => ({
      act: (i + 1) as Act,
      name,
      x: i === 0 ? 0 : features[0][1] - 6,
    })),
    checkpoint: {
      ...rect("tape", checkpoint, 0, 1, 18),
      spawn: { x: checkpoint + 0.5, y: 0 },
    },
    powerUps: [
      { ...rect("cream", shield, 0.45, 0.85, 1), kind: "whipped_cream_shield" },
      { ...rect("double", espresso, 0.45, 0.85, 1), kind: "double_espresso" },
    ],
    goal: rect("bell", end, 0, 2, 18),
  };
  function roof(x: number, top: number, w: number) {
    l.roofs.push(rect("ledge-" + x, x, top - 0.6, w, 0.6));
  }
  function pad(x: number, top = 1.5, extraLeft = 0) {
    l.awnings.push({
      ...rect(
        "spring-" + x,
        x - 1.75 - extraLeft,
        top - 0.3,
        3.5 + extraLeft,
        0.3,
      ),
      impulse: district === 2 ? 15 : 14,
    });
  }
  function patrol(x: number, y: number) {
    l.enemies.push({
      ...rect("bot-" + x + "-" + y, x, y, 0.85, 0.86),
      type: current
        ? (["mug", "boiler", "crab", "sentinel"] as const)[district - 1]
        : "mug",
      patrolMinX: x,
      patrolMaxX: x + 2.6,
      speed: [1.3, 1.7, 2.25, 2.55][district - 1],
    });
  }
  for (const [i, [, ...features]] of sections.entries()) {
    const act = (i + 1) as Act;
    const bean = (x: number, y: number) =>
      l.collectibles.push({
        ...rect("bean-" + x, x, y, 0.45, 0.55),
        act,
        kind: "bean",
      });
    const cup = (x: number, y: number) =>
      l.collectibles.push({
        ...rect("cup-" + act, x, y, 0.7, 0.8),
        act,
        kind: "golden_cup",
      });
    for (const [kind, x] of features) {
      switch (kind) {
        case "gap": {
          const width = [2, 2.5, 3.6, 3.2][district - 1];
          cuts.push([x, x + width]);
          bean(x - 1, 1.4);
          bean(x + width / 2, 2.6);
          bean(x + width, 1.4);
          break;
        }
        case "mug":
          patrol(x, 0);
          bean(x + 1, 2.4);
          bean(x + 3, 1.8);
          break;
        case "step":
          l.platforms.push({
            ...rect("crate-" + x, x, 0, 2.4, 1.3),
            cracked: current && district >= 2,
          });
          bean(x + 1, 2);
          break;
        case "spill":
        case "steam":
        case "sign":
          l.hazards.push({
            ...rect(
              "danger-" + x,
              x,
              0,
              1.1,
              kind === "steam" ? 1.15 : kind === "sign" ? 0.9 : 0.22,
            ),
            type: kind,
          });
          bean(x - 0.5, 1.9);
          bean(x + 1, 2.5);
          break;
        case "pocket":
          cuts.push([x, x + 9]);
          l.grate = rect("grate", x, -0.6, 9, 0.6);
          l.platforms.push(
            rect("cellar", x, -8, 9, 6.4),
            rect("out", x + 7, -1.6, 2, 0.8),
          );
          bean(x + 1, 0.5);
          bean(x + 2, -1.2);
          cup(x + 4, -1.1);
          bean(x + 6, -1.2);
          break;
        case "spin":
          // Jump through the perch, then spin off the patroller to the mezzanine.
          roof(x, 1.7, 10);
          patrol(x + 5, 1.7);
          // Keep a way up even after the patroller is gone.
          if (current) {
            roof(x + 1.25, 3.3, 3);
            roof(x + 4.5, 4.9, 3.5);
            roof(x + 7.5, 6.1, 10.5);
          } else roof(x + 9, 6.1, 9);
          bean(x + 1, 2.1);
          bean(x + 4, 3);
          bean(x + 9, 6.6);
          cup(x + 14, 6.7);
          break;
        case "chain":
          pad(x);
          // Catch a walking bounce under Heavy Roast as well as a full sprint.
          pad(x + 9, 4.5, current ? 4 : 0);
          if (current) roof(x + 8.25, 7, 15.75);
          else roof(x + 14, 7, 10);
          bean(x, 2.2);
          bean(x + 6, 5.4);
          bean(x + 11, 6.2);
          bean(x + 15, 7.6);
          cup(x + 19, 7.5);
          break;
        case "tower":
        case "terrace":
        case "hatch": {
          const height = kind === "tower" ? 5 : 3.6;
          pad(x);
          if (current) roof(x + 3.5, height, 15.5);
          else roof(x + 5, height, 14);
          if (kind === "tower") roof(x + 12, height + 1.7, 6);
          bean(x, 2);
          bean(x + 4, 4.3);
          bean(x + 8, height + 0.5);
          bean(x + 11, height + 0.5);
          cup(x + 16, height + (kind === "tower" ? 2.2 : 0.5));
          if (!current && kind === "hatch")
            l.secretExit = {
              ...rect("tube", x + 12, height, 2, 0.5),
              legacyStomp: true,
            };
          break;
        }
      }
    }
  }
  let left = -8;
  for (const [from, to] of [...cuts, [end + 6, end + 6]]) {
    l.platforms.push(rect("street-" + left, left, -8, from - left, 8));
    left = to;
  }
  for (const [start, top, width, guard] of plan.skywalks) {
    // Keep the far edge and guards fixed. Join the preceding upper ledge
    // with at most two units of air, measured from the last takeoff.
    const previous = l.roofs
      .filter((r) => r.x + r.w <= start && r.y + r.h >= 3.5)
      .sort((a, b) => b.x - a.x)[0];
    const gap = previous ? start - previous.x - previous.w : 0;
    const extra = current && gap <= 6 ? Math.max(0, gap - 2) : 0;
    roof(start - extra, top, width + extra);
    if (guard === "mug") patrol(start + 2, top);
    if (guard === "steam")
      l.hazards.push({
        ...rect("flue-" + start, start + width / 2, top, 1.1, 1.15),
        type: "steam",
      });
  }
  if (current && plan.secret)
    l.secretExit = rect("tube", ...plan.secret, 1.5, 0.5);
  if (current && district >= 3) {
    const roof = l.roofs.find((r) => r.w >= 10);
    if (roof)
      l.brass = [rect("brass", roof.x + roof.w - 1, roof.y + roof.h, 0.5, 2)];
    if (district === 4)
      l.pads = [6, checkpoint + 2].map((x) => ({
        ...rect("reserve-" + x, x, 0, 1.5, 0.25),
        kind: "gold",
      }));
  }
  return l;
}
