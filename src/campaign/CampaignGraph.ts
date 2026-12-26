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
    i === 0 || slot === 3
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
export function stateOf(node: StageNode, records: Progress): NodeState {
  const r = records[node.id];
  if (r?.secretCleared) return "cleared_secret";
  if (r?.standardCleared) return "cleared_standard";
  if (node.id === CampaignGraph[0].id) return "available";
  const source = CampaignGraph.find((s) => s.secretUnlockTarget === node.id);
  if (source) return records[source.id]?.secretCleared ? "available" : "locked";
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
  express: district1Boss,
  crate: district2Boss,
  siren: district3Boss,
  joel: finalBossJoel,
};
export function gateOpen(wins: readonly Seal[]) {
  return wins.length === 3 && seals.every((id) => wins.includes(id));
}
export function bossAvailable(
  id: BossId,
  records: Progress,
  wins: readonly Seal[],
) {
  if (id === "joel") return gateOpen(wins);
  return (
    wins.includes(id) ||
    CampaignGraph.some(
      (n) =>
        n.districtId === seals.indexOf(id) + 1 &&
        stateOf(n, records) !== "locked",
    )
  );
}
