import { StageRegistry } from "../../src/campaign/StageRegistry";
import { leaderboard, type Env } from "./github";
import { validate } from "./validate";
const limit = 65536;
async function payload(request: Request) {
  if (Number(request.headers.get("content-length")) > limit || !request.body)
    return;
  const reader = request.body.getReader(),
    buffer = new Uint8Array(limit);
  let n = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (n + value.length > limit) {
      await reader.cancel();
      return;
    }
    buffer.set(value, n);
    n += value.length;
  }
  return JSON.parse(new TextDecoder().decode(buffer.subarray(0, n)));
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    if (!origin || origin !== env.ALLOWED_ORIGIN)
      return new Response(null, { status: 403 });
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
      "Cache-Control": "no-store",
    };
    const error = (status: number) => new Response(null, { status, headers });
    if (request.method === "OPTIONS") return error(204);
    const path = new URL(request.url).pathname;
    try {
      if (request.method === "GET" && path.startsWith("/leaderboard/")) {
        let id: string;
        try {
          id = decodeURIComponent(path.slice("/leaderboard/".length));
        } catch {
          return error(400);
        }
        if (!StageRegistry.has(id)) return error(404);
        return Response.json(await leaderboard(env, id), { headers });
      }
      if (request.method !== "POST" || path !== "/submit") return error(404);
      if (
        request.headers.get("content-type")?.split(";")[0].trim() !==
        "application/json"
      )
        return error(415);
      let data: unknown;
      try {
        data = await payload(request);
      } catch {
        return error(400);
      }
      if (data === undefined) return error(413);
      const run = validate(data);
      if (!run) return error(400);
      return Response.json(await leaderboard(env, run.stageId, run), {
        headers,
      });
    } catch {
      return error(502);
    }
  },
};
