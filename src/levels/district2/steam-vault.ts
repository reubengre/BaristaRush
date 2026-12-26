import { course } from "../course";
export const title = "Steam Vault";
export const level = course(2, {
  id: "steam-vault",
  totalBeans: 25,
  end: 198,
  checkpoint: 69,
  shield: 4,
  espresso: 125,
  skywalks: [
    [33, 6, 9, "steam"],
    [45, 5, 14, "steam"],
    [107, 6, 12],
  ],
  sections: [
    ["Vent Stack", ["tower", 10], ["steam", 34], ["steam", 47], ["gap", 58]],
    ["Bellows", ["chain", 80], ["mug", 111]],
    [
      "Condensation",
      ["steam", 133],
      ["pocket", 148],
      ["step", 167],
      ["steam", 181],
    ],
  ],
});
