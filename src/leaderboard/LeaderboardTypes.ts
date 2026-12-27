import type { Exit } from "../systems/ScoringSystem";
import {
  MAX_TICKS,
  RULESET_VERSION,
  type ReplayData,
} from "../replay/ReplayTypes";
import { validReplay } from "../replay/ReplayCodec";
export interface Entry {
  playerName: string;
  score: number;
  timeTicks: number;
  exitType: Exit;
  replay?: ReplayData;
}
export interface Board {
  stageId: string;
  rulesetVersion: typeof RULESET_VERSION;
  entries: Entry[];
}
export type Submission = Entry &
  Omit<Board, "entries"> & { replay: ReplayData };
export function cleanName(name: string) {
  return name
    .replace(/[^a-zA-Z0-9 _-]/g, "")
    .trim()
    .slice(0, 16)
    .trim();
}
export function compare(a: Entry, b: Entry) {
  return b.score - a.score || a.timeTicks - b.timeTicks;
}
export function validEntry(e: Entry, id: string) {
  return (
    !!e &&
    typeof e.playerName === "string" &&
    !!e.playerName &&
    cleanName(e.playerName) === e.playerName &&
    Number.isSafeInteger(e.score) &&
    e.score >= 0 &&
    e.score <= 1000 &&
    Number.isInteger(e.timeTicks) &&
    e.timeTicks > 0 &&
    e.timeTicks <= MAX_TICKS &&
    (e.exitType === "standard" || e.exitType === "secret") &&
    (!("replay" in e) ||
      (validReplay(e.replay, id) &&
        e.replay.rulesetVersion === RULESET_VERSION &&
        !e.replay.activeKeystones.length &&
        e.replay.runs.reduce((sum, [n]) => sum + n, 0) === e.timeTicks))
  );
}
export function validBoard(b: Board, id: string) {
  return (
    !!b &&
    b.stageId === id &&
    b.rulesetVersion === RULESET_VERSION &&
    Array.isArray(b.entries) &&
    b.entries.length <= 5 &&
    b.entries.every(
      (e, i) =>
        validEntry(e, id) &&
        (!i || (!e.replay && compare(b.entries[i - 1], e) <= 0)),
    )
  );
}
