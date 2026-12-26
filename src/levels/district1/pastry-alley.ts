import { course } from "../course";
export const title = "Pastry Alley";
export const level = course(1, {
  id: "pastry-alley",
  totalBeans: 24,
  end: 168,
  checkpoint: 74,
  shield: 5,
  espresso: 112,
  skywalks: [[46, 4, 12]],
  sections: [
    ["Butter Row", ["mug", 12], ["tower", 25], ["spill", 51], ["gap", 62]],
    ["Pie Stands", ["step", 83], ["pocket", 97], ["mug", 115]],
    ["Oven Run", ["gap", 129], ["terrace", 140]],
  ],
});
