import { course } from "../course";
export const title = "Cloud Bar";
export const level = course(1, {
  id: "cloud-bar",
  totalBeans: 23,
  end: 154,
  checkpoint: 64,
  shield: 4,
  espresso: 94,
  skywalks: [
    [36, 8, 9],
    [48, 6, 12],
    [94, 5, 14],
  ],
  sections: [
    ["Cloudbreak", ["chain", 10], ["gap", 39], ["gap", 52]],
    ["Vapor Trail", ["tower", 73], ["steam", 103]],
    ["Skyline", ["chain", 117], ["gap", 144]],
  ],
});
