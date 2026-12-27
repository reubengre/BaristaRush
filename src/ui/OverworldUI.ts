import { sceneUrl } from "../rendering/DistrictScene";
import { gate } from "../rendering/GateScene";
import { arenas, bossAvailable } from "../campaign/CampaignGraph";
import type { BossId } from "../entities/Boss";
import type { DialogueUI } from "./DialogueUI";
import type { MapAction } from "../input/GamepadInput";
import type { Game } from "../core/Game";
import {
  CampaignGraph as graph,
  stateOf,
  type StageNode,
} from "../campaign/CampaignGraph";
import { districts } from "../campaign/Districts";
import { keystones } from "../campaign/Keystones";
import { StageRegistry } from "../campaign/StageRegistry";
import { SaveManager } from "../storage/SaveManager";
import { time } from "./ResultsUI";
import "./overworld.css";

function position(n: number) {
  return ((n - 1) % 2) * 100 + "% " + (n > 2 ? 100 : 0) + "%";
}
const stage = (id: string) => graph.find((n) => n.id === id)!;
export class OverworldUI {
  private root = document.querySelector<HTMLElement>("#overworld")!;
  private drawer = document.querySelector<HTMLDialogElement>("#modifiers")!;
  constructor(
    private game: Game,
    private save: SaveManager,
    private reset: () => void,
    signal: AbortSignal,
    private dialogue: DialogueUI,
    private leaderboard: import("./LeaderboardPanel").LeaderboardPanel,
  ) {
    game.selectedKeys = save.data.activeKeystones;
    this.root.addEventListener(
      "click",
      (event) => {
        const target = (event.target as Element).closest("button");
        if (!target) return;
        const { select, action } = target.dataset;
        const boss = target.dataset.boss as BossId | undefined;
        if (
          boss &&
          Object.hasOwn(arenas, boss) &&
          bossAvailable(boss, save.data.records, save.data.defeatedBosses)
        ) {
          game.restart(arenas[boss], save.data.activeKeystones);
          reset();
          this.dialogue.play(boss);
          return;
        }
        if (select) {
          this.save.select(select);
          this.draw();
          this.root
            .querySelector<HTMLButtonElement>(".node[aria-pressed=true]")
            ?.focus({ preventScroll: true });
        }
        if (action === "menu") game.menu();
        if (action === "keys") this.openKeys();
        if (action === "launch") {
          const node = stage(save.data.lastSelectedStageId);
          if (stateOf(node, save.data.records) === "locked") return;
          game.restart(StageRegistry.get(node.id)!, save.data.activeKeystones);
          reset();
        }
      },
      { signal },
    );
    this.drawer.addEventListener(
      "change",
      (event) => {
        const item = keystones.find(
          (k) => k.id === (event.target as HTMLInputElement).value,
        );
        if (item) {
          save.toggle(item.id);
          game.selectedKeys = save.data.activeKeystones;
          this.draw();
          this.drawer.querySelector("output")!.textContent = this.badge();
        }
      },
      { signal },
    );
    window.addEventListener(
      "keydown",
      (event) => {
        if (game.state !== "OVERWORLD" || this.drawer.open) return;
        if (event.key === "Escape") game.menu();
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          this.navigate(event.key === "ArrowRight" ? "next" : "previous");
        }
      },
      { signal },
    );
  }
  navigate(action: MapAction) {
    if (this.drawer.open) {
      if (action === "menu") this.drawer.close();
      return;
    }
    if (action === "launch" || action === "menu") {
      this.root
        .querySelector<HTMLButtonElement>('[data-action="' + action + '"]')
        ?.click();
      return;
    }
    const i = graph.indexOf(stage(this.save.data.lastSelectedStageId));
    this.save.select(
      graph[(i + (action === "next" ? 1 : -1) + graph.length) % graph.length]
        .id,
    );
    this.draw();
    this.root
      .querySelector<HTMLButtonElement>(".node[aria-pressed=true]")
      ?.focus({ preventScroll: true });
  }
  private badge() {
    return this.save.data.activeKeystones.length
      ? "Keystone Modified (Unranked)"
      : "Ranked";
  }
  private openKeys() {
    this.drawer.innerHTML = `<form method="dialog"><h2>Keystones</h2>
 <output>${this.badge()}</output><p>Any active Keystone makes the run unranked. Progress still counts.</p>
 ${keystones.map((k) => `<label><input type="checkbox" value="${k.id}" ${this.save.data.activeKeystones.includes(k.id) ? "checked" : ""}><span><strong>${k.name}</strong>${k.description}</span></label>`).join("")}
 <button>Done</button></form>`;
    this.drawer.showModal();
  }
  private route(node: StageNode) {
    const source = graph.find((n) => n.secretUnlockTarget === node.id);
    const { records } = this.save.data;
    return [...node.requires.map(stage), ...(source ? [source] : [])]
      .map((parent) => {
        const secret = source === parent;
        const found = secret
          ? records[parent.id].secretCleared
          : records[parent.id].standardCleared;
        const segment = `x1="${parent.districtId === node.districtId ? parent.mapX : -5}" y1="${parent.mapY}" x2="${node.mapX}" y2="${node.mapY}"`;
        return `<line ${segment} stroke="#241b18" stroke-width="8"/><line ${segment} stroke="${secret ? "#ffc942" : found ? "#75f7bd" : "#eee0be"}" stroke-width="4" ${found ? "" : 'stroke-dasharray="6 6"'}/>`;
      })
      .join("");
  }
  private card(n: StageNode) {
    const records = this.save.data.records,
      r = records[n.id],
      l = StageRegistry.get(n.id)!;
    const source = graph.find((s) => s.secretUnlockTarget === n.id);
    const locked = stateOf(n, records) === "locked";
    const hint = locked
      ? source
        ? "Find the secret exit in " + source.stageNumber
        : "Clear " + n.requires.map((id) => stage(id).stageNumber).join(" or ")
      : l.secretExit
        ? "Stomp the green hatch to reach " +
          stage(n.secretUnlockTarget!).stageNumber
        : n.stageNumber === "4-5"
          ? "Last stop in Reserve Spire."
          : "Reach the bell for a standard clear.";
    const pb = (score: number | null, ticks: number | null) =>
      score === null
        ? "—"
        : score + " pts" + (ticks === null ? "" : " · " + time(ticks));
    return `<div class="postcard">
 <div class="stage-art" style="background-image:url('${sceneUrl(n.id, n.theme)}')"><span>STAGE ${n.stageNumber}</span></div>
 <div class="stage-info">
 <h2>${n.title}</h2><div class="rank">${this.badge()}</div>
 <dl><dt>Ranked</dt><dd>${pb(r.bestRankedScore, r.bestRankedTimeTicks)}</dd>
 <dt>Keystone</dt><dd>${pb(r.bestKeystoneScore, r.bestKeystoneTimeTicks)}</dd>
 <dt>Beans</dt><dd>${r.bestBeans} / ${l.totalBeans}</dd>
 <dt>Golden Cups</dt><dd>${r.goldenCupsFound.length} / 3</dd>
 <dt>Exits</dt><dd>${r.standardCleared ? "✓" : "○"} Standard ${l.secretExit ? (r.secretCleared ? "✓" : "○") + " Secret" : ""}</dd></dl>
 <p>${hint}</p>
 <button data-action="launch" ${locked ? "disabled" : ""}>${locked ? "Locked" : "Play Stage ▶"}</button></div></div>`;
  }
  draw() {
    this.root.hidden = this.game.state !== "OVERWORLD";
    if (this.root.hidden) return;
    const { records, lastSelectedStageId, activeKeystones } = this.save.data;
    const n = stage(lastSelectedStageId),
      totals = this.save.totals();
    const district = districts[n.districtId - 1],
      nodes = graph.filter((s) => s.districtId === n.districtId);
    this.root.style.setProperty("--accent", district.accent);
    this.root.innerHTML = `<div class="atlas">
 <header><button data-action="menu">‹ Menu</button><h2>District Map</h2><div>${totals.cleared}/20 cleared · ${totals.cups}/60 cups · ${totals.beans} beans</div></header>
 ${gate(this.save)}<div class="district-tabs">${districts.map((d) => `<button aria-pressed="${d === district}" data-select="${graph[(d.id - 1) * 5].id}"><span>0${d.id}</span> ${d.name}</button>`).join("")}</div>
 <div class="map-grid">
 <div class="routes" style="background-position:${position(n.districtId)}">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${nodes.map((s) => this.route(s)).join("")}</svg>
 ${nodes
   .map((s) => {
     const status = stateOf(s, records);
     return `<button class="node ${status}" aria-label="${s.stageNumber} ${s.title}, ${status.replace("_", " ")}" aria-pressed="${n === s}" data-select="${s.id}" style="left:${s.mapX}%;top:${s.mapY}%"><span>${s.stageNumber}</span><small>${status === "locked" ? "LOCK" : status === "available" ? "OPEN" : status === "cleared_secret" ? "★" : "✓"}</small></button>`;
   })
   .join("")}</div>
 ${this.card(n)}
 </div>
 <footer><button data-action="keys">◆ Keystones · ${activeKeystones.length}/4</button><span>${this.save.sessionOnly ? "Session only · " : ""}Gold paths lead to secret stages</span></footer>
 </div>`;
    this.leaderboard.mount(this.root.querySelector(".stage-info")!, n.id);
  }
}
