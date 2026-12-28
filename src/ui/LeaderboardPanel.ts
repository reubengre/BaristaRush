import type { Game } from "../core/Game";
import type { SaveManager } from "../storage/SaveManager";
import {
  DEFAULT_LEADERBOARD_URL,
  LeaderboardClient,
} from "../leaderboard/LeaderboardClient";
import { cleanName, type Board } from "../leaderboard/LeaderboardTypes";
import type { Result } from "../systems/ScoringSystem";
import type { GhostKind, GhostMode } from "../replay/ReplayTypes";
import { ReplayPlayer } from "../replay/ReplayPlayer";
import { time } from "./ResultsUI";
import "./leaderboard.css";

export class LeaderboardPanel {
  private client = new LeaderboardClient(
    import.meta.env.VITE_LEADERBOARD_URL || DEFAULT_LEADERBOARD_URL,
  );
  private mode: GhostMode = "Auto";
  constructor(
    game: Game,
    private save: SaveManager,
  ) {
    // Prime the landing menu shortcut without delaying launch.
    void this.client.get("morning-rush-01");
    game.loadGhosts = (id) => {
      const ghosts = new Map<GhostKind, ReplayPlayer>();
      const top = this.client.cached(id)?.entries[0]?.replay,
        pb = save.ghost(id)?.replay;
      const mode = this.mode === "Auto" ? (top ? "#1" : "PB") : this.mode;
      if (top && (mode === "Both" || mode === "#1"))
        ghosts.set("#1", new ReplayPlayer(top));
      if (pb && (mode === "Both" || mode === "PB"))
        ghosts.set("PB", new ReplayPlayer(pb));
      return ghosts;
    };
    game.loadGhostNames = (id) => {
      const names = new Map<GhostKind, string>();
      const top = this.client.cached(id)?.entries[0];
      if (top?.replay) names.set("#1", top.playerName);
      if (save.ghost(id)?.replay) names.set("PB", save.displayName);
      return names;
    };
  }
  mount(parent: HTMLElement, id: string, run?: Result) {
    const panel = document.createElement("div");
    panel.className = "leaderboard";
    panel.innerHTML =
      '<h3>Ranked · Top 5</h3><div class="ranks"></div><label>Race ghost <select aria-label="Race ghost"></select></label>';
    parent.append(panel);
    const select = panel.querySelector("select")!;
    const rows = panel.querySelector<HTMLElement>(".ranks")!;
    const render = (board?: Board) => {
      rows.replaceChildren();
      const entries = board?.entries ?? [];
      const pb = this.save.ghost(id);
      const best = this.save.data.records[id].bestRankedScore;
      if (!entries.length)
        rows.textContent = board
          ? "No ranked runs yet"
          : this.client.url
            ? "Board unavailable"
            : "Local mode";
      entries.forEach((e, i) => {
        const row = document.createElement("div");
        for (const value of [
          "#" + (i + 1),
          e.playerName,
          String(e.score),
          time(e.timeTicks),
          e.exitType === "secret" ? "Secret" : "Standard",
          e.replay ? "◆" : "",
        ]) {
          const cell = document.createElement("span");
          cell.textContent = value;
          if (value === e.playerName) cell.title = value;
          row.append(cell);
        }
        rows.append(row);
      });
      if (best !== null || entries[0]?.replay) {
        const note = document.createElement("small");
        note.textContent = [
          best !== null
            ? "PB " + best + " pts" + (pb ? " · " + time(pb.tick) : "")
            : "",
          entries[0]?.replay ? "◆ Leader ghost" : "",
        ]
          .filter(Boolean)
          .join("  ·  ");
        rows.append(note);
      }
      const auto = entries[0]?.replay ? "#1" : pb ? "PB" : "None";
      select.replaceChildren(
        ...(["Auto", "None", "PB", "#1", "Both"] as const).map(
          (m) =>
            new Option(
              m === "Auto" ? "Auto · " + auto : m,
              m,
              false,
              m === this.mode,
            ),
        ),
      );
    };
    select.onchange = () => (this.mode = select.value as GhostMode);
    select.onkeydown = (e) => e.stopPropagation();
    render(this.client.cached(id));
    let submitting = false;
    void this.client.get(id).then((board) => {
      if (panel.isConnected && !submitting) render(board);
    });
    if (!run) return;
    if (!run.isRanked || run.activeKeystones.length) return;
    if (!this.client.url || !run.replay) return;
    const form = document.createElement("form");
    form.innerHTML =
      '<input required maxlength="16" placeholder="Display name" aria-label="Display name"><button>Submit run</button><output></output>';
    const input = form.querySelector("input")!,
      button = form.querySelector("button")!,
      status = form.querySelector("output")!;
    input.value = this.save.displayName;
    input.onkeydown = (e) => e.stopPropagation();
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (button.disabled) return;
      input.value = cleanName(input.value);
      if (!input.value) {
        status.textContent = "Use letters or numbers.";
        return;
      }
      this.save.setPlayerName(input.value);
      submitting = true;
      button.disabled = true;
      status.textContent = "Submitting…";
      const updated = await this.client.submit(id, input.value, run);
      if (updated) {
        render(updated);
        status.textContent = "Run verified";
      } else {
        status.textContent = "Offline or rejected. Try again.";
        button.disabled = false;
      }
    };
    panel.append(form);
  }
}
