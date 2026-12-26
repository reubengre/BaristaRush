import { physics as c, dt } from "../config/physics";
import type { InputFrame } from "../input/InputManager";
import type { LevelDefinition, Point } from "../levels/testLevel";
import { collide, overlaps } from "./Collision";
type Movement =
  "Grounded" | "Jumping" | "Falling" | "SpinJump" | "ButtStomp" | "Dead";
export class Player {
  position: Point;
  previous: Point;
  velocity = { x: 0, y: 0 };
  facing: 1 | -1 = 1;
  tier: 1 | 2 | 3 = 1;
  grounded = true;
  movement: Movement = "Grounded";
  coyote = 0;
  buffer = 0;
  spinBuffered = false;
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
function move(p: Player, i: InputFrame, level: LevelDefinition) {
  const v = p.velocity;
  p.previous = { ...p.position };
  if (i.stomp && !p.grounded && p.movement !== "ButtStomp") {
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
    const target = i.move * (i.sprint ? c.sprint : c.walk);
    const change =
      (p.grounded ? (i.move ? c.groundAccel : c.brake) : c.airAccel) * dt;
    v.x += Math.max(-change, Math.min(change, target - v.x));
    if (i.jump || i.spin) {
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
  p.grounded = collide(p.position, v, level.platforms);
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
  tick = 0;
  player: Player;
  constructor(readonly level: LevelDefinition) {
    this.player = new Player(level.spawn);
  }
  step(input: InputFrame) {
    this.tick++;
    const p = this.player;
    move(p, input, this.level);
    if (p.position.y <= this.level.deathY) {
      p.movement = "Dead";
      return "DEAD";
    }
    if (overlaps(p.position, this.level.goal)) return "LEVEL_COMPLETE";
  }
}
