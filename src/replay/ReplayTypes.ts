import type { Keystone } from "../campaign/Keystones";
export const LEGACY_VERSION = "br-5.1";
export const PRE_SPIN_VERSION = "br-5.2";
export const PRE_DROP_VERSION = "br-5.3";
export const PRE_ENTRANCE_VERSION = "br-5.4";
export const PRE_DASH_VERSION = "br-5.5";
export const PRE_RUN_VERSION = "br-6.0";
export const PRE_KIT_VERSION = "br-6.1";
export const RULESET_VERSION = "br-7.0";
export const MAX_TICKS = 36000,
  MAX_RUNS = 4096,
  MAX_BYTES = 49152;
export interface ReplayData {
  stageId: string;
  rulesetVersion:
    | typeof RULESET_VERSION
    | typeof PRE_KIT_VERSION
    | typeof PRE_RUN_VERSION
    | typeof PRE_DASH_VERSION
    | typeof PRE_ENTRANCE_VERSION
    | typeof PRE_DROP_VERSION
    | typeof LEGACY_VERSION
    | typeof PRE_SPIN_VERSION;
  activeKeystones: readonly Keystone[];
  runs: [number, number][];
}
export type GhostKind = "PB" | "#1";
export type GhostMode = GhostKind | "None" | "Both" | "Auto";
