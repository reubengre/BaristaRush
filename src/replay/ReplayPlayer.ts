import {
  LEGACY_VERSION,
  RULESET_VERSION,
  PRE_KIT_VERSION,
  PRE_RUN_VERSION,
  PRE_DASH_VERSION,
  PRE_DROP_VERSION,
  PRE_ENTRANCE_VERSION,
} from "./ReplayTypes";
import { World, Player } from "../simulation/World";
import {
  StageRegistry,
  legacyStages,
  previousStages,
} from "../campaign/StageRegistry";
import { unpack, validReplay } from "./ReplayCodec";
import type { ReplayData } from "./ReplayTypes";
export class ReplayPlayer {
  readonly world: World;
  private index = 0;
  private offset = 0;
  private stopped = false;
  constructor(private replay: ReplayData) {
    if (!validReplay(replay)) throw Error("Incompatible replay");
    const version = replay.rulesetVersion;
    const stage = (
      version === LEGACY_VERSION
        ? legacyStages
        : version === RULESET_VERSION
          ? StageRegistry
          : previousStages
    ).get(replay.stageId)!;
    const powers =
      version === RULESET_VERSION ||
      version === PRE_KIT_VERSION ||
      version === PRE_RUN_VERSION;
    const districtEnemies =
      powers ||
      version === PRE_DASH_VERSION ||
      version === PRE_ENTRANCE_VERSION;
    // Earlier races used steady mug patrols in every district.
    this.world = new World(
      powers
        ? stage
        : version === PRE_DASH_VERSION
          ? ["loading-dock", "tide-market", "emerald-span"].includes(stage.id)
            ? { ...stage, secretExit: undefined }
            : stage
          : {
              ...stage,
              secretExit: legacyStages.get(stage.id)?.secretExit,
              enemies: districtEnemies
                ? stage.enemies
                : stage.enemies.map((e) => ({ ...e, type: "mug" as const })),
            },
      replay.activeKeystones,
      districtEnemies || version === PRE_DROP_VERSION,
      powers,
      version === RULESET_VERSION || version === PRE_KIT_VERSION,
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
