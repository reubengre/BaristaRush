import { vents, type Boss } from "../entities/Boss";
import { above, crosses } from "../simulation/Collision";
import type { Player } from "../simulation/World";
import { clink, bounce, damage } from "./EntitySystem";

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
      // The boiler runs to the opposite bumper before the side valve opens.
      b.body.x =
        b.origin +
        b.direction * 8 * Math.min(1, Math.max(0, (b.ticks - 66) / 44));
      break;
    }
    case "cargo":
      drop(b, t, 0);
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
      drop(b, t, 2);
      shot(7, 0, 14, Math.max(0.1, Math.min(1.45, 3 * t)));
      break;
    case "geysers":
      for (const x of vents)
        shot(x, 0, 1.2, Math.min(4.5, t * 15, (1 - t) * 15));
      break;
    case "siren sweep":
      shot(14 * t, 1.65, 1.3, 1.2);
      break;
    case "mirror":
      if (!b.missile) shot(b.aim, 7 * (1 - t), 1.25, 1);
      break;
    case "crash":
      b.body.y = 4 * t * (1 - t) * 3;
      if (t > 0.7) shot(7, 0, 2 + (t - 0.7) * 38, 0.8);
      break;
  }
}
function next(b: Boss) {
  b.mode = "warning";
  b.crates = [];
  b.origin = b.body.x;
  b.ticks = 0;
  b.index = (b.index + 1) % b.pattern.length;
}
function drop(b: Boss, t: number, y: number) {
  const xs = y ? [2.4, 3.6, 9.5] : [1.5, 3.5, 9.5];
  b.crates = xs.map((x, i) => ({
    id: "cargo" + i,
    x,
    y: y + Math.max(0, 6 - 11 * t + i),
    w: 1,
    h: 0.85,
  }));
}

function hit(b: Boss) {
  b.hp--;
  b.hazards = [];
  b.crates = [];
  b.missile = undefined;
  const phase =
    b.spec.id === "joel"
      ? Math.min(3, 1 + Math.floor((6 - b.hp) / 2))
      : b.hp * 2 <= b.spec.hp
        ? 2
        : 1;
  if (phase !== b.phase) {
    b.phase = phase;
    if (b.spec.id === "joel") b.index = -1;
  }
  b.mode = "stunned";
  b.ticks = 0;
  if (!b.hp) return "LEVEL_COMPLETE" as const;
}
function counter(b: Boss, p: Player) {
  if (b.missile) {
    const m = b.missile;
    const t = ++m.life / 18;
    m.x = m.startX + (6.6 - m.startX) * t;
    m.y =
      m.startY +
      (b.weakY - m.startY) * t +
      (m.id === "bean" ? 4 * t * (1 - t) : 0);
    if (t >= 1) return hit(b);
    return;
  }
  if (
    b.phase === 3 &&
    b.attack === "mirror" &&
    b.mode === "attack" &&
    p.parry
  ) {
    const star = b.hazards[0];
    if (
      star &&
      Math.abs(star.x + 0.625 - p.position.x) < 1.7 &&
      Math.abs(star.y - p.position.y - 0.7) < 1.65
    ) {
      b.missile = {
        ...star,
        id: "return",
        startX: star.x,
        startY: star.y,
        life: 0,
      };
      b.hazards = [];
      p.parry = 0;
      clink(p);
    }
  }
  if (b.mode !== "open") return;
  if (
    b.spec.id === "express" &&
    p.dash > 0 &&
    Math.abs(p.velocity.x) > 0 &&
    (p.position.x - b.valveX) * p.velocity.x <= 0 &&
    Math.abs(p.position.x - b.valveX) < 0.65 &&
    p.position.y < 1.22 &&
    p.position.y >= 0
  ) {
    bounce(p, p.position.y, 8);
    p.velocity.x = b.body.x > 6 ? -6 : 6;
    return hit(b);
  }
  if (b.spec.id === "crate" || (b.spec.id === "joel" && b.phase === 2)) {
    const c = b.crates.find(
      (c) =>
        Math.abs(p.position.x - c.x - 0.5) < 1 &&
        p.position.y < c.y + 1 &&
        p.position.y >= c.y - 0.4,
    );
    if (
      c &&
      ((p.action && b.spec.id === "crate") ||
        (p.movement === "ButtStomp" && p.velocity.y < 0))
    ) {
      b.missile = { ...c, id: "bean", startX: c.x, startY: c.y, life: 0 };
      b.crates = b.crates.filter((r) => r !== c);
      if (!p.action) bounce(p, c.y + c.h, 10);
    }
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
        if (
          [
            "mirror",
            "geysers",
            "stars",
            "siren sweep",
            "crash",
            "claw",
          ].includes(b.attack)
        )
          next(b);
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
          ? b.ticks >= b.openTicks && !b.missile
          : !b.invulnerableTicks
      )
        next(b);
      break;
  }
  if (b.mode === "stunned") return;
  if (b.mode === "open" && b.attack === "flood")
    b.hazards.push({ id: "flood", x: 0, y: 0, w: 14, h: 1.45 });
  const result = counter(b, p);
  if (result || b.invulnerableTicks) return result;
  const tail = b.spec.id === "joel" && b.phase === 1 && b.mode === "open";
  const box = tail ? { ...b.body, h: b.weakY } : b.body,
    top = box.y + box.h;
  // Y increases upward. Test feet at the crossing, before the swept side check.
  const lid = b.mode === "open" ? b.spec.lid : undefined;
  const fall = p.previous.y - p.position.y;
  const t = fall > 0 ? Math.max(0, (p.previous.y - top) / fall) : 0;
  const feet =
    lid || tail
      ? { x: p.previous.x + t * (p.position.x - p.previous.x), y: top }
      : p.position;
  if (
    b.mode === "open" &&
    p.velocity.y < 0 &&
    p.previous.y >= top - (lid?.depth ?? 0) &&
    p.position.y <= top &&
    above(feet, box)
  ) {
    const valid =
      b.spec.id === "siren" ||
      (tail && (p.movement === "SpinJump" || p.movement === "Falling"));
    bounce(p, top, 12);
    if (!valid) {
      clink(p);
      return;
    }
    return hit(b);
  }
  if (b.spec.id !== "siren" && crosses(p.previous, p.position, box)) {
    if (p.velocity.y < 0 && p.previous.y >= top - 0.1) {
      const valid = tail && p.movement !== "ButtStomp";
      bounce(p, top, valid ? 12 : 10);
      if (!valid) {
        clink(p);
        return;
      }
      return hit(b);
    }
    if (tail && p.movement === "SpinJump") {
      bounce(p, top, 12);
      p.velocity.x = p.position.x < box.x + 1 ? -7 : 7;
      return hit(b);
    }
    if (
      p.action ||
      p.dash ||
      p.movement === "SpinJump" ||
      p.movement === "ButtStomp"
    ) {
      clink(p);
      p.dash = 0;
      p.velocity.x = p.position.x < box.x + 1 ? -7 : 7;
      return;
    }
  }
  const body = lid ? { ...box, h: box.h - lid.depth } : box;
  for (const h of [body, ...b.hazards])
    if (crosses(p.previous, p.position, h)) damage(p);
  if (p.movement === "Dead") return "DEAD";
}
