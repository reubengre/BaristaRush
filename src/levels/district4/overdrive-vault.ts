import { course } from "../course";
export const title = "Overdrive Vault";
export const level = course(4, {
  id: "overdrive-vault",
  totalBeans: 33,
  end: 237,
  checkpoint: 87,
  shield: 4,
  espresso: 149,
  skywalks: [
    [31, 7, 9, "mug"],
    [43, 6.5, 12, "steam"],
    [58, 5, 12],
    [200, 8, 9, "steam"],
    [212, 6, 16, "mug"],
  ],
  sections: [
    [
      "Spark Row",
      ["spin", 10],
      ["mug", 34],
      ["gap", 49],
      ["steam", 64],
      ["spill", 76],
    ],
    ["Vault Floor", ["pocket", 96], ["gap", 114], ["mug", 127]],
    [
      "Afterglow",
      ["steam", 157],
      ["chain", 172],
      ["gap", 202],
      ["steam", 215],
      ["mug", 227],
    ],
  ],
});
