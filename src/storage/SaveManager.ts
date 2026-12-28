import { cleanName } from "../leaderboard/LeaderboardTypes";
import { validReplay } from "../replay/ReplayCodec";
import type { ReplayData } from "../replay/ReplayTypes";
import { seals, type Seal, type BossId } from "../entities/Boss";
import { districts } from "../campaign/Districts";
import {
  CampaignGraph,
  visibleNodes,
  bossAvailable,
  gateOpen,
} from "../campaign/CampaignGraph";
import { scripts, type Scene } from "../story/scripts";
import { StageRegistry } from "../campaign/StageRegistry";
import { keystones, type Keystone } from "../campaign/Keystones";
import type { RunSummary } from "../systems/ScoringSystem";
type Store = Pick<Storage, "getItem" | "setItem"> &
  Partial<Pick<Storage, "removeItem">>;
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
  seenCutscenes: Scene[];
  discoveredSecrets: string[];
  enteredDistricts: number[];
  revealSeen: boolean;
  records: Record<string, StageRecord>;
  activeKeystones: Keystone[];
  playerName: string;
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
    seenCutscenes: [],
    discoveredSecrets: [],
    enteredDistricts: [],
    revealSeen: false,
    records: {},
    activeKeystones: [],
    playerName: "",
    lastSelectedStageId: "morning-rush-01",
  };
  if (raw?.schemaVersion === 2) {
    data.defeatedBosses = seals.filter(
      (id) =>
        Array.isArray(raw.defeatedBosses) && raw.defeatedBosses.includes(id),
    );
    data.enteredDistricts = districts
      .map((d) => d.id)
      .filter(
        (id) =>
          Array.isArray(raw.enteredDistricts) &&
          raw.enteredDistricts.includes(id),
      );
    data.seenCutscenes = (Object.keys(scripts) as Scene[]).filter(
      (id) =>
        Array.isArray(raw.seenCutscenes) && raw.seenCutscenes.includes(id),
    );
  } else if (raw?.schemaVersion !== 1) raw = {};
  if (typeof raw.playerName === "string")
    data.playerName = cleanName(raw.playerName);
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
  for (const n of CampaignGraph) {
    const target = n.secretUnlockTarget;
    if (!target) continue;
    const discovered =
      data.records[n.id].secretCleared ||
      data.records[target].standardCleared ||
      (Array.isArray(raw.discoveredSecrets) &&
        raw.discoveredSecrets.includes(target)) ||
      (!Array.isArray(raw.discoveredSecrets) &&
        CampaignGraph.some(
          (s) =>
            s.districtId === n.districtId &&
            raw.records?.[s.id]?.secretCleared === true,
        ));
    if (discovered) {
      data.discoveredSecrets.push(target);
      data.records[n.id].secretCleared = true;
    }
  }
  if (
    !visibleNodes(data.discoveredSecrets).some(
      (n) => n.id === data.lastSelectedStageId,
    )
  )
    data.lastSelectedStageId = "morning-rush-01";
  data.revealSeen = data.seenCutscenes.includes("finale_reveal");
  data.campaignComplete =
    raw.campaignComplete === true &&
    gateOpen(data.defeatedBosses, data.records) &&
    data.revealSeen;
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
  get playerName() {
    return this.data.playerName;
  }
  get displayName() {
    return this.data.playerName || "Barista";
  }
  setPlayerName(name: string) {
    this.data.playerName = cleanName(name) || "Barista";
    this.write();
    return this.data.playerName;
  }
  get revealSeen() {
    return this.data.revealSeen;
  }
  get seenCutscenes() {
    return this.data.seenCutscenes;
  }
  districtName(id: number) {
    return this.data.enteredDistricts.includes(id)
      ? districts[id - 1].name
      : "District " + id;
  }
  enter(id: number) {
    if (!this.data.enteredDistricts.includes(id)) {
      this.data.enteredDistricts.push(id);
      this.write();
    }
  }
  see(id: Scene) {
    if (id === "finale_reveal") this.data.revealSeen = true;
    if (this.data.seenCutscenes.includes(id)) return;
    this.data.seenCutscenes.push(id);
    this.write();
  }
  defeat(id: BossId) {
    if (!bossAvailable(id, this.data.records, this.data.defeatedBosses)) return;
    if (id === "joel") {
      if (!this.revealSeen) return;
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
    if (!visibleNodes(this.data.discoveredSecrets).some((n) => n.id === id))
      return;
    if (!StageRegistry.has(id)) return;
    this.data.lastSelectedStageId = id;
    this.write();
  }
  private ghosts = new Map<
    string,
    { score: number; tick: number; replay: ReplayData }
  >();
  ghost(id: string) {
    const score = this.data.records[id]?.bestRankedScore;
    if (score == null) return;
    const current = this.ghosts.get(id);
    if (current?.score === score) return current;
    try {
      const text = this.storage().getItem("barista:pb:" + id);
      if (!text || text.length > 50000) return;
      const g = JSON.parse(text);
      if (
        g?.score === score &&
        validReplay(g.replay, id) &&
        !g.replay.activeKeystones.length &&
        g.tick ===
          g.replay.runs.reduce(
            (sum: number, [n]: [number, number]) => sum + n,
            0,
          )
      ) {
        this.ghosts.set(id, g);
        return this.ghosts.get(id);
      }
    } catch {}
  }
  private saveGhost(id: string, run: RunSummary) {
    if (
      !run.replay ||
      !validReplay(run.replay, id) ||
      run.replay.activeKeystones.length
    )
      return;
    const existing = this.ghost(id);
    if (existing && existing.tick <= run.tick) return;
    const ghost = { score: run.total, tick: run.tick, replay: run.replay };
    this.ghosts.set(id, ghost);
    const text = JSON.stringify(ghost);
    if (text.length > 50000) return;
    try {
      const store = this.storage();
      const write = () => store.setItem("barista:pb:" + id, text);
      try {
        write();
        return;
      } catch {}
      // Evict disposable online caches before other PB payloads. Never evict progress.
      if (store.removeItem)
        for (const prefix of ["barista:top:", "barista:pb:"])
          for (const other of StageRegistry.keys()) {
            const key = prefix + other;
            if (other === id && prefix === "barista:pb:") continue;
            if (store.getItem(key)) {
              store.removeItem(key);
              try {
                write();
                return;
              } catch {}
            }
          }
    } catch {}
  }
  record(id: string, run: RunSummary & { playtest?: boolean }) {
    if (run.playtest) return false;
    const stage = StageRegistry.get(id);
    if (!stage) return false;
    const record = this.data.records[id];
    if (run.exitType === "secret") {
      const target = CampaignGraph.find((n) => n.id === id)?.secretUnlockTarget;
      if (!target) return false;
      record.secretCleared = true;
      if (!this.data.discoveredSecrets.includes(target))
        this.data.discoveredSecrets.push(target);
    } else record.standardCleared = true;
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
    if (ranked && record.bestRankedScore === run.total) this.saveGhost(id, run);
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
