import { Pixels, ink, gold, ivory, pine, jade, label } from "./Pixels";
export function marker(kind: string) {
  const a = new Pixels(48, 84);
  if (kind === "checkpoint" || kind === "active") {
    const y = kind === "active" ? 2 : 34;
    a.frame(10, 1, 4, 83, gold);
    a.frame(13, y, 32, 20, pine);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++)
        if ((i + j) % 2 === 0) a.box(14 + i * 5, y + 2 + j * 5, 5, 5, ivory);
    a.frame(5, 77, 14, 7, ink);
  } else {
    a.frame(4, 0, 4, 84, gold);
    a.frame(40, 0, 4, 84, gold);
    a.frame(1, 2, 46, 20, pine);
    a.frame(3, 4, 42, 16, pine, gold);
    label(a, 13, 9, "OPEN", ivory);
  }
  return a.outline();
}
export function grate(width: number) {
  const a = new Pixels(width, 14);
  a.frame(0, 0, width, 14, ink);
  for (let x = 2; x < width - 5; x += 10)
    for (let i = 0; i < 10; i++) a.box(x + 4 - i * 0.45, 2 + i, 5, 1, gold);
  return a;
}

// A flush brass inlay among the roof rivets. Only light it underfoot.
export function beanSeal(active: boolean) {
  const a = new Pixels(16, 12);
  a.frame(0, 0, 16, 12, active ? pine : "#744832");
  a.oval(8, 5, 5, 4, ink);
  a.oval(8, 5, 4, 3, active ? gold : "#ba8050");
  for (let y = 3; y <= 7; y++) a.box(y < 5 ? 9 : y === 5 ? 8 : 7, y, 1, 1, ink);
  a.box(5, 4, 2, 1, active ? ivory : "#e0af74");
  return a;
}
export function downPrompt() {
  const a = new Pixels(44, 19);
  a.frame(1, 1, 42, 16, gold);
  a.box(3, 3, 38, 12, pine);
  label(a, 15, 5, "DOWN", ivory);
  a.box(8, 5, 2, 6, ivory);
  for (let i = 0; i < 4; i++) a.box(5 + i, 9 + i, 8 - 2 * i, 1, ivory);
  return a.outline();
}
