import { arena } from "./bossArenaBuilder";
export const finalBossJoel = arena(4, {
  id: "joel",
  name: "Joel • Overdrive",
  hp: 6,
  pattern: ["charge", "wave", "drop"],
});
