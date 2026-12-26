import { course } from "../course";
export const title = "Midnight Ferry";
export const level = course(3, {
  id: "midnight-ferry",
  totalBeans: 39,
  end: 262,
  checkpoint: 112,
  shield: 6,
  espresso: 184,
  skywalks: [
    [64, 6.1, 16, "mug"],
    [84, 4.9, 15],
    [219, 7, 12, "steam"],
    [235, 5, 14],
  ],
  sections: [
    [
      "Cargo Row",
      ["gap", 12],
      ["mug", 27],
      ["tower", 41],
      ["gap", 68],
      ["steam", 82],
      ["gap", 97],
    ],
    ["Ballast", ["pocket", 122], ["spill", 140], ["mug", 153], ["gap", 168]],
    ["Departure", ["chain", 192], ["gap", 222], ["mug", 235], ["gap", 250]],
  ],
});
