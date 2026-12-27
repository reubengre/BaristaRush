import { physics as c, dt } from "../config/physics";
import type { Point, Rect } from "../levels/LevelDefinition";
const half = c.width / 2;
export function above(p: Point, b: Rect) {
  return p.x + half > b.x && p.x - half < b.x + b.w;
}
function beside(p: Point, b: Rect) {
  return p.y + c.height > b.y && p.y < b.y + b.h;
}
export function overlaps(p: Point, b: Rect) {
  return above(p, b) && beside(p, b);
}

// Sweep the leading face to the nearest crossed plane on each axis.
export function collide(p: Point, v: Point, blocks: Rect[]) {
  let x = p.x + v.x * dt;
  for (const b of blocks) {
    if (!beside(p, b)) continue;
    const left = b.x - half,
      right = b.x + b.w + half;
    if (p.x <= left && x >= left) {
      x = left;
      v.x = 0;
    }
    if (p.x >= right && x <= right) {
      x = right;
      v.x = 0;
    }
  }
  p.x = x;
  let y = p.y + v.y * dt,
    ground = false;
  for (const b of blocks) {
    if (!above(p, b)) continue;
    const top = b.y + b.h,
      bottom = b.y - c.height;
    if (p.y >= top && y <= top) {
      y = top;
      v.y = 0;
      ground = true;
    }
    if (p.y <= bottom && y >= bottom) {
      y = bottom;
      v.y = 0;
    }
  }
  p.y = y;
  return ground;
}

// Sweep feet relative to a moving rectangle, expanding by the player's extents.
export function crosses(
  from: Point,
  to: Point,
  b: Rect,
  previousX = b.x,
  extraReach = 0,
) {
  let enter = 0,
    leave = 1;
  function axis(start: number, end: number, min: number, max: number) {
    if (start === end) return start > min && start < max;
    const a = (min - start) / (end - start),
      z = (max - start) / (end - start);
    enter = Math.max(enter, Math.min(a, z));
    leave = Math.min(leave, Math.max(a, z));
    return enter < leave;
  }
  return (
    axis(
      from.x - previousX,
      to.x - b.x,
      -half - extraReach,
      b.w + half + extraReach,
    ) && axis(from.y, to.y, b.y - c.height, b.y + b.h)
  );
}
