import { course } from "../course";
export const title = "Foghorn Quay";
export const level = course(3, {
  id: "foghorn-quay",
  totalBeans: 33,
  end: 224,
  checkpoint: 85,
  shield: 4,
  espresso: 153,
  secret: [125.75, 5],
  skywalks: [
    [46, 6, 13],
    [63, 5.1, 14, "mug"],
    [117, 5, 11],
  ],
  sections: [
    [
      "Fog Bank",
      ["gap", 11],
      ["spin", 24],
      ["mug", 49],
      ["spill", 63],
      ["gap", 74],
    ],
    ["Signal Box", ["hatch", 95], ["gap", 120], ["steam", 134]],
    ["South Pier", ["mug", 163], ["pocket", 179], ["gap", 195], ["gap", 209]],
  ],
});
