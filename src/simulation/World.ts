import { Boss } from "../entities/Boss";
import { stepBoss } from "../systems/BossSystem";
import { rulesFor, type Keystone, type Rules } from "../campaign/Keystones";
import { Entities } from "../systems/EntitySystem";
import { physics as c, dt } from "../config/physics";
import type { InputFrame } from "../input/InputManager";
import type { LevelDefinition, Point, Rect } from "../levels/LevelDefinition";
import { above, collide } from "./Collision";
type Movement =
  "Grounded" | "Jumping" | "Falling" | "SpinJump" | "ButtStomp" | "Dead";
export class Player {
  position: Point;
  previous: Point;
  velocity = { x: 0, y: 0 };
  facing: 1 | -1 = 1;
  tier: 1 | 2 | 3 = 1;
  espresso = 0;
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
  p.movement = p.spinBuffered ? "SpinJump" : "Jumping";
  p.velocity.y = p.spinBuffered ? c.spin : c.jump;
  p.grounded = false;
  p.cut = false;
  p.coyote = p.buffer = 0;
}
function move(p: Player, i: InputFrame, entities: Entities) {
  const c = entities.rules.physics;
  const v = p.velocity;
  p.previous = { ...p.position };
  const { platforms, roofs } = entities.level;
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
    p.movement = "ButtStomp";
    p.delay = c.delay;
    p.coyote = p.buffer = 0;
  }
  if (p.movement === "ButtStomp") {
    v.x = 0;
    v.y = p.delay > 0 ? 0 : -c.stomp;
    if (p.delay) p.delay--;
  } else {
    if (i.move) p.facing = i.move > 0 ? 1 : -1;
    const target =
      i.move * (i.sprint ? c.sprint : c.walk) * (p.espresso ? c.boost : 1);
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
  const supported = p.grounded;
  // Only ignore the current support for the first descending step. Once
  // below its top, the normal sweeps catch even closely stacked ledges.
  p.grounded = collide(
    p.position,
    v,
    dropping
      ? platforms.filter((b) => !b.dropThrough || !supports(b))
      : platforms,
  );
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
    this.entities = new Entities(level, this.rules, spinAttack);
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
    move(p, input, this.entities);
    if (prior !== "SpinJump" && p.movement === "SpinJump")
      p.spinStart = this.tick - 1;
    this.entities.advance(p, this.tick);
    if (p.position.y <= this.level.deathY) {
      p.movement = "Dead";
      return "DEAD";
    }
    return (
      this.entities.contacts(p, this.tick) ??
      (this.boss && stepBoss(this.boss, p))
    );
  }
}
