import { it, expect, vi, afterEach } from "vitest";
import { DEFAULT_LEADERBOARD_URL, LeaderboardClient } from "../src/leaderboard/LeaderboardClient";
import { RULESET_VERSION } from "../src/replay/ReplayTypes";
import { scriptedRun } from "./scriptedRun";
import { insert, validate } from "../worker/src/validate";
import worker from "../worker/src/index";
import type { Board } from "../src/leaderboard/LeaderboardTypes";
const run = scriptedRun("secret").world.entities.result!;
const stageId = run.replay!.stageId;
const board: Board = { stageId, rulesetVersion: RULESET_VERSION, entries: [] };
const payload: import("../src/leaderboard/LeaderboardTypes").Submission = {
  stageId,
  playerName: " <Ada> ",
  rulesetVersion: RULESET_VERSION,
  replay: run.replay!,
  exitType: run.exitType,
  score: run.total,
  timeTicks: run.tick,
};
afterEach(() => vi.unstubAllGlobals());
it("checks scores by replaying and rejects trailing ticks, modified rules or forged times", () => {
  expect(validate(payload)?.playerName).toBe("Ada");
  for (const change of [
    { score: run.total + 1 },
    { timeTicks: 1 },
    { rulesetVersion: "old" },
    { activeKeystones: ["heavy"] },
    { replay: { ...payload.replay, activeKeystones: ["heavy"] } },
    {
      timeTicks: run.tick + 1,
      replay: { ...payload.replay, runs: [...payload.replay.runs, [1, 1]] },
    },
  ])
    expect(validate({ ...payload, ...change })).toBeUndefined();
});
it("orders by points then time, truncates, deduplicates and retains only the leader replay", () => {
  let b = board;
  for (let i = 0; i < 8; i++)
    b = insert(b, {
      ...payload,
      playerName: "A" + i,
      score: i >> 1,
      timeTicks: 100 - i,
    });
  expect(b.entries.map((e) => e.playerName)).toEqual([
    "A7",
    "A6",
    "A5",
    "A4",
    "A3",
  ]);
  expect(b.entries.filter((e) => e.replay)).toHaveLength(1);
  expect(
    insert(b, { ...payload, playerName: "A7", score: 3, timeTicks: 93 }),
  ).toBe(b);
});
it("falls back on timeout, HTTP failure, invalid JSON and network loss, blocks Keystone requests", async () => {
  const client = new LeaderboardClient("https://relay.test", 20);
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json(board))
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response("bad"))
    .mockImplementationOnce(
      (_, options) =>
        new Promise((_, reject) =>
          options.signal.addEventListener("abort", () => reject(Error())),
        ),
    );
  vi.stubGlobal("fetch", fetch);
  for (let i = 0; i < 5; i++) expect(await client.get(stageId)).toEqual(board);
  await client.submit(stageId, "Ada", { ...run, activeKeystones: ["heavy"] });
  expect(fetch).toHaveBeenCalledTimes(5);
});
it("denies foreign origins and oversized bodies before GitHub and retries conflicting writes", async () => {
  const env = {
    ALLOWED_ORIGIN: "https://game.test",
    GITHUB_TOKEN: "test-only",
    BRANCH: "scores",
    REPOSITORY: "owner/game",
  };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(null, { status: 409 }))
    .mockResolvedValueOnce(
      Response.json({ sha: "new", content: btoa(JSON.stringify(board)) }),
    )
    .mockResolvedValueOnce(Response.json({}));
  vi.stubGlobal("fetch", fetch);
  const post = (body: string, origin = env.ALLOWED_ORIGIN) =>
    worker.fetch(
      new Request("https://relay.test/submit", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body,
      }),
      env,
    );
  expect((await post("{}", "https://other.test")).status).toBe(403);
  expect((await post("x".repeat(65537))).status).toBe(413);
  expect(fetch).not.toHaveBeenCalled();
  const r = await post(JSON.stringify(payload));
  expect(r.status).toBe(200);
  const write = JSON.parse(fetch.mock.calls[3][1].body);
  expect(write.sha).toBe("new");
  expect(JSON.parse(atob(write.content))).toEqual(await r.json());
  fetch.mockResolvedValueOnce(
    Response.json({ sha: "current", content: write.content }),
  );
  const get = await worker.fetch(
    new Request("https://relay.test/leaderboard/" + stageId, {
      headers: { Origin: env.ALLOWED_ORIGIN },
    }),
    env,
  );
  expect(await get.json()).toEqual(JSON.parse(atob(write.content)));
});

it("handles OPTIONS CORS for GitHub Pages, 415 non-JSON, base64 newlines, and trims client URL", async () => {
  const env = {
    ALLOWED_ORIGIN: "https://reubengre.github.io",
    GITHUB_TOKEN: "test-only",
    BRANCH: "leaderboards",
    REPOSITORY: "reubengre/BaristaRush",
  };
  const preflight = await worker.fetch(
    new Request("https://relay.test/submit", {
      method: "OPTIONS",
      headers: { Origin: env.ALLOWED_ORIGIN },
    }),
    env,
  );
  expect(preflight.status).toBe(204);
  expect(preflight.headers.get("Access-Control-Allow-Origin")).toBe(
    env.ALLOWED_ORIGIN,
  );

  const badType = await worker.fetch(
    new Request("https://relay.test/submit", {
      method: "POST",
      headers: { Origin: env.ALLOWED_ORIGIN, "content-type": "text/plain" },
      body: "{}",
    }),
    env,
  );
  expect(badType.status).toBe(415);

  const encoded = btoa(JSON.stringify(board));
  const withNewlines = encoded.slice(0, 12) + "\n" + encoded.slice(12) + "\n";
  const fetch = vi.fn().mockResolvedValueOnce(
    Response.json({ sha: "abc", content: withNewlines }),
  );
  vi.stubGlobal("fetch", fetch);
  const get = await worker.fetch(
    new Request("https://relay.test/leaderboard/" + encodeURIComponent(stageId), {
      headers: { Origin: env.ALLOWED_ORIGIN },
    }),
    env,
  );
  expect(get.status).toBe(200);
  expect(await get.json()).toEqual(board);

  const client = new LeaderboardClient("  https://relay.test/  ");
  expect(client.url).toBe("https://relay.test");
});

it("exposes the deployed Cloudflare Worker as DEFAULT_LEADERBOARD_URL while keeping empty string local", () => {
  expect(DEFAULT_LEADERBOARD_URL).toBe(
    "https://baristarush.reuben-gr.workers.dev",
  );
  expect(new LeaderboardClient("").url).toBe("");
});
