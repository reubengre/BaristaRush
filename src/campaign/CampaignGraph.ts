import { stages } from "./StageRegistry";
import { districts, type District } from "./Districts";
export type Progress = Record<
  string,
  { standardCleared: boolean; secretCleared: boolean }
>;
export type NodeState =
  "locked" | "available" | "cleared_standard" | "cleared_secret";
export interface StageNode {
  id: string;
  title: string;
  districtId: District["id"];
  stageNumber: string;
  mapX: number;
  mapY: number;
  theme: District["theme"];
  requires: string[];
  rule: "OR" | "AND";
  secretUnlockTarget?: string;
}
const layouts = [
  [
    [9, 67],
    [30, 39],
    [55, 60],
    [46, 14],
    [90, 32],
  ],
  [
    [9, 44],
    [32, 70],
    [56, 40],
    [72, 80],
    [91, 24],
  ],
  [
    [9, 72],
    [27, 44],
    [54, 67],
    [72, 23],
    [91, 58],
  ],
  [
    [10, 78],
    [31, 50],
    [57, 70],
    [54, 21],
    [89, 34],
  ],
];
export const CampaignGraph: StageNode[] = stages.map(({ title, level }, i) => {
  const slot = i % 5,
    d = Math.floor(i / 5);
  const { id } = districts[d];
  const [mapX, mapY] = layouts[d][slot];
  const requires =
    slot === 0 || slot === 3
      ? []
      : slot === 4
        ? [stages[i - 2].level.id, stages[i - 1].level.id]
        : [stages[i - 1].level.id];
  return {
    id: level.id,
    title,
    districtId: id,
    theme: level.theme,
    stageNumber: id + "-" + (slot + 1),
    mapX,
    mapY,
    requires,
    rule: "OR",
    secretUnlockTarget: level.secretExit
      ? stages[d * 5 + 3].level.id
      : undefined,
  };
});
export function visibleNodes(discovered: readonly string[]) {
  return CampaignGraph.filter(
    (n) => !n.stageNumber.endsWith("-4") || discovered.includes(n.id),
  );
}
export function stateOf(
  node: StageNode,
  records: Progress,
  wins: readonly Seal[] = [],
): NodeState {
  if (!districtOpen(node.districtId, records, wins)) return "locked";
  const r = records[node.id];
  if (r?.secretCleared) return "cleared_secret";
  if (r?.standardCleared) return "cleared_standard";
  if (node.stageNumber.endsWith("-1")) return "available";
  const sources = CampaignGraph.filter((s) => s.secretUnlockTarget === node.id);
  if (sources.length)
    return sources.some((source) => records[source.id]?.secretCleared)
      ? "available"
      : "locked";
  const cleared = (id: string) => !!records[id]?.standardCleared;
  const open =
    node.rule === "AND"
      ? node.requires.every(cleared)
      : node.requires.some(cleared);
  return open ? "available" : "locked";
}

import { seals, type Seal, type BossId } from "../entities/Boss";
import { district1Boss } from "../levels/bosses/district1Boss";
import { district2Boss } from "../levels/bosses/district2Boss";
import { district3Boss } from "../levels/bosses/district3Boss";
import { finalBossJoel } from "../levels/bosses/finalBossJoel";
export const arenas = {
  siren: district1Boss,
  express: district2Boss,
  crate: district3Boss,
  joel: finalBossJoel,
};

function districtCleared(d: number, records: Progress) {
  return records[CampaignGraph[d * 5 - 1].id]?.standardCleared === true;
}
export function districtOpen(
  d: number,
  records: Progress,
  wins: readonly Seal[],
) {
  return seals
    .slice(0, d - 1)
    .every((id, i) => wins.includes(id) && districtCleared(i + 1, records));
}
export function gateOpen(wins: readonly Seal[], records: Progress) {
  return districtOpen(4, records, wins) && districtCleared(4, records);
}
export function bossAvailable(
  id: BossId,
  records: Progress,
  wins: readonly Seal[],
) {
  if (id === "joel") return gateOpen(wins, records);
  const d = seals.indexOf(id) + 1;
  return districtOpen(d, records, wins) && districtCleared(d, records);
}
