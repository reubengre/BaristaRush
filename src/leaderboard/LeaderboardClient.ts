import { RULESET_VERSION } from "../replay/ReplayTypes";
import type { Result } from "../systems/ScoringSystem";
import {
  cleanName,
  validBoard,
  type Board,
  type Submission,
} from "./LeaderboardTypes";
export const DEFAULT_LEADERBOARD_URL = "https://baristarush.reuben-gr.workers.dev";
export class LeaderboardClient {
  private memory = new Map<string, Board>();
  private revision = new Map<string, number>();
  readonly url: string;
  constructor(
    url: string = "",
    private timeout = 3000,
  ) {
    this.url = url.trim().replace(/\/$/, "");
  }
  cached(id: string) {
    const known = this.memory.get(id);
    if (known) return known;
    try {
      const raw = localStorage.getItem("barista:top:" + id);
      if (raw && raw.length < 65536) {
        const board = JSON.parse(raw);
        if (validBoard(board, id)) return board as Board;
      }
    } catch {}
  }
  private async request(id: string, body?: Submission) {
    if (!this.url) return;
    const version = this.revision.get(id) ?? 0;
    try {
      const response = await fetch(
        this.url +
          (body ? "/submit" : "/leaderboard/" + encodeURIComponent(id)),
        {
          signal: AbortSignal.timeout(this.timeout),
          ...(body
            ? {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
              }
            : {}),
        },
      );
      if (!response.ok) return;
      const text = await response.text();
      if (text.length > 65536) return;
      const board: Board = JSON.parse(text);
      if (!validBoard(board, id)) return;
      // A stale GET must never overwrite a newer verified submission.
      if (!body && version !== (this.revision.get(id) ?? 0))
        return this.cached(id);
      if (body) this.revision.set(id, (this.revision.get(id) ?? 0) + 1);
      this.memory.set(id, board);
      try {
        localStorage.setItem("barista:top:" + id, text);
      } catch {}
      return board;
    } catch {
      return;
    }
  }
  async get(id: string) {
    return (await this.request(id)) ?? this.cached(id);
  }
  submit(id: string, name: string, r: Result) {
    const playerName = cleanName(name);
    if (
      !playerName ||
      !r.isRanked ||
      r.activeKeystones.length ||
      !r.replay ||
      r.replay.activeKeystones.length ||
      r.replay.stageId !== id
    )
      return Promise.resolve(undefined);
    return this.request(id, {
      stageId: id,
      playerName,
      score: r.total,
      timeTicks: r.tick,
      exitType: r.exitType,
      rulesetVersion: RULESET_VERSION,
      replay: r.replay,
    });
  }
}
