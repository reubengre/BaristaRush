import type { WarpOptions } from "../core/Game";
import { StageRegistry } from "../campaign/StageRegistry";
import { hz } from "../config/physics";
import type { Result } from "../systems/ScoringSystem";
import { LocalScores } from "../storage/LocalScores";
export function time(tick: number) {
  const cs = Math.floor((tick * 100) / hz);
  const pair = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return pair(cs / 6000) + ":" + pair((cs / 100) % 60) + "." + pair(cs % 100);
}
export class ResultsUI {
  private scores = new LocalScores();
  private panel = document.querySelector<HTMLElement>("#results")!;
  private points = document.createElement("strong");
  private elapsed = 0;
  show(id: string, r?: Result, best = false, warp?: WarpOptions) {
    this.panel.hidden = !r;
    if (!r) return;
    const record =
      !warp?.testMode &&
      this.scores.submit(
        warp ? "practice:" + id : r.isRanked ? id : id + ":keystone",
        r.exitType,
        r.total,
      );
    const quota = StageRegistry.get(id)!.totalBeans;
    this.elapsed = 0;
    this.panel.replaceChildren(
      "Beans " +
        r.beans +
        " / " +
        quota +
        "    •    Golden Cups " +
        r.cups +
        " / 3",
      document.createElement("br"),
      time(r.tick) +
        "    •    Stomps " +
        r.stomps +
        "    •    Time +" +
        r.timeBonus +
        "    •    Exit +" +
        r.exitBonus,
      this.points,
      best || record ? "★ Personal Best" : "",
      document.createElement("br"),
      warp
        ? warp.testMode
          ? "Playtest · No save"
          : "Practice · Local only"
        : r.isRanked
          ? "Ranked"
          : "Unranked (Keystone Active)",
    );
  }
  draw(r: Result, ms: number) {
    this.elapsed += ms;
    this.points.textContent =
      Math.round(r.total * Math.min(1, this.elapsed / 600)) + " pts";
  }
}
