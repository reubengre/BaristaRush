import { seals, type Seal, type BossId } from "../entities/Boss";
import { gateOpen } from "../campaign/CampaignGraph";
import { scripts, type Scene } from "../story/scripts";
import { StageRegistry } from "../campaign/StageRegistry";
import { keystones, type Keystone } from "../campaign/Keystones";
import type { RunSummary } from "../systems/ScoringSystem";
type Store = Pick<Storage, "getItem" | "setItem">;
export interface StageRecord {
  standardCleared: boolean;
  secretCleared: boolean;
  bestRankedScore: number | null;
  bestRankedTimeTicks: number | null;
  bestKeystoneScore: number | null;
  bestKeystoneTimeTicks: number | null;
  bestBeans: number;
  goldenCupsFound: string[];
}
interface Save {
  schemaVersion: 2;
  defeatedBosses: Seal[];
  campaignComplete: boolean;
  seenScenes: Scene[];
  records: Record<string, StageRecord>;
  activeKeystones: Keystone[];
  lastSelectedStageId: string;
}
const key = "barista:campaign:v1";
function valid(n: unknown) {
  return typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? n : null;
}
function normalize(
  raw: Partial<Omit<Save, "schemaVersion">> & { schemaVersion?: number },
): Save {
  const data: Save = {
    schemaVersion: 2,
    defeatedBosses: [],
    campaignComplete: false,
    seenScenes: [],
    records: {},
    activeKeystones: [],
    lastSelectedStageId: "morning-rush-01",
  };
  if (raw?.schemaVersion === 2) {
    data.defeatedBosses = seals.filter(
      (id) =>
        Array.isArray(raw.defeatedBosses) && raw.defeatedBosses.includes(id),
    );
    data.campaignComplete =
      gateOpen(data.defeatedBosses) && raw.campaignComplete === true;
    data.seenScenes = (Object.keys(scripts) as Scene[]).filter(
      (id) => Array.isArray(raw.seenScenes) && raw.seenScenes.includes(id),
    );
  } else if (raw?.schemaVersion !== 1) raw = {};
  if (raw.lastSelectedStageId && StageRegistry.has(raw.lastSelectedStageId))
    data.lastSelectedStageId = raw.lastSelectedStageId;
  data.activeKeystones = keystones
    .map((k) => k.id)
    .filter(
      (id) =>
        Array.isArray(raw.activeKeystones) && raw.activeKeystones.includes(id),
    );
  for (const [id, level] of StageRegistry) {
    const r = raw.records?.[id];
    data.records[id] = {
      standardCleared: r?.standardCleared === true,
      secretCleared: !!level.secretExit && r?.secretCleared === true,
      bestRankedScore: valid(r?.bestRankedScore),
      bestRankedTimeTicks: valid(r?.bestRankedTimeTicks),
      bestKeystoneScore: valid(r?.bestKeystoneScore),
      bestKeystoneTimeTicks: valid(r?.bestKeystoneTimeTicks),
      bestBeans: Math.min(valid(r?.bestBeans) ?? 0, level.totalBeans),
      goldenCupsFound: level.collectibles
        .filter(
          (b) =>
            b.kind === "golden_cup" &&
            Array.isArray(r?.goldenCupsFound) &&
            r.goldenCupsFound.includes(b.id),
        )
        .map((b) => b.id),
    };
  }
  return data;
}
export class SaveManager {
  readonly data: Save;
  sessionOnly = false;
  constructor(private storage: () => Store = () => localStorage) {
    let raw: { schemaVersion?: number } = {};
    try {
      raw = JSON.parse(storage().getItem(key) ?? "{}");
    } catch {
      this.sessionOnly = true;
    }
    this.data = normalize(raw);
    if (raw?.schemaVersion === 1) this.write();
  }
  see(id: Scene) {
    if (!this.data.seenScenes.includes(id)) this.data.seenScenes.push(id);
    this.write();
  }
  defeat(id: BossId) {
    if (id === "joel") {
      if (!gateOpen(this.data.defeatedBosses)) return;
      this.data.campaignComplete = true;
    } else if (!this.data.defeatedBosses.includes(id))
      this.data.defeatedBosses.push(id);
    this.write();
  }
  private write() {
    try {
      this.storage().setItem(key, JSON.stringify(this.data));
      this.sessionOnly = false;
    } catch {
      this.sessionOnly = true;
    }
  }
  toggle(id: Keystone) {
    const active = this.data.activeKeystones;
    this.data.activeKeystones = active.includes(id)
      ? active.filter((k) => k !== id)
      : [...active, id];
    this.write();
  }
  select(id: string) {
    if (!StageRegistry.has(id)) return;
    this.data.lastSelectedStageId = id;
    this.write();
  }
  record(id: string, run: RunSummary) {
    const stage = StageRegistry.get(id);
    if (!stage) return false;
    const record = this.data.records[id];
    if (run.exitType === "secret") record.secretCleared = true;
    else record.standardCleared = true;
    const ranked = run.activeKeystones.length === 0 && run.isRanked;
    const points = ranked ? "bestRankedScore" : "bestKeystoneScore";
    const time = ranked ? "bestRankedTimeTicks" : "bestKeystoneTimeTicks";
    const improved = run.total > (record[points] ?? -1);
    if (improved) record[points] = run.total;
    record[time] = Math.min(record[time] ?? Infinity, run.tick);
    record.bestBeans = Math.max(run.beans, record.bestBeans);
    for (const item of stage.collectibles) {
      if (
        item.kind === "golden_cup" &&
        run.goldenCupsFound.includes(item.id) &&
        !record.goldenCupsFound.includes(item.id)
      )
        record.goldenCupsFound.push(item.id);
    }
    this.select(id);
    return improved;
  }
  totals() {
    const records = Object.values(this.data.records);
    return {
      beans: records.reduce((n, r) => n + r.bestBeans, 0),
      cups: records.reduce((n, r) => n + r.goldenCupsFound.length, 0),
      cleared: records.filter((r) => r.standardCleared || r.secretCleared)
        .length,
    };
  }
}
