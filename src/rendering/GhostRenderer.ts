import type { Sprite } from "three";
import type { Player } from "../simulation/World";
import type { GhostKind } from "../replay/ReplayTypes";
import { Pixels, label, ink } from "./Pixels";
import { artFrame, poseFrame } from "./StreetApproach";
import { barista, type Pose } from "./Sprites";

export function poseOf(p: Player): Pose {
  return p.movement === "ButtStomp"
    ? "stomp"
    : p.movement === "SpinJump"
      ? "spin"
      : !p.grounded
        ? p.velocity.y > 0
          ? "jump"
          : "fall"
        : Math.abs(p.velocity.x) > 0.1
          ? "run"
          : "idle";
}
type Draw = (
  key: string,
  make: () => Pixels,
  x: number,
  y: number,
  z: number,
  flip?: boolean,
) => Sprite;
export function drawGhost(
  draw: Draw,
  kind: GhostKind,
  p: Player,
  x: number,
  y: number,
  tick: number,
  detailed: boolean,
) {
  const pose = poseOf(p),
    phase = Math.floor(tick / (pose === "idle" ? 32 : 6)) % 4;
  const color = kind === "PB" ? "#46ffc1" : "#ffd253";
  const body = draw(
    kind + pose + phase + detailed,
    () => {
      if (!detailed) return barista(pose, phase);
      const art = artFrame(poseFrame(pose, phase));
      const h = pose === "stomp" ? 34 : pose === "idle" ? 48 + (phase % 2) : 51;
      const pixels = new Pixels(Math.round((art.w * h) / art.h), h);
      pixels.ctx.drawImage(art.canvas, 0, 0, pixels.w, h);
      return pixels;
    },
    x,
    y,
    5,
    p.facing < 0 !== (pose === "spin" && phase > 1),
  );
  body.material.color.set(color);
  body.material.opacity = 0.52;
  body.material.alphaTest = 0.1;
  draw(
    "badge" + kind,
    () => {
      const badge = new Pixels(17, 11);
      badge.frame(0, 0, 17, 11, ink, color);
      label(badge, 3, 2, kind, color);
      return badge;
    },
    x + (kind === "PB" ? -10 : 10),
    y + body.scale.y + 3,
    7,
  );
}
