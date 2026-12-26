import { course } from "../course";
export const title = "Dry Dock";
export const level = course(3, {
  id: "drydock",
  totalBeans: 31,
  end: 231,
  checkpoint: 93,
  shield: 5,
  espresso: 164,
  skywalks: [
    [78, 6, 12, "mug"],
    [205, 6.1, 12],
  ],
  sections: [
    [
      "Slipway",
      ["mug", 12],
      ["gap", 24],
      ["gap", 38],
      ["chain", 52],
      ["spill", 81],
    ],
    ["Hull Bay", ["pocket", 103], ["mug", 120], ["step", 135], ["gap", 149]],
    ["Rivets", ["spill", 173], ["spin", 185], ["gap", 211]],
  ],
});
