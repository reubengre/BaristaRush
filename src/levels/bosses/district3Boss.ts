import { arena } from "./bossArenaBuilder";
export const district3Boss = arena(3, {
  id: "siren",
  name: "Siren of the Strip",
  hp: 5,
  pattern: ["surge", "slam"],
});
