import { seals, type BossId } from "../entities/Boss";
import { bossAvailable, arenas } from "../campaign/CampaignGraph";
import type { SaveManager } from "../storage/SaveManager";
export function nameplate(id: BossId, revealed: boolean) {
  return id === "joel"
    ? revealed
      ? "JOEL — THE SIREN KING"
      : "???"
    : arenas[id].boss!.name;
}
export function gate(save: SaveManager) {
  const { records, defeatedBosses: wins, campaignComplete } = save.data;
  return `<div class="gate"><strong>${campaignComplete ? "♛ Champion Crown · " : ""}Triple-Sealed Gate · ${wins.length}/3</strong>
 ${([...seals, "joel"] as const)
   .map((id, i) => {
     const ready = bossAvailable(id, records, wins);
     const label =
       id === "joel" && !save.revealSeen
         ? "The Final Vault"
         : (id === "joel" ? "" : "D" + (i + 1) + " · ") +
           nameplate(id, save.revealSeen);
     return `<button title="${label}" data-boss="${id === "joel" ? "vault" : id}" ${ready ? "" : "disabled"}><i aria-hidden="true" class="${ready ? "ready" : "lock"}">${ready ? "▶" : ""}</i> ${label} ${(id === "joel" ? campaignComplete : wins.includes(id)) ? "✓" : ""}</button>`;
   })
   .join("")}</div>`;
}
