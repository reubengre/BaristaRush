import { blowing } from "../levels/DistrictMechanics";
import type { InputFrame } from "../input/InputManager";
import type { Rect } from "../levels/LevelDefinition";
import type { Player } from "../simulation/World";
import { overlaps } from "../simulation/Collision";
import { clink, bounce, damage, type Entities } from "./EntitySystem";

// Hold Jump to catch a passing hook. The pendulum's clock is local to
// the latch, so releasing at the same tick always gives the same launch.
export function swing(p: Player, i: InputFrame, e: Entities) {
  if (e.kit !== "hook_crate") return false;
  if (!i.held) p.released = false;
  if (
    !p.hook &&
    !p.released &&
    i.held &&
    !p.grounded &&
    p.movement !== "ButtStomp"
  ) {
    const hook = e.level.hooks?.find(
      (h) =>
        Math.abs(h.x - p.position.x) < 3.6 &&
        p.position.y >= 1 &&
        p.position.y < (e.level.boss ? 2 : h.y - 1),
    );
    if (hook) {
      p.hook = hook;
      p.arc = Math.round(
        Math.asin(Math.max(-1, Math.min(1, (p.position.x - hook.x) / 4))) * 24,
      );
      p.swingSide = p.facing;
    }
  }
  if (!p.hook) return false;
  const angle = p.arc / 24;
  if (!i.held || i.stomp || angle * p.swingSide >= 0.68) {
    const high = p.hook.id.includes("hoist") || e.level.boss;
    p.hook = undefined;
    p.released = true;
    p.velocity.x = p.swingSide * (6 + 5 * Math.cos(angle));
    p.velocity.y =
      angle * p.swingSide < -0.35
        ? 0
        : high
          ? e.level.boss
            ? 15
            : 18
          : 7 + Math.sin(angle) * p.swingSide * 3;
    p.cut = true;
    return false;
  }
  p.previous = { ...p.position };
  p.arc += p.swingSide;
  p.position = {
    x: p.hook.x + 4 * Math.sin(angle),
    y: p.hook.y - 1 - 3.6 * Math.cos(angle),
  };
  p.velocity = { x: 0, y: 0 };
  p.buffer = 0;
  p.movement = "Jumping";
  p.cut = true;
  return true;
}
export function airflow(p: Player, i: InputFrame, e: Entities, tick: number) {
  if (p.dash || p.movement === "ButtStomp") return;
  if (
    e.kit === "vent_dash" &&
    blowing(tick) &&
    i.held &&
    e.level.updrafts?.some((r) => overlaps(p.position, r))
  ) {
    p.velocity.y = 9;
    p.cut = true;
    p.dashed = false;
  }
  if (
    e.kit === "wind_parry" &&
    e.level.wind?.some(
      (r) => overlaps(p.position, r) && (r.h <= 3 || p.position.y > 0.35),
    )
  ) {
    p.velocity.x = e.level.boss && p.position.x > 7 ? -10 : 10;
    p.velocity.y = e.level.wind?.some((r) => r.h > 4 && overlaps(p.position, r))
      ? 14
      : 8;
    p.cut = true;
  }
}

export type Missile = Rect & {
  dx: number;
  dy: number;
  life: number;
  prevX?: number;
  prevY?: number;
  kind: "bean" | "star" | "return";
  source: string;
};
export function projectiles(e: Entities, p: Player, tick: number) {
  const l = e.level;
  if (e.kit === "vent_dash" && l.scalding?.some((r) => overlaps(p.position, r)))
    p.movement = "Dead";
  if (e.kit === "hook_crate") {
    for (const c of l.loose ?? []) {
      if (e.removed.has(c.id) || !overlaps(p.position, c)) continue;
      if (!p.carried && p.grounded && !p.action) {
        e.removed.add(c.id);
        p.carried = c;
      } else if (p.movement === "ButtStomp" || (p.action && !p.carried)) {
        e.removed.add(c.id);
        e.shots.push({
          ...c,
          id: "shot-" + c.id + "-" + tick,
          prevX: c.x,
          prevY: c.y,
          dx: 0.25 * p.facing,
          dy: 0.09,
          life: 90,
          kind: "bean",
          source: c.id,
        });
        if (!p.action) bounce(p, c.y + c.h, 10);
      }
    }
    if (p.action && p.carried) {
      e.shots.push({
        ...p.carried,
        id: "shot-" + p.carried.id + "-" + tick,
        x: p.position.x - 0.5,
        y: p.position.y + 0.1,
        prevX: p.position.x - 0.5,
        prevY: p.position.y + 0.1,
        dx: 0.25 * p.facing,
        dy: 0.09,
        life: 90,
        kind: "bean",
        source: p.carried.id,
      });
      p.carried = undefined;
    }
    for (const r of l.water ?? [])
      if (overlaps(p.position, r)) p.movement = "Dead";
  }
  if (e.kit === "wind_parry" && p.parry && tick % 120 < 48) {
    const source = e.enemies.find(
      (t) =>
        !e.removed.has(t.id) &&
        Math.abs(t.x + 0.4 - p.position.x) < 1.8 &&
        Math.abs(t.y - p.position.y) < 1.4,
    );
    if (source) {
      e.removed.add(source.id);
      e.stomps++;
      p.parry = 0;
      clink(p);
    }
  }
  if (e.kit === "wind_parry" && tick % 120 === 48) {
    for (const turret of e.enemies) {
      if (e.removed.has(turret.id) || Math.abs(turret.x - p.position.x) > 15)
        continue;
      e.shots.push({
        id: "bolt" + turret.id,
        x: turret.x,
        y: turret.y + 0.55,
        w: 0.55,
        h: 0.55,
        dx: p.position.x < turret.x ? -0.135 : 0.135,
        dy: 0,
        life: 116,
        kind: "star",
        source: turret.id,
      });
    }
  }
  for (const s of e.shots) {
    s.prevX = s.x;
    s.prevY = s.y;
    s.x += s.dx;
    s.y += s.dy;
    s.life--;
    if (s.kind === "bean") {
      s.dy -= 0.012;
      if (
        l.platforms.some(
          (b) =>
            s.x >= b.x &&
            s.x <= b.x + b.w &&
            s.y <= b.y + b.h &&
            s.y >= b.y + b.h - 0.4 &&
            s.dy < 0,
        )
      )
        s.dy = 0.085;
    }
    if (s.kind === "star") {
      if (
        p.parry &&
        Math.abs(p.position.x - s.x) < 1.75 &&
        Math.abs(p.position.y + 0.5 - s.y) < 1.6
      ) {
        s.kind = "return";
        s.dx = -s.dx * 2;
        s.life = 90;
        p.parry = 0;
        clink(p);
      } else if (overlaps(p.position, s)) {
        damage(p);
        s.life = 0;
      }
      continue;
    }
    for (const target of [
      ...e.enemies,
      ...(l.secretWall && s.kind === "return" ? [l.secretWall] : []),
    ]) {
      if (
        e.removed.has(target.id) ||
        s.x + s.w < target.x ||
        s.x > target.x + target.w ||
        s.y + s.h < target.y ||
        s.y > target.y + target.h
      )
        continue;
      if (target === l.secretWall) e.smash(target);
      else {
        e.removed.add(target.id);
        e.stomps++;
      }
      s.life = 0;
      break;
    }
  }
  e.shots = e.shots.filter((s) => s.life > 0);
}
