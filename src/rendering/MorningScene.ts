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
  } else if (kind === "secret") {
    a.frame(1, 73, 46, 11, jade);
    a.box(3, 74, 42, 2, ivory);
    for (const y of [43, 52])
      for (let i = -8; i <= 8; i++) a.box(23 + i, y - Math.abs(i), 3, 4, jade);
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
