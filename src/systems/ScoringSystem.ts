import { hz } from "../config/physics";
export type Exit = "standard" | "secret";
export function score(
  tick: number,
  beans: number,
  cups: number,
  stomps: number,
  exitType: Exit,
) {
  const timeBonus = Math.max(
    0,
    Math.min(75, Math.floor((150 * hz - tick) / (2 * hz))),
  );
  const exitBonus = exitType === "secret" ? 15 : 0;
  return Object.freeze({
    tick,
    beans,
    cups,
    stomps,
    exitType,
    timeBonus,
    exitBonus,
    total: beans + 10 * cups + stomps + timeBonus + exitBonus,
  });
}
export type Result = ReturnType<typeof score>;
