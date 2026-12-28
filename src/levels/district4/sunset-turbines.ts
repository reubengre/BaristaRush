import { course } from "../course";
export const title = "Sunset Turbines";
export const level = course(4, {
  id: "sunset-turbines",
  totalBeans: 34,
  end: 258,
  checkpoint: 103,
  shield: 6,
  espresso: 189,
  secret: [221.5, 7],
  skywalks: [
    [136, 5, 11, "steam"],
    [150, 6, 10, "mug"],
    [164, 5, 12],
    [226, 8, 17, "steam"],
  ],
  sections: [
    [
      "Flywheels",
      ["mug", 12],
      ["gap", 26],
      ["steam", 41],
      ["pocket", 55],
      ["step", 75],
      ["gap", 90],
    ],
    ["Last Light", ["hatch", 112], ["steam", 136], ["mug", 149], ["gap", 164]],
    ["Rotor Hall", ["chain", 199], ["spill", 230], ["gap", 244]],
  ],
});
