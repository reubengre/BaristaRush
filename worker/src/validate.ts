import { StageRegistry } from "../../src/campaign/StageRegistry";
import { ReplayPlayer } from "../../src/replay/ReplayPlayer";
import { RULESET_VERSION } from "../../src/replay/ReplayTypes";
import {
  cleanName,
  compare,
  validEntry,
  type Board,
  type Entry,
  type Submission,
} from "../../src/leaderboard/LeaderboardTypes";
export function validate(value: unknown): Submission | undefined {
  const s = value as Submission;
  if (
    !s ||
    !StageRegistry.has(s.stageId) ||
    s.rulesetVersion !== RULESET_VERSION ||
    typeof s.playerName !== "string" ||
    Object.keys(s).some(
      (k) =>
        ![
          "stageId",
          "playerName",
          "score",
          "timeTicks",
          "exitType",
          "rulesetVersion",
          "replay",
        ].includes(k),
    )
  )
    return;
  const entry = { ...s, playerName: cleanName(s.playerName) };
  if (!entry.replay || !validEntry(entry, s.stageId)) return;
  const result = new ReplayPlayer(entry.replay).finish();
  if (
    result?.isRanked &&
    result.tick === entry.timeTicks &&
    result.total === entry.score &&
    result.exitType === entry.exitType
  )
    return entry;
}
export function insert(board: Board, s: Submission): Board {
  const { playerName, score, timeTicks, exitType, replay } = s;
  if (
    board.entries.some(
      (e) =>
        e.playerName === playerName &&
        e.score === score &&
        e.timeTicks === timeTicks &&
        e.exitType === exitType,
    )
  )
    return board;
  const entries: Entry[] = [
    ...board.entries,
    { playerName, score, timeTicks, exitType, replay },
  ];
  entries.sort(compare);
  return {
    ...board,
    entries: entries.slice(0, 5).map((e, i) => {
      const { replay, ...stats } = e;
      return !i && replay ? e : stats;
    }),
  };
}
