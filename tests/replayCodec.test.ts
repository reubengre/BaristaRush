import { it, expect } from "vitest";
import { ReplayRecorder } from "../src/replay/ReplayRecorder";
import { encode, decode, pack, unpack } from "../src/replay/ReplayCodec";
import {
  MAX_BYTES,
  MAX_TICKS,
  RULESET_VERSION,
} from "../src/replay/ReplayTypes";
const stageId = "morning-rush-01";
it("preserves all seven input bits and coalesces repeated ticks", () => {
  const recorder = new ReplayRecorder(stageId);
  for (let m = 0; m < 128; m++)
    if ((m & 3) !== 3) {
      expect(pack(unpack(m))).toBe(m);
      for (let i = 0; i < 10; i++) recorder.record(unpack(m));
    }
  const data = recorder.finish()!;
  expect(data.runs).toHaveLength(96);
  expect(data.runs[0]).toEqual([10, 0]);
  expect(decode(encode(data))).toEqual(data);
});
it("rejects malformed, noncanonical, obsolete and oversized data", () => {
  for (const runs of [
    [],
    [[1, 3]],
    [[1, 128]],
    [[1.1, 0]],
    [[0, 0]],
    [[MAX_TICKS + 1, 0]],
    [
      [1, 1],
      [1, 1],
    ],
  ]) {
    expect(() =>
      decode(
        JSON.stringify({
          stageId,
          runs,
          activeKeystones: [],
          rulesetVersion: RULESET_VERSION,
        }),
      ),
    ).toThrow();
  }
  for (const raw of [
    "{",
    "null",
    " ".repeat(MAX_BYTES + 1),
    '{"rulesetVersion":"old"}',
  ])
    expect(() => decode(raw)).toThrow();
});
