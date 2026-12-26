import { course } from "../course";
export const title = "Reserve Summit";
export const level = course(4, {
  id: "reserve-summit",
  totalBeans: 42,
  end: 310,
  checkpoint: 129,
  shield: 6,
  espresso: 214,
  skywalks: [
    [80, 8, 10, "mug"],
    [93, 7, 13, "steam"],
    [109, 6, 10],
    [161, 7, 16, "mug"],
    [180, 6, 17, "steam"],
    [261, 7, 12, "mug"],
    [276, 6, 13, "steam"],
    [292, 7, 14],
  ],
  sections: [
    [
      "Gold Arcade",
      ["gap", 11],
      ["mug", 25],
      ["steam", 39],
      ["chain", 52],
      ["gap", 81],
      ["step", 96],
      ["steam", 111],
    ],
    ["Bell Tower", ["spin", 140], ["mug", 165], ["gap", 181], ["spill", 197]],
    [
      "Summit",
      ["step", 224],
      ["tower", 238],
      ["gap", 264],
      ["mug", 278],
      ["steam", 291],
      ["gap", 302],
    ],
  ],
});
