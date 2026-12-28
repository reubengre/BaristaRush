import { StageRegistry } from "../campaign/StageRegistry";
import { keystones } from "../campaign/Keystones";
import type { InputFrame } from "../input/InputManager";
import {
  MAX_BYTES,
  MAX_RUNS,
  MAX_TICKS,
  RULESET_VERSION,
  PRE_KIT_VERSION,
  PRE_RUN_VERSION,
  PRE_DASH_VERSION,
  LEGACY_VERSION,
  PRE_SPIN_VERSION,
  PRE_DROP_VERSION,
  PRE_ENTRANCE_VERSION,
  type ReplayData,
} from "./ReplayTypes";

export function pack(f: InputFrame) {
  return (
    (f.move + 1) |
    (+f.jump << 2) |
    (+f.held << 3) |
    (+f.spin << 4) |
    (+f.sprint << 5) |
    (+f.stomp << 6) |
    (f.drop && f.jump ? 128 : 0)
  );
}
export function unpack(m: number): InputFrame {
  return {
    move: (m & 3) - 1,
    jump: !!(m & 4),
    held: !!(m & 8),
    spin: !!(m & 16),
    sprint: !!(m & 32),
    stomp: !!(m & 64),
    drop: !!(m & 128),
  };
}
export function validReplay(
  value: unknown,
  stage?: string,
): value is ReplayData {
  const r = value as ReplayData;
  if (
    !r ||
    (r.rulesetVersion !== RULESET_VERSION &&
      r.rulesetVersion !== PRE_KIT_VERSION &&
      r.rulesetVersion !== PRE_RUN_VERSION &&
      r.rulesetVersion !== PRE_DASH_VERSION &&
      r.rulesetVersion !== PRE_ENTRANCE_VERSION &&
      r.rulesetVersion !== PRE_DROP_VERSION &&
      r.rulesetVersion !== PRE_SPIN_VERSION &&
      r.rulesetVersion !== LEGACY_VERSION) ||
    !StageRegistry.has(r.stageId) ||
    (stage !== undefined && r.stageId !== stage) ||
    Object.keys(r).length !== 4 ||
    !Array.isArray(r.activeKeystones) ||
    r.activeKeystones.length > keystones.length ||
    !r.activeKeystones.every((k) => keystones.some((x) => x.id === k)) ||
    new Set(r.activeKeystones).size !== r.activeKeystones.length ||
    !Array.isArray(r.runs) ||
    !r.runs.length ||
    r.runs.length > MAX_RUNS
  )
    return false;
  let ticks = 0,
    last = -1;
  for (const pair of r.runs) {
    if (!Array.isArray(pair) || pair.length !== 2) return false;
    const [n, m] = pair;
    if (
      !Number.isInteger(n) ||
      n <= 0 ||
      (ticks += n) > MAX_TICKS ||
      !Number.isInteger(m) ||
      m < 0 ||
      m > 255 ||
      (m >= 128 &&
        ((r.rulesetVersion !== RULESET_VERSION &&
          r.rulesetVersion !== PRE_KIT_VERSION &&
          r.rulesetVersion !== PRE_RUN_VERSION &&
          r.rulesetVersion !== PRE_DASH_VERSION &&
          r.rulesetVersion !== PRE_ENTRANCE_VERSION) ||
          !(m & 4))) ||
      (m & 3) === 3 ||
      m === last
    )
      return false;
    last = m;
  }
  return true;
}
export function encode(r: ReplayData) {
  if (!validReplay(r)) throw Error("Invalid replay");
  const text = JSON.stringify(r);
  if (text.length > MAX_BYTES) throw Error("Replay too large");
  return text;
}
export function decode(text: string): ReplayData {
  if (text.length > MAX_BYTES) throw Error("Replay too large");
  const r: unknown = JSON.parse(text);
  if (!validReplay(r)) throw Error("Invalid replay");
  return r;
}
