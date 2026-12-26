import { course } from "../course";
export const title = "Undertow";
export const level = course(3, {
  id: "undertow",
  totalBeans: 29,
  end: 210,
  checkpoint: 76,
  shield: 6,
  espresso: 144,
  skywalks: [
    [128, 7, 13],
    [145, 5, 12, "mug"],
    [161, 4, 9],
  ],
  sections: [
    ["Drift", ["mug", 12], ["pocket", 26], ["gap", 44], ["gap", 58]],
    ["Cross Tide", ["gap", 85], ["chain", 100], ["steam", 130]],
    ["Backwash", ["gap", 152], ["mug", 166], ["tower", 180]],
  ],
});
