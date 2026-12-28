import { phaseKit } from "../levels/DistrictMechanics";
import { airflow, swing, projectiles } from "../systems/Traversal";
import { Boss } from "../entities/Boss";
import { stepBoss } from "../systems/BossSystem";
import { rulesFor, type Keystone, type Rules } from "../campaign/Keystones";
import { clink, Entities } from "../systems/EntitySystem";
import { physics as c, dt } from "../config/physics";
import type { InputFrame } from "../input/InputManager";
import type { LevelDefinition, Point, Rect } from "../levels/LevelDefinition";
import { above, collide, crosses } from "./Collision";
type Movement =
  "Grounded" | "Jumping" | "Falling" | "SpinJump" | "ButtStomp" | "Dead";
export class Player {
  position: Point;
  previous: Point;
  velocity = { x: 0, y: 0 };
  facing: 1 | -1 = 1;
  tier: 1 | 2 | 3 = 1;
  espresso = 0;
  spark = 0;
  carried?: Rect;
  action = false;
  parry = 0;
  hook?: Rect;
  arc = 0;
  swingSide = 1;
  released = false;
  dash = 0;
  dashed = false;
  spring = false;
  overdrive = 0;
  reserveShield = false;
  wall = 0;
  wallSide = 0;

  immunity = 0;
  grounded = true;
  movement: Movement = "Grounded";
  coyote = 0;
  buffer = 0;
  spinBuffered = false;
  spinStart = 0;
  delay = 0;
  cut = false;
  constructor(spawn: Point) {
    this.position = { ...spawn };
    this.previous = { ...spawn };
  }
}
function launch(p: Player) {
  p.dashed = p.spring = false;
  p.wall = 0;
  p.released = false;
  p.movement = p.spinBuffered ? "SpinJump" : "Jumping";
  p.velocity.y = p.spinBuffered ? c.spin : c.jump;
  p.grounded = false;
  p.cut = false;
  p.coyote = p.buffer = 0;
}
function move(
  p: Player,
  i: InputFrame,
  entities: Entities,
  autoRun: boolean,
  tick: number,
) {
  const c = entities.rules.physics;
  const v = p.velocity;
  p.previous = { ...p.position };
  const { roofs } = entities.level;
  const platforms = entities.solids;
  if (p.grounded) {
    p.wall = p.wallSide = 0;
    p.dashed = p.spring = false;
  }
  if (p.dash && !--p.dash) v.x = p.facing * (entities.kit ? 10 : 4);
  if (p.wall > 0) {
    if (i.jump) {
      v.x = -p.wallSide * 8;
      p.spinBuffered = false;
      launch(p);
      p.cut = true;
    } else if (!i.stomp && !i.spin && i.move === p.wallSide) {
      p.wall--;
      v.x = v.y = 0;
      return;
    } else p.wall = 0;
  }
  if (
    entities.cold &&
    !p.grounded &&
    !p.dashed &&
    i.spin &&
    !i.stomp &&
    p.movement !== "ButtStomp"
  ) {
    p.dash = p.overdrive ? 14 : entities.kit ? 16 : 9;
    p.dashed = true;
    p.buffer = p.coyote = 0;
    if (i.move) p.facing = i.move > 0 ? 1 : -1;
  }

  const supports = (b: Rect) =>
    Math.abs(b.y + b.h - p.position.y) < 1e-6 && above(p.position, b);
  const dropping =
    p.grounded &&
    i.jump &&
    i.drop &&
    !i.spin &&
    (roofs.some(supports) ||
      platforms.some((b) => b.dropThrough && supports(b)));
  if (dropping) {
    p.grounded = false;
    p.buffer = p.coyote = 0;
    p.movement = "Falling";
    v.y = -3;
  }
  if (!dropping && i.stomp && !p.grounded && p.movement !== "ButtStomp") {
    p.dash = 0;
    p.movement = "ButtStomp";
    p.delay = c.delay;
    p.coyote = p.buffer = 0;
  }
  if (p.dash) {
    v.x = 16 * p.facing;
    v.y = 0;
    p.cut = true;
    const next = { x: p.position.x + v.x * dt, y: p.position.y };
    for (const b of platforms)
      if (b.cracked && crosses(p.position, next, b)) entities.smash(b);
  } else if (p.movement === "ButtStomp") {
    v.x = 0;
    v.y = p.delay > 0 ? 0 : -c.stomp;
    if (p.delay) p.delay--;
  } else {
    if (i.move) p.facing = i.move > 0 ? 1 : -1;
    const target =
      i.move *
      (autoRun || i.sprint ? c.run : c.legacyWalk) *
      (p.espresso ? c.boost : 1);
    const change =
      (p.grounded ? (i.move ? c.groundAccel : c.brake) : c.airAccel) * dt;
    v.x += Math.max(-change, Math.min(change, target - v.x));
    if (!dropping && (i.jump || i.spin)) {
      p.buffer = c.buffer;
      p.spinBuffered = i.spin;
    }
    if (p.buffer && (p.grounded || p.coyote)) launch(p);
    if (p.movement === "Jumping" && !i.held && !p.cut) {
      v.y *= c.release;
      p.cut = true;
    }
    const gravity =
      v.y > 0 ? c.rise : p.movement === "SpinJump" ? c.spinFall : c.fall;
    v.y = Math.max(-c.maxFall, v.y - gravity * dt);
  }
  airflow(p, i, entities, tick);
  const supported = p.grounded;
  // Only ignore the current support for the first descending step. Once
  // below its top, the normal sweeps catch even closely stacked ledges.
  p.grounded = collide(
    p.position,
    v,
    p.dash
      ? entities.solids
      : dropping
        ? platforms.filter((b) => !b.dropThrough || !supports(b))
        : platforms,
  );
  if (
    !p.grounded &&
    entities.wallEnabled &&
    i.move &&
    !p.dash &&
    v.y < 0 &&
    p.movement !== "ButtStomp" &&
    p.wallSide !== i.move
  ) {
    for (const b of entities.level.brass ?? []) {
      const edge = i.move > 0 ? b.x - c.width / 2 : b.x + b.w + c.width / 2;
      if (
        Math.abs(p.position.x - edge) < 1e-5 &&
        p.position.y < b.y + b.h &&
        p.position.y + c.height > b.y
      ) {
        p.wallSide = i.move;
        p.wall = 18;
        v.y = 0;
        break;
      }
    }
  }
  entities.land(p, i.held, dropping ? p.previous.y : undefined);
  if (p.grounded) {
    p.movement = "Grounded";
    p.coyote = 0;
    if (p.buffer) launch(p);
  } else {
    p.coyote = supported ? c.coyote : Math.max(0, p.coyote - 1);
    if (p.movement !== "SpinJump" && p.movement !== "ButtStomp" && v.y <= 0)
      p.movement = "Falling";
  }
  if (p.buffer) p.buffer--;
}
export class World {
  readonly boss?: Boss;
  tick = 0;
  player: Player;
  entities: Entities;
  readonly rules: Rules;
  readonly level: LevelDefinition;
  constructor(
    readonly source: LevelDefinition,
    selected: readonly Keystone[] = [],
    spinAttack = true,
    powers = true,
    private readonly autoRun = true,
  ) {
    this.rules = rulesFor(selected);
    const { checkpoints, shields, patrol } = this.rules;
    this.level = this.rules.isRanked
      ? source
      : {
          ...source,
          checkpoint: checkpoints ? source.checkpoint : undefined,
          powerUps: source.powerUps.filter(
            (p) => shields || p.kind !== "whipped_cream_shield",
          ),
          enemies: source.enemies.map((e) => ({
            ...e,
            speed: e.speed * patrol,
          })),
        };
    const level = this.level;
    if (level.boss) this.boss = new Boss(level.boss);
    this.player = new Player(level.spawn);
    this.entities = new Entities(level, this.rules, spinAttack, powers);
  }
  step(input: InputFrame) {
    if (
      this.boss?.hp === 0 ||
      this.entities.result ||
      this.player.movement === "Dead"
    )
      return;
    this.tick++;
    const p = this.player;
    const prior = p.movement;
    // Use the stance at the button edge. A stomp landing is not a Down press.
    if (input.stomp && !input.jump && !input.spin) this.entities.enterSecret(p);
    const e = this.entities;
    if (p.spark) p.spark--;
    if (p.parry && !--p.parry) clink(p);
    p.action = input.spin;
    if (this.boss) {
      e.crates = this.boss.crates;
      if (this.level.kit === "finale_cycle") e.kit = phaseKit(this.boss.phase);
    }
    if (e.kit && e.kit !== "awning_spin" && input.spin) {
      if (e.kit === "wind_parry") p.parry = 13;
      else if (
        e.kit === "vent_dash" &&
        (p.grounded || p.dashed || p.movement === "ButtStomp")
      )
        clink(p);
      else if (
        e.kit === "hook_crate" &&
        !p.carried &&
        ![...e.crates, ...(this.level.loose ?? [])].some(
          (c) => Math.abs(c.x + 0.5 - p.position.x) < 1.5,
        )
      )
        clink(p);
      if (!e.cold || p.grounded || p.dashed) input = { ...input, spin: false };
    }
    if (!swing(p, input, e)) move(p, input, e, this.autoRun, this.tick);
    projectiles(e, p, this.tick);
    if (prior !== "SpinJump" && p.movement === "SpinJump")
      p.spinStart = this.tick - 1;
    this.entities.advance(p, this.tick);
    if (p.position.y <= this.level.deathY) {
      p.movement = "Dead";
      return "DEAD";
    }
    const result =
      this.entities.contacts(p, this.tick) ??
      (this.boss && stepBoss(this.boss, p));
    if (
      this.boss &&
      this.level.kit === "finale_cycle" &&
      e.kit !== phaseKit(this.boss.phase)
    ) {
      e.kit = phaseKit(this.boss.phase);
      p.hook = p.carried = undefined;
      p.wall = p.dash = p.parry = 0;
      p.spring = p.dashed = false;
      e.crates = [];
    }
    return result;
  }
}
