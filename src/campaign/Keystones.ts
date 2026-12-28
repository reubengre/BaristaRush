import { physics } from "../config/physics";
export const keystones = [
  {
    id: "triple",
    name: "Triple Shot Rush",
    description:
      "Walk and sprint 20% faster with 10% more ground acceleration.",
  },
  {
    id: "heavy",
    name: "Heavy Roast",
    description: "20% stronger gravity and faster Butt-Stomps.",
  },
  {
    id: "unsafe",
    name: "No Safety Net",
    description: "No checkpoints. Death sends you back to the start.",
  },
  {
    id: "decaf",
    name: "Decaf Hazard",
    description: "Enemies patrol 25% faster. Cream shields disappear.",
  },
] as const;
export type Keystone = (typeof keystones)[number]["id"];
export function rulesFor(selected: readonly Keystone[] = []) {
  const activeKeystones = Object.freeze(
    keystones.map((k) => k.id).filter((k) => selected.includes(k)),
  );
  const fast = activeKeystones.includes("triple"),
    heavy = activeKeystones.includes("heavy"),
    decaf = activeKeystones.includes("decaf");
  return Object.freeze({
    activeKeystones,
    isRanked: !activeKeystones.length,
    physics: Object.freeze({
      ...physics,
      walk: physics.walk * (fast ? 1.2 : 1),
      sprint: physics.sprint * (fast ? 1.2 : 1),
      groundAccel: physics.groundAccel * (fast ? 1.1 : 1),
      rise: physics.rise * (heavy ? 1.2 : 1),
      fall: physics.fall * (heavy ? 1.2 : 1),
      stomp: physics.stomp * (heavy ? 1.2 : 1),
    }),
    checkpoints: !activeKeystones.includes("unsafe"),
    shields: !decaf,
    patrol: decaf ? 1.25 : 1,
  });
}
export type Rules = ReturnType<typeof rulesFor>;
