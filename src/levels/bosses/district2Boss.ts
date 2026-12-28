import { arena } from "./bossArenaBuilder";
export const district2Boss = arena(2, {
  id: "express",
  name: "Express",
  hp: 4,
  pattern: ["jets", "valves"],
});
