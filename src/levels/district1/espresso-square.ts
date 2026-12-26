import { course } from "../course";
export const title = "Espresso Square";
export const level = course(1, {
  id: "espresso-square",
  totalBeans: 33,
  end: 226,
  checkpoint: 101,
  shield: 6,
  espresso: 147,
  skywalks: [
    [57, 5, 12],
    [71, 4, 13, "mug"],
  ],
  sections: [
    [
      "Tin Stalls",
      ["spill", 10],
      ["mug", 21],
      ["spin", 36],
      ["step", 60],
      ["gap", 73],
      ["mug", 85],
    ],
    ["The Arcade", ["gap", 110], ["tower", 124], ["steam", 150]],
    [
      "Last Orders",
      ["step", 165],
      ["mug", 177],
      ["pocket", 190],
      ["spill", 207],
      ["gap", 217],
    ],
  ],
});
