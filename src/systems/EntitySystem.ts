import type { Missile } from "./Traversal";
import type { Rules } from "../campaign/Keystones";
import { dt, physics as c } from "../config/physics";
import type { Player } from "../simulation/World";
import { above, crosses } from "../simulation/Collision";
import type { LevelDefinition, Rect } from "../levels/LevelDefinition";
import { score, type Result } from "./ScoringSystem";

export function clink(p: Player) {
  if (!p.spark) p.spark = 10;
}

export function bounce(p: Player, y: number, speed: number) {
  p.dashed = false;
  p.dash = 0;
  p.wall = 0;
  p.position.y = y;
  p.velocity.y = speed;
  p.grounded = false;
  p.movement = "Jumping";
  p.cut = true;
  p.buffer = p.delay = p.coyote = 0;
}
export function damage(p: Player) {
  if (p.immunity || p.espresso) return;
  if (p.reserveShield) {
    p.reserveShield = false;
    p.immunity = c.protection;
    return;
  }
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
  kit: LevelDefinition["kit"];
  shots: Missile[] = [];
  private oldDash: boolean;
  get cold() {
    return this.kit ? this.kit === "vent_dash" : this.oldDash;
  }
  get wallEnabled() {
    return this.kit ? this.kit === "wind_parry" : this.caramel;
  }
  caramel: boolean;
  crates: Rect[] = [];
  private blocks: LevelDefinition["platforms"];
  get solids() {
    return this.blocks;
  }
  smash(b: Rect) {
    this.removed.add(b.id);
    this.blocks = this.blocks.filter((block) => block !== b);
  }

  constructor(
    readonly level: LevelDefinition,
    readonly rules: Rules,
    private spinAttack: boolean,
    private powers = true,
  ) {
    this.kit = level.kit === "finale_cycle" ? "awning_spin" : level.kit;
    this.caramel =
      !level.kit &&
      powers &&
      (level.theme === "docks" || level.theme === "spire");
    this.oldDash = this.caramel || (powers && level.theme === "roastery");
    this.blocks = [
      ...level.platforms,
      ...(this.caramel ||
      this.kit === "wind_parry" ||
      level.kit === "finale_cycle"
        ? (level.brass ?? [])
        : []),
    ];

    this.enemies = level.enemies.map((e) => ({
      ...e,
      previousX: e.x,
      charged: e.type === "boiler",
      launch: undefined as { tick: number; direction: number } | undefined,
      direction: 1,
    }));
  }
  // One-way surfaces intercept descending feet before grounded state resolution.
  land(p: Player, held: boolean, dropTop?: number) {
    if (p.previous.y < p.position.y) return;
    const { roofs, awnings, grate, secretExit } = this.level;
    const descendingOn = (b: Rect) =>
      p.previous.y >= b.y + b.h &&
      p.position.y <= b.y + b.h &&
      above(p.position, b);
    for (const s of this.level.seals ?? []) {
      if (
        !this.removed.has(s.id) &&
        p.movement === "ButtStomp" &&
        descendingOn(s)
      ) {
        this.removed.add(s.id);
        bounce(p, s.y + s.h, 15);
        return;
      }
    }
    for (const b of !this.kit && this.crates.length
      ? [...roofs, ...this.crates]
      : roofs) {
      if (
        (dropTop !== undefined && Math.abs(b.y + b.h - dropTop) < 1e-6) ||
        !descendingOn(b)
      )
        continue;
      if (
        secretExit?.legacyStomp &&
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
    if (this.kit && this.kit !== "awning_spin") return;
    for (const a of awnings) {
      if (!descendingOn(a)) continue;
      const boost = p.overdrive ? 5 : this.caramel ? 2 : 0;
      bounce(
        p,
        a.y + a.h,
        Math.min(
          this.level.boss ? 16 : 22,
          a.impulse + boost + (held ? c.extraBounce : 0),
        ),
      );
      p.spring = true;
      this.compressed.set(a.id, c.compression);
    }
  }
  private finishSecret = false;
  onEntrance(p: Player) {
    const hatch = this.level.secretExit;
    return (
      !!hatch &&
      (!this.level.secretWall || this.removed.has(this.level.secretWall.id)) &&
      !hatch.legacyStomp &&
      p.grounded &&
      Math.abs(p.position.y - hatch.y) < 1e-6 &&
      p.position.x >= hatch.x &&
      p.position.x <= hatch.x + hatch.w
    );
  }
  enterSecret(p: Player) {
    this.finishSecret = this.onEntrance(p);
  }
  advance(p: Player, tick: number) {
    if (p.overdrive && !--p.overdrive) p.reserveShield = false;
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
      // Keep guards on their authored platforms, including under Decaf Hazard.
      const phase = tick % 120;
      let pace = 1;
      switch (e.type) {
        case "boiler": // Build pressure, then charge.
          e.charged = phase < 30;
          pace = e.charged ? 0 : phase < 60 ? 2 : 0.9;
          break;
        case "crab": // Two quick scuttles per second.
          pace = tick % 30 < 18 ? 1.5 : 0.25;
          break;
        case "sentinel": // Accelerate when the runner enters the patrol lane.
          e.charged =
            Math.abs(p.position.y - e.y) < 1.5 &&
            Math.abs(p.position.x - e.x) < 4;
          pace = e.charged ? 1.45 : 0.75;
          break;
      }
      e.x += e.direction * e.speed * pace * dt;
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
      if (power.kind === "whipped_cream_shield" && p.tier === 3) continue;
      this.removed.add(power.id);
      p.tier = power.kind === "double_espresso" ? 2 : 3;
      p.espresso = p.tier === 2 ? c.espresso : 0;
    }
    if (this.powers && !this.kit)
      for (const pad of l.pads ?? []) {
        if (!hit(pad) || this.compressed.has(pad.id)) continue;
        this.compressed.set(pad.id, pad.kind === "dash" ? 45 : 480);
        if (pad.kind === "gold") {
          p.overdrive = 360;
          p.reserveShield = this.rules.shields;
        }
        p.dashed = false;
      }
    if (l.checkpoint && hit(l.checkpoint)) this.checkpoint = true;
    const spinning =
      (!this.kit || this.kit === "awning_spin") &&
      this.spinAttack &&
      p.movement === "SpinJump";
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
      if (this.kit && this.kit !== "awning_spin") {
        if (this.cold && p.dash) {
          this.removed.add(e.id);
          this.stomps++;
          continue;
        }
        if (stomp || p.movement === "SpinJump" || p.action) {
          clink(p);
          bounce(p, top, 9);
          continue;
        }
        damage(p);
        continue;
      }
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
          bounce(
            p,
            top,
            p.movement === "SpinJump"
              ? c.spinRecoil
              : this.caramel && p.movement === "ButtStomp"
                ? p.overdrive
                  ? 20
                  : 16
                : c.recoil,
          );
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
