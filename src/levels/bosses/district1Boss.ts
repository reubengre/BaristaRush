import { arena } from "./bossArenaBuilder";
export const district1Boss = arena(1, {
  id: "siren",
  name: "Siren",
  hp: 3,
  lid: { height: 1.56, depth: 0.22, openTicks: 210 },
  pattern: ["sweep", "cups"],
});
