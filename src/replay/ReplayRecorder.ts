import type { InputFrame } from "../input/InputManager";
import type { Keystone } from "../campaign/Keystones";
import { pack } from "./ReplayCodec";
import {
  MAX_RUNS,
  MAX_TICKS,
  RULESET_VERSION,
  type ReplayData,
} from "./ReplayTypes";
export class ReplayRecorder {
  private runs: ReplayData["runs"] = [];
  private tick = 0;
  constructor(
    private stageId: string,
    private activeKeystones: readonly Keystone[] = [],
  ) {}
  record(input: InputFrame) {
    if (++this.tick > MAX_TICKS) return;
    const mask = pack(input),
      last = this.runs.at(-1);
    if (last?.[1] === mask) last[0]++;
    else if (this.runs.length >= MAX_RUNS) this.tick = MAX_TICKS + 1;
    else this.runs.push([1, mask]);
  }
  finish(): ReplayData | undefined {
    if (!this.tick || this.tick > MAX_TICKS) return;
    return {
      stageId: this.stageId,
      activeKeystones: this.activeKeystones,
      rulesetVersion: RULESET_VERSION,
      runs: this.runs,
    };
  }
}
