import { arena } from "./bossArenaBuilder";
export const district2Boss = arena(2, {
  id: "crate",
  name: "Crate-Bot 9000",
  hp: 4,
  pattern: ["steam", "drop"],
});
