import { arena } from "./bossArenaBuilder";
export const district3Boss = arena(3, {
  id: "crate",
  name: "Crate-Bot",
  hp: 5,
  pattern: ["cargo", "claw"],
});
