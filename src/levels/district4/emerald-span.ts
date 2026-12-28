import { course } from "../course";
export const title = "Emerald Span";
export const level = course(4, {
  id: "emerald-span",
  totalBeans: 35,
  end: 279,
  checkpoint: 115,
  shield: 5,
  espresso: 205,
  secret: [144, 7],
  skywalks: [
    [48, 7, 12],
    [63, 6, 16, "mug"],
    [153, 7, 18, "steam"],
    [235, 6, 16, "steam"],
    [255, 5, 12],
  ],
  sections: [
    [
      "Green Line",
      ["steam", 10],
      ["tower", 24],
      ["gap", 50],
      ["mug", 62],
      ["gap", 76],
      ["step", 94],
    ],
    ["High Bridge", ["chain", 126], ["mug", 156], ["steam", 170], ["gap", 185]],
    ["Needles", ["spin", 215], ["step", 240], ["mug", 252], ["gap", 266]],
  ],
});
