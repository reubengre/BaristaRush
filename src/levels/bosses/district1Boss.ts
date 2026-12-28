import { arena } from "./bossArenaBuilder";
export const district1Boss = arena(1, {
  id: "siren",
  name: "Siren",
  hp: 3,
  pattern: ["sweep", "cups"],
});
