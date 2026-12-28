import { course } from "../course";
export const title = "Tide Market";
export const level = course(3, {
  id: "tide-market",
  totalBeans: 29,
  end: 192,
  checkpoint: 82,
  shield: 6,
  espresso: 140,
  secret: [105, 3.6],
  skywalks: [
    [114, 4, 11],
    [129, 3.6, 12, "mug"],
  ],
  sections: [
    [
      "Low Wharf",
      ["gap", 11],
      ["mug", 25],
      ["pocket", 40],
      ["gap", 56],
      ["spill", 69],
    ],
    ["Fish Stalls", ["terrace", 92], ["gap", 117], ["mug", 130]],
    ["Sea Wall", ["tower", 149], ["gap", 175]],
  ],
});
