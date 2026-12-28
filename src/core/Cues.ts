import type { World } from "../simulation/World";
export type Cue =
  | "clink"
  | "jump"
  | "spin"
  | "dive"
  | "slam"
  | "land"
  | "awning"
  | "spring"
  | "smash"
  | "stomp"
  | "hurt"
  | "power"
  | "bean"
  | "cup"
  | "checkpoint"
  | "goal"
  | "secret"
  | "warning"
  | "hit"
  | "defeat"
  | "click"
  | "confirm";

// Compare just the live world across each fixed step, including catch-up frames.
export function observe(w: World, emit: (event: Cue) => void) {
  const { player: p, entities: e, boss: b, level: l } = w;
  const { spark, movement, grounded, immunity } = p;
  const { beans, cups, checkpoint, stomps, removed } = e;
  const blocks = e.solids.length;
  const count = removed.size,
    grate = l.grate && removed.has(l.grate.id);
  const hp = b?.hp,
    mode = b?.mode;
  const powers = l.powerUps.reduce(
    (total, r) => total + Number(removed.has(r.id)),
    0,
  );
  return () => {
    if (p.spark > spark) emit("clink");
    if (p.movement !== movement) {
      if (p.movement === "SpinJump") emit("spin");
      if (p.movement === "ButtStomp") emit("dive");
      if (p.movement === "Jumping" && !p.cut) emit("jump");
    }
    if (!grounded && p.grounded) {
      const slam = movement === "ButtStomp";
      emit(slam ? "slam" : "land");
      if (
        slam &&
        l.platforms.some(
          (r) =>
            r.id.includes("crate-") &&
            p.position.y === r.y + r.h &&
            p.position.x >= r.x - 0.34 &&
            p.position.x <= r.x + r.w + 0.34,
        )
      )
        emit("smash");
    }
    if (e.solids.length < blocks) emit("smash");
    if (l.grate && !grate && removed.has(l.grate.id)) emit("smash");
    for (const [id, t] of e.compressed)
      if (t === w.rules.physics.compression)
        emit(id.includes("spring") ? "spring" : "awning");
    if (e.stomps > stomps) emit("stomp");
    if (p.immunity > immunity || p.movement === "Dead") emit("hurt");
    if (e.beans > beans) emit("bean");
    if (e.cups > cups) emit("cup");
    if (!checkpoint && e.checkpoint) emit("checkpoint");
    if (
      removed.size > count &&
      l.powerUps.reduce((total, r) => total + Number(removed.has(r.id)), 0) >
        powers
    )
      emit("power");
    if (b) {
      if ((mode !== "warning" && b.mode === "warning") || w.tick === 1)
        emit("warning");
      if (b.hp !== hp) emit(b.hp ? "hit" : "defeat");
    } else if (e.result)
      emit(e.result.exitType === "secret" ? "secret" : "goal");
  };
}
