import { LEGACY_VERSION, RULESET_VERSION } from "./ReplayTypes";
import { World, Player } from "../simulation/World";
import { StageRegistry, legacyStages } from "../campaign/StageRegistry";
import { unpack, validReplay } from "./ReplayCodec";
import type { ReplayData } from "./ReplayTypes";
export class ReplayPlayer {
  readonly world: World;
  private index = 0;
  private offset = 0;
  private stopped = false;
  constructor(private replay: ReplayData) {
    if (!validReplay(replay)) throw Error("Incompatible replay");
    this.world = new World(
      (replay.rulesetVersion === LEGACY_VERSION
        ? legacyStages
        : StageRegistry
      ).get(replay.stageId)!,
      replay.activeKeystones,
      replay.rulesetVersion === RULESET_VERSION,
    );
  }
  step() {
    const w = this.world,
      pair = this.replay.runs[this.index];
    if (this.stopped || !pair) return false;
    // Checkpoint retry uses no simulation time and preserves entity state.
    if (w.player.movement === "Dead") {
      if (!w.entities.checkpoint || !w.level.checkpoint) return false;
      w.player = new Player(w.level.checkpoint.spawn);
    }
    const result = w.step(unpack(pair[1]));
    if (++this.offset === pair[0]) {
      this.index++;
      this.offset = 0;
    }
    this.stopped = result === "LEVEL_COMPLETE";
    return true;
  }
  finish() {
    while (this.step()) {}
    if (this.index === this.replay.runs.length)
      return this.world.entities.result;
  }
}
