import { course } from "../course";
export const title = "Bean Silos";
export const level = course(2, {
  id: "bean-silos",
  totalBeans: 32,
  end: 221,
  checkpoint: 92,
  shield: 7,
  espresso: 175,
  secret: [53.5, 6.7],
  skywalks: [
    [62, 7.5, 13, "mug"],
    [77, 6.5, 8],
    [179, 8, 16, "steam"],
  ],
  sections: [
    [
      "Hoppers",
      ["gap", 12],
      ["steam", 25],
      ["tower", 40],
      ["mug", 67],
      ["step", 79],
    ],
    ["Service Lift", ["hatch", 102], ["steam", 127], ["gap", 140]],
    ["High Walk", ["chain", 153], ["steam", 184], ["mug", 198], ["gap", 212]],
  ],
});
