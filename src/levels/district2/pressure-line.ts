import { course } from "../course";
export const title = "Pressure Line";
export const level = course(2, {
  id: "pressure-line",
  totalBeans: 30,
  end: 229,
  checkpoint: 96,
  shield: 7,
  espresso: 153,
  skywalks: [
    [65, 7, 19, "steam"],
    [87, 5, 7],
    [127, 7, 9, "mug"],
  ],
  sections: [
    [
      "Heat Up",
      ["steam", 11],
      ["mug", 24],
      ["chain", 38],
      ["gap", 67],
      ["steam", 81],
    ],
    ["Return Pipe", ["spin", 106], ["steam", 132], ["step", 144]],
    ["Blowdown", ["gap", 161], ["chain", 175], ["mug", 206], ["steam", 219]],
  ],
});
