import { course } from "../course";
export const title = "Copper Crown";
export const level = course(2, {
  id: "copper-crown",
  totalBeans: 33,
  end: 252,
  checkpoint: 108,
  shield: 6,
  espresso: 177,
  skywalks: [
    [74, 7, 13, "mug"],
    [90, 5, 11],
    [144, 8, 24, "steam"],
    [207, 7, 13],
  ],
  sections: [
    [
      "Kiln Row",
      ["step", 12],
      ["steam", 26],
      ["gap", 40],
      ["spin", 53],
      ["mug", 78],
      ["steam", 93],
    ],
    ["Copper Run", ["chain", 117], ["gap", 148], ["steam", 162]],
    ["Stacks", ["tower", 186], ["mug", 213], ["gap", 228], ["steam", 241]],
  ],
});
