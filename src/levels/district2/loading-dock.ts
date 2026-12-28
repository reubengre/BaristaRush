import { course } from "../course";
export const title = "Loading Dock";
export const level = course(2, {
  id: "loading-dock",
  totalBeans: 24,
  end: 186,
  checkpoint: 79,
  shield: 6,
  espresso: 137,
  secret: [110, 0],
  skywalks: [
    [50, 6, 12, "steam"],
    [64, 4.5, 10],
  ],
  sections: [
    ["Intake", ["steam", 11], ["chain", 24], ["mug", 54], ["gap", 68]],
    ["Stackhouse", ["tower", 89], ["step", 114], ["steam", 126]],
    ["Dispatch", ["spin", 145], ["gap", 170]],
  ],
});
