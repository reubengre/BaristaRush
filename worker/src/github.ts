import {
  validBoard,
  type Board,
  type Submission,
} from "../../src/leaderboard/LeaderboardTypes";
import { RULESET_VERSION } from "../../src/replay/ReplayTypes";
import { insert } from "./validate";
export interface Env {
  GITHUB_TOKEN: string;
  REPOSITORY: string;
  BRANCH: string;
  ALLOWED_ORIGIN: string;
}
export async function leaderboard(
  env: Env,
  id: string,
  submission?: Submission,
) {
  const url =
    "https://api.github.com/repos/" +
    env.REPOSITORY +
    "/contents/leaderboard/" +
    RULESET_VERSION +
    "/" +
    encodeURIComponent(id) +
    ".json";
  const headers = {
    Authorization: "Bearer " + env.GITHUB_TOKEN,
    "User-Agent": "BaristaRush-Relay",
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };
  for (let attempt = 0; attempt < 3; attempt++) {
    const read = await fetch(url + "?ref=" + encodeURIComponent(env.BRANCH), {
      headers,
    });
    let board: Board = {
      stageId: id,
      rulesetVersion: RULESET_VERSION,
      entries: [],
    };
    let sha: string | undefined;
    if (read.ok) {
      const file = (await read.json()) as { sha: string; content: string };
      sha = file.sha;
      board = JSON.parse(atob(file.content.replace(/\s+/g, "")));
      if (!sha || !validBoard(board, id)) throw Error("Invalid board");
    } else if (read.status !== 404) throw Error("Read failed");
    if (!submission) return board;
    const next = insert(board, submission);
    if (JSON.stringify(next) === JSON.stringify(board)) return board;
    const write = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        branch: env.BRANCH,
        sha,
        message: "Update ranked runs for " + id,
        content: btoa(JSON.stringify(next)),
      }),
    });
    if (write.ok) return next;
    if (write.status !== 409 && write.status !== 422) break;
  }
  throw Error("Update failed");
}
