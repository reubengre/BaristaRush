import type { Keystone } from "../campaign/Keystones";
export const RULESET_VERSION = "br-5.1";
export const MAX_TICKS = 36000,
  MAX_RUNS = 4096,
  MAX_BYTES = 49152;
export interface ReplayData {
  stageId: string;
  rulesetVersion: typeof RULESET_VERSION;
  activeKeystones: readonly Keystone[];
  runs: [number, number][];
}
export type GhostKind = "PB" | "#1";
export type GhostMode = GhostKind | "None" | "Both" | "Auto";
