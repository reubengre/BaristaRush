import { seals } from "../entities/Boss";
import { gateOpen, arenas, bossAvailable } from "../campaign/CampaignGraph";
import type { SaveManager } from "../storage/SaveManager";
export function gate({
  data: { records, defeatedBosses: wins, campaignComplete },
}: SaveManager) {
  const open = gateOpen(wins);
  return `<div class="gate"><strong>${campaignComplete ? "♛ Champion · " : ""}Triple-Sealed Gate · ${wins.length}/3</strong>
 ${seals.map((id, i) => `<button data-boss="${id}" ${bossAvailable(id, records, wins) ? "" : "disabled"}><i class="${wins.includes(id) ? "broken" : ""}"></i> D${i + 1} · ${arenas[id].boss!.name} ${wins.includes(id) ? "✓" : ""}</button>`).join("")}
 <button data-boss="joel" ${open ? "" : "disabled"}>${open ? "Joel ▶" : "Finale locked"}</button></div>`;
}
