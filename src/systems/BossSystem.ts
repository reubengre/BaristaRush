import type { Boss } from "../entities/Boss";
import { above, crosses } from "../simulation/Collision";
import type { Player } from "../simulation/World";
import { bounce, damage } from "./EntitySystem";

// Sample the attack directly from its local tick, including the last landing.
function attack(b: Boss) {
  const t = b.ticks / b.duration,
    x = b.origin + b.direction * 8 * t;
  const shot = (left: number, y: number, w: number, h: number) =>
    b.hazards.push({ id: b.attack, x: left, y, w, h });
  switch (b.attack) {
    case "charge":
    case "surge":
      b.body.x = x;
      if (b.attack === "surge")
        shot(x + (b.direction < 0 ? 2 : -1.25), 0, 1.25, 1);
      break;
    case "slam": {
      b.body.x = x;
      const hop = (t * 3) % 1;
      b.body.y = 18 * hop * (1 - hop);
      break;
    }
    case "cup":
      shot(
        b.origin + 0.6 + b.direction * 11 * t,
        (1 - t) * (1 + 16 * t),
        0.8,
        0.8,
      );
      break;
    case "drop":
      shot(b.target - 0.6, 8 * (1 - t * t), 1.2, 1.2);
      break;
    case "steam":
    case "wave":
      shot(
        b.origin + 0.5 + b.direction * 12 * t,
        0,
        1,
        b.attack === "wave" ? 1.2 : 0.85,
      );
  }
}
export function stepBoss(b: Boss, p: Player) {
  if (!b.hp) return;
  b.ticks++;
  b.hazards = [];
  switch (b.mode) {
    case "warning":
      if (b.ticks === 1) b.target = p.position.x;
      if (b.ticks >= b.warning) {
        b.mode = "attack";
        b.ticks = 0;
      }
      break;
    case "attack":
      attack(b);
      if (b.ticks >= b.duration) {
        b.mode = "open";
        b.ticks = 0;
        b.hazards = [];
      }
      break;
    case "open":
    case "stunned":
      if (b.ticks >= (b.mode === "open" ? 192 - 20 * b.phase : 52)) {
        b.index = (b.index + 1) % b.spec.pattern.length;
        b.mode = "warning";
        b.origin = b.body.x;
        b.ticks = 0;
        b.target = p.position.x;
      }
      break;
  }
  if (b.mode === "stunned") return;
  const box = b.body,
    top = box.y + box.h;
  if (
    b.mode === "open" &&
    p.previous.y >= top &&
    p.position.y <= top &&
    p.velocity.y < 0 &&
    above(p.position, box)
  ) {
    // After a slam the insulated switch needs spin or the speed of a spring dive.
    const deflected =
      b.attack === "slam" && p.movement !== "SpinJump" && p.velocity.y > -11;
    bounce(p, top, 12);
    if (deflected) return;
    b.hp--;
    b.phase =
      b.spec.id === "joel"
        ? Math.min(3, 1 + Math.floor((b.spec.hp - b.hp) / 2))
        : b.hp * 2 <= b.spec.hp
          ? 2
          : 1;
    b.mode = "stunned";
    b.ticks = 0;
    if (!b.hp) return "LEVEL_COMPLETE";
    return;
  }
  for (const hazard of [box, ...b.hazards])
    if (crosses(p.previous, p.position, hazard)) damage(p);
  if (p.movement === "Dead") return "DEAD";
}
