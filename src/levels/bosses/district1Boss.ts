import { arena } from "./bossArenaBuilder";
export const district1Boss = arena(1, {
  id: "express",
  name: "Espresso Express",
  hp: 3,
  pattern: ["charge", "cup"],
});
