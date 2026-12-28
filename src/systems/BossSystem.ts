import { vents, type Boss } from "../entities/Boss";
import { above, crosses } from "../simulation/Collision";
import type { Player } from "../simulation/World";
import { bounce, damage } from "./EntitySystem";

// Local time is sampled in integer ticks. Targeting locks on the first warning tick.
function attack(b: Boss) {
  const t = b.ticks / b.duration;
  const shot = (x: number, y: number, w: number, h: number) =>
    b.hazards.push({ id: b.attack, x: x - w / 2, y, w, h });
  switch (b.attack) {
    case "sweep":
      shot(11 - 11 * t, 0, 1.7, 0.72);
      break;
    case "cups":
      for (const distance of [4, 7, 10])
        shot(11 - distance * t, (1 - t) * (1.6 + 13 * t), 0.66, 0.72);
      break;
    case "jets":
    case "valves": {
      const u = Math.min(1, b.ticks / 66);
      if (u < 1) {
        if (b.attack === "jets")
          shot(b.origin + 1 + b.direction * 11 * u, 0, 2, 0.7);
        else
          for (const x of [b.target, 14 - b.target])
            shot(x, 7 * (1 - u * u), 0.9, 0.9);
      }
      // The boiler runs to the opposite bumper before the hatch opens.
      b.body.x = b.origin + b.direction * 8 * Math.max(0, (b.ticks - 66) / 44);
      break;
    }
    case "cargo":
      if (b.phase === 1) {
        b.crates = [1.7, 3.3, 4.9].map((x, i) => ({
          id: "cargo" + i,
          x,
          y: (i + 1) * 0.95 - 0.55 + Math.max(0, 6 - 12 * t + i),
          w: 1.5,
          h: 0.55,
        }));
      } else for (const x of [3, 11]) shot(x, 7 * (1 - t * t), 1.4, 1.2);
      break;
    case "claw": {
      const u = 2 * t - 1;
      shot(7 + 5 * u, 0.6 + 3 * u * u, 1.1, 1.1);
      break;
    }
    case "clap":
      for (const side of [-1, 1]) shot(7 + side * 6 * (1 - t), 0, 1.25, 1.25);
      break;
    case "stars":
      for (const d of [-6, -4, -2, 2, 4, 6])
        shot(7 + d * t, (1 - t) * (3 + 12 * t), 0.64, 0.64);
      break;
    case "flood":
      shot(7, 0, 14, Math.max(0.1, Math.min(1.5, t * 6, (1 - t) * 6)));
      break;
    case "geysers":
      for (const x of vents)
        shot(x, 0, 1.2, Math.min(4.5, t * 15, (1 - t) * 15));
      break;
    case "siren sweep":
      shot(14 * t, 1.65, 1.3, 1.2);
      break;
    case "mirror":
      shot(b.aim, 7 * (1 - t), 1.25, 1);
      break;
    case "crash":
      b.body.y = 4 * t * (1 - t) * 3;
      if (t > 0.7) shot(7, 0, 2 + (t - 0.7) * 38, 0.8);
      break;
  }
}
function next(b: Boss) {
  b.mode = "warning";
  b.origin = b.body.x;
  b.ticks = 0;
  b.index = (b.index + 1) % b.pattern.length;
}
function vulnerable(b: Boss, p: Player) {
  switch (b.spec.id) {
    case "siren":
      return true; // All descending landings count on the exposed lid.
    case "express":
      return p.dashed && p.movement === "ButtStomp";
    case "crate":
      return b.phase === 1 || (p.spring && p.dashed);
    case "joel":
      return true;
  }
}
export function stepBoss(b: Boss, p: Player) {
  if (b.defeated) return;
  b.ticks++;
  b.hazards = [];
  if (b.spec.id === "siren" && b.mode === "warning") b.body.h = 3.4;
  switch (b.mode) {
    case "warning":
      if (b.ticks === 1) b.target = p.position.x;
      if (b.ticks >= b.warning) {
        b.ticks = 0;
        b.mode = "attack";
      }
      break;
    case "attack":
      attack(b);
      if (b.ticks >= b.duration) {
        b.hazards = [];
        if (b.attack === "mirror" || b.attack === "geysers") next(b);
        else {
          b.mode = "open";
          b.ticks = 0;
          if (b.spec.lid) b.body.h = b.spec.lid.height;
        }
      }
      break;
    case "open":
    case "stunned":
      if (
        b.mode === "open"
          ? b.ticks >= (b.spec.lid?.openTicks ?? 210)
          : !b.invulnerableTicks
      )
        next(b);
      break;
  }
  if (b.mode === "stunned") return;
  const box = b.body,
    top = box.y + box.h;
  // Y increases upward. Test feet at the crossing, before the swept side check.
  const lid = b.mode === "open" ? b.spec.lid : undefined;
  const fall = p.previous.y - p.position.y;
  const t = fall > 0 ? Math.max(0, (p.previous.y - top) / fall) : 0;
  const feet = lid
    ? { x: p.previous.x + t * (p.position.x - p.previous.x), y: top }
    : p.position;
  if (
    b.mode === "open" &&
    p.velocity.y < 0 &&
    p.previous.y >= top - (lid?.depth ?? 0) &&
    p.position.y <= top &&
    above(feet, box)
  ) {
    const hit = vulnerable(b, p);
    bounce(p, top, 12);
    if (!hit) return;
    b.hp--;
    const phase =
      b.spec.id === "joel"
        ? Math.min(3, 1 + Math.floor((6 - b.hp) / 2))
        : b.hp * 2 <= b.spec.hp
          ? 2
          : 1;
    if (phase !== b.phase) {
      b.phase = phase;
      if (b.spec.id === "joel") b.index = -1;
      if (b.spec.id === "crate") {
        b.crates = [];
        b.body.h = 4.6;
      }
    }
    b.mode = "stunned";
    b.ticks = 0;
    if (!b.hp) return "LEVEL_COMPLETE";
    return;
  }
  const body = lid ? { ...box, h: box.h - lid.depth } : box;
  for (const h of [body, ...b.hazards])
    if (crosses(p.previous, p.position, h)) damage(p);
  if (p.movement === "Dead") return "DEAD";
}
