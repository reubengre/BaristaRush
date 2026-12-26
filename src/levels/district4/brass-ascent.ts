import { course } from "../course";
export const title = "Brass Ascent";
export const level = course(4, {
  id: "brass-ascent",
  totalBeans: 29,
  end: 231,
  checkpoint: 95,
  shield: 5,
  espresso: 166,
  skywalks: [
    [65, 8, 12, "steam"],
    [80, 7, 9, "mug"],
    [127, 6, 12],
    [141, 4, 11],
  ],
  sections: [
    [
      "Lift Court",
      ["step", 12],
      ["steam", 26],
      ["chain", 39],
      ["gap", 69],
      ["mug", 82],
    ],
    ["Arc Lights", ["spin", 105], ["gap", 130], ["steam", 143]],
    ["Dusk Walk", ["mug", 176], ["tower", 190], ["gap", 217]],
  ],
});
