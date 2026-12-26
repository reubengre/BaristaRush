import { course } from "../course";
export const title = "Patio Promenade";
export const level = course(1, {
  id: "patio-promenade",
  totalBeans: 27,
  end: 206,
  checkpoint: 86,
  shield: 7,
  espresso: 151,
  skywalks: [
    [44, 4.5, 15, "mug"],
    [120, 6, 16],
  ],
  sections: [
    [
      "Garden Steps",
      ["step", 11],
      ["terrace", 22],
      ["gap", 47],
      ["mug", 60],
      ["spill", 73],
    ],
    ["Sun Deck", ["chain", 95], ["steam", 126], ["gap", 138]],
    ["Umbrellas", ["mug", 158], ["spin", 172], ["step", 195]],
  ],
});
