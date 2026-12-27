import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { it, expect, vi } from "vitest";
import { workerSource } from "../build/offline";

const scope = "https://example.org/BaristaRush/";
function setup(content = "A") {
  const files = new Map([
    ["./index.html", Buffer.from(content)],
    ["./assets/app.js", Buffer.from("js")],
  ]);
  const code = workerSource(files, readFileSync("build/sw.js", "utf8"));
  const events: Record<string, (event: unknown) => void> = {};
  const addAll = vi.fn(),
    match = vi.fn().mockResolvedValue("cached");
  const open = vi.fn(async () => ({ addAll, match }));
  const remove = vi.fn();
  const prefix = "barista:" + scope + ":";
  const self = {
    registration: { scope },
    location: new URL(scope),
    clients: { claim: vi.fn() },
    addEventListener: (name: string, callback: (event: unknown) => void) =>
      (events[name] = callback),
  };
  runInNewContext(code, {
    self,
    URL,
    caches: {
      open,
      keys: async () => ["another-app", prefix + "old"],
      delete: remove,
    },
  });
  function send(path: string, method = "GET") {
    const respondWith = vi.fn();
    events.fetch({
      request: { url: new URL(path, scope).href, method, mode: "navigate" },
      respondWith,
    });
    return respondWith.mock.calls[0]?.[0];
  }
  return { send, events, open, addAll, remove, prefix };
}
it("rotates content versions, caches relative files and deletes only its own stale cache", async () => {
  const a = setup(),
    b = setup("B");
  for (const test of [a, b]) {
    let promise: Promise<unknown>;
    const waitUntil = (p: Promise<unknown>) => (promise = p);
    test.events.install({ waitUntil });
    await promise!;
    expect(test.addAll.mock.calls[0][0]).toEqual([
      "./index.html",
      "./assets/app.js",
    ]);
    test.events.activate({ waitUntil });
    await promise!;
    expect(test.remove.mock.calls).toEqual([[test.prefix + "old"]]);
  }
  expect(a.open.mock.calls[0]).not.toEqual(b.open.mock.calls[0]);
});
it("serves only in-scope shell GETs and bypasses all API traffic", async () => {
  const { send } = setup();
  expect(await send("./?launch=1")).toBe("cached");
  expect(await send("./assets/app.js")).toBe("cached");
  for (const path of [
    "./leaderboard/abc",
    "./submit",
    "https://other.org/BaristaRush/index.html",
    "/other/index.html",
    "./missing",
  ])
    expect(send(path)).toBeUndefined();
  expect(send("./index.html", "POST")).toBeUndefined();
});
