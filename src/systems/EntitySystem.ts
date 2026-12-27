import type { Rules } from "../campaign/Keystones";
import { dt, physics as c } from "../config/physics";
import type { Player } from "../simulation/World";
import { above, crosses } from "../simulation/Collision";
import type { LevelDefinition, Rect } from "../levels/LevelDefinition";
import { score, type Result } from "./ScoringSystem";

export function bounce(p: Player, y: number, speed: number) {
  p.position.y = y;
  p.velocity.y = speed;
  p.grounded = false;
  p.movement = "Jumping";
  p.cut = true;
  p.buffer = p.delay = p.coyote = 0;
}
export function damage(p: Player) {
  if (p.immunity || p.espresso) return;
  if (p.tier === 3) {
    p.tier = 1;
    p.immunity = c.protection;
  } else {
    p.movement = "Dead";
    p.grounded = false;
  }
}
export class Entities {
  removed = new Set<string>();
  compressed = new Map<string, number>();
  beans = 0;
  cups = 0;
  stomps = 0;
  checkpoint = false;
  result?: Result;
  enemies;
  constructor(
    readonly level: LevelDefinition,
    readonly rules: Rules,
    private spinAttack: boolean,
  ) {
    this.enemies = level.enemies.map((e) => ({
      ...e,
      previousX: e.x,
      launch: undefined as { tick: number; direction: number } | undefined,
      direction: 1,
    }));
  }
  // One-way surfaces intercept descending feet before grounded state resolution.
  land(p: Player, held: boolean) {
    if (p.previous.y < p.position.y) return;
    const { roofs, awnings, grate, secretExit } = this.level;
    const descendingOn = (b: Rect) =>
      p.previous.y >= b.y + b.h &&
      p.position.y <= b.y + b.h &&
      above(p.position, b);
    for (const b of roofs) {
      if (!descendingOn(b)) continue;
      if (
        secretExit &&
        p.movement === "ButtStomp" &&
        above(p.position, secretExit) &&
        b.y + b.h === secretExit.y
      )
        this.finishSecret = true;
      p.position.y = b.y + b.h;
      p.velocity.y = 0;
      p.grounded = true;
    }
    if (grate && !this.removed.has(grate.id) && descendingOn(grate)) {
      if (p.movement === "ButtStomp") this.removed.add(grate.id);
      else {
        p.position.y = grate.y + grate.h;
        p.velocity.y = 0;
        p.grounded = true;
      }
    }
    for (const a of awnings) {
      if (!descendingOn(a)) continue;
      bounce(p, a.y + a.h, a.impulse + (held ? c.extraBounce : 0));
      this.compressed.set(a.id, c.compression);
    }
  }
  private finishSecret = false;
  advance(p: Player) {
    if (p.espresso > 0) {
      p.espresso--;
      if (p.espresso === 0) p.tier = 1;
    }
    if (p.immunity) p.immunity--;
    for (const [id, t] of this.compressed)
      if (t > 1) this.compressed.set(id, t - 1);
      else this.compressed.delete(id);
    for (const e of this.enemies) {
      if (this.removed.has(e.id)) continue;
      e.previousX = e.x;
      e.x += e.direction * e.speed * dt;
      if (e.x >= e.patrolMaxX) {
        e.x = e.patrolMaxX;
        e.direction = -1;
      }
      if (e.x <= e.patrolMinX) {
        e.x = e.patrolMinX;
        e.direction = 1;
      }
    }
  }
  contacts(p: Player, tick: number) {
    const l = this.level;
    const hit = (b: Rect) => crosses(p.previous, p.position, b);
    for (const item of l.collectibles) {
      if (this.removed.has(item.id) || !hit(item)) continue;
      this.removed.add(item.id);
      if (item.kind === "bean") this.beans++;
      else this.cups++;
    }
    for (const power of l.powerUps) {
      if (this.removed.has(power.id) || !hit(power)) continue;
      this.removed.add(power.id);
      p.tier = power.kind === "double_espresso" ? 2 : 3;
      p.espresso = p.tier === 2 ? c.espresso : 0;
    }
    if (l.checkpoint && hit(l.checkpoint)) this.checkpoint = true;
    const spinning = this.spinAttack && p.movement === "SpinJump";
    for (const e of this.enemies) {
      if (this.removed.has(e.id)) continue;
      // The arm sweep reaches beyond the body, with no extra vertical reach.
      const reach = spinning ? 0.35 : 0;
      if (!crosses(p.previous, p.position, e, e.previousX, reach)) continue;
      const top = e.y + e.h;
      const t = (p.previous.y - top) / (p.previous.y - p.position.y);
      const relativeX =
        p.previous.x -
        e.previousX +
        t * (p.position.x - p.previous.x - e.x + e.previousX);
      const stomp =
        t >= 0 &&
        t <= 1 &&
        p.previous.y > p.position.y &&
        relativeX > -c.width / 2 &&
        relativeX < e.w + c.width / 2;
      if (stomp || spinning) {
        this.removed.add(e.id);
        this.stomps++;
        if (spinning) {
          const dx = e.x + e.w / 2 - p.position.x;
          e.launch = {
            tick,
            direction: Math.abs(dx) < 0.1 ? p.facing : Math.sign(dx),
          };
        }
        if (stomp)
          bounce(p, top, p.movement === "SpinJump" ? c.spinRecoil : c.recoil);
      } else damage(p);
    }
    for (const h of l.hazards) if (hit(h)) damage(p);
    if (p.movement === "Dead") return "DEAD";
    if (this.finishSecret || (!l.boss && hit(l.goal))) {
      this.result = score(
        tick,
        this.beans,
        this.cups,
        this.stomps,
        this.finishSecret ? "secret" : "standard",
        this.rules.activeKeystones,
        l.collectibles
          .filter((b) => b.kind === "golden_cup" && this.removed.has(b.id))
          .map((b) => b.id),
      );
      return "LEVEL_COMPLETE";
    }
  }
}
