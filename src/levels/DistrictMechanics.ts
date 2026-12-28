import type { Rect } from "./LevelDefinition";
import type { Stage } from "./course";
const kits = [
  "awning_spin",
  "vent_dash",
  "hook_crate",
  "wind_parry",
  "finale_cycle",
] as const;
export type Mechanic = (typeof kits)[number];
export function getActiveDistrictMechanic(districtId: number): Mechanic {
  const kit = kits[districtId - 1];
  if (!kit) throw new RangeError("Unknown district");
  return kit;
}
export function phaseKit(phase: number) {
  return getActiveDistrictMechanic(phase === 1 ? 1 : phase + 1);
}
export function blowing(tick: number) {
  return tick % 120 < 90;
}

// Keep the authored acts, pickups and patrols. Replace the support geometry
// under their routes, leaving historical courses untouched for recorded runs.
export function districtCourse(source: Stage, d: number): Stage {
  const id = source.id;
  const box = (
    name: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ): Rect => ({ id: id + "-" + name, x, y, w, h });
  const l: Stage = {
    ...source,
    version: 3,
    kit: getActiveDistrictMechanic(d),
    secretExit: undefined,
    hazards: source.hazards.map((h) =>
      h.type === "steam" ? { ...h, type: "sign" as const, h: 0.9 } : h,
    ),
  };
  if (d === 1) {
    if (id === "pastry-alley") l.secretExit = box("door", 41, 6.7, 1.7, 0.5);
    return l;
  }
  l.awnings = [];
  l.pads = [];
  l.brass = [];
  l.powerUps = l.powerUps.filter((p) => p.kind === "whipped_cream_shield");
  const chasms: Rect[] = [];
  const flows: Rect[] = [],
    hooks: Rect[] = [],
    water: Rect[] = [],
    loose: Rect[] = [];
  const streets = source.platforms.filter((b) => b.id.includes("-street-"));
  l.platforms = source.platforms.map((b) => {
    if (!streets.includes(b)) return { ...b, cracked: d === 2 && b.cracked };
    const prev = streets[streets.indexOf(b) - 1];
    if (!prev || prev.x + prev.w === l.grate?.x) return b;
    const x = prev.x + prev.w;
    const span = d === 2 ? 8.1 : 9;
    if (d === 2) chasms.push(box("scald" + x, x, -4, span, 3));
    // Keep each arc over the actual landing instead of the old street cut.
    l.collectibles = l.collectibles.map((c) => {
      if (c.kind !== "bean" || c.x <= x || c.x > b.x || c.y > 3) return c;
      const landing = c.x === b.x ? x + span : x + span / 2;
      return {
        ...c,
        x: landing,
        act: l.acts.filter((a) => a.x <= landing).at(-1)!.act,
      };
    });
    if (d === 3) {
      hooks.push(box("swing" + x, x + 4, 5.6, 0.6, 0.6));
      water.push(box("water" + x, x, -4, span, 2.8));
    }
    if (d === 4) flows.push(box("stream" + x, x - 0.6, 0.2, 6, 3));
    return { ...b, x: x + span, w: b.w - (x + span - b.x) };
  });
  for (const a of source.awnings.filter((a) => a.y < 2)) {
    const x = a.x + a.w / 2;
    if (d === 3) hooks.push(box("hoist" + x, x + 2, 6, 0.6, 0.6));
    else flows.push(box("lift" + x, x - 1.6, 0, 3.2, d === 2 ? 8.6 : 6.7));
  }
  for (const r of source.roofs.filter((r) => r.w === 10 && r.y < 1.5)) {
    if (d === 3) hooks.push(box("hoist" + r.x, r.x + 3, 6, 0.6, 0.6));
    else flows.push(box("lift" + r.x, r.x, 0, 3, d === 2 ? 7.5 : 5));
  }
  if (d === 2) {
    l.updrafts = flows;
    l.scalding = chasms;
    if (!l.platforms.some((p) => p.cracked))
      l.platforms.push({
        ...box("crate-valve", l.checkpoint!.x + 4, 0, 1.5, 1.3),
        cracked: true,
      });
    if (id === "loading-dock") {
      flows.push(box("chimney", 100, 5, 2.6, 4));
      l.roofs = [...l.roofs, box("hatch-deck", 103, 8.5, 7, 0.5)];
      l.secretExit = box("hatch", 107, 9, 1.6, 0.5);
    }
  }
  if (d === 3) {
    l.hooks = hooks;
    l.water = water;
    l.loose = loose;
    for (const e of l.enemies)
      loose.push(box("sack" + e.id, e.x - 3, e.y, 1, 0.9));
    if (id === "tide-market") {
      l.roofs = [...l.roofs, box("alcove", 119, -1.35, 4, 0.45)];
      l.secretExit = box("dock", 120, -0.9, 2, 0.5);
    }
  }
  if (d === 4) {
    l.wind = flows;
    for (const f of flows.filter((f) => f.h > 4)) {
      l.brass.push(box("wall" + f.x, f.x - 1, 3.6, 0.55, 2.6));
    }
    if (id === "emerald-span") {
      l.roofs = l.roofs.map((r) =>
        r.x + r.w === 150 ? { ...r, w: r.w + 3 } : r,
      );
      l.enemies = [
        ...l.enemies,
        {
          ...box("sentry", 151, 7, 0.85, 0.86),
          type: "sentinel",
          patrolMinX: 151,
          patrolMaxX: 152,
          speed: 1,
        },
      ];

      l.secretWall = box("fracture", 149, 7, 0.6, 2);
      l.platforms.push(l.secretWall);
      l.secretExit = box("arch", 150, 7, 1.5, 0.5);
    }
  }
  return l;
}
