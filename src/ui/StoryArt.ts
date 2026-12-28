import { Pixels, ink, gold, ivory, pine, jade } from "../rendering/Pixels";
import type { Scene } from "../story/scripts";

// Wordless scene accents above the dialogue. Their timeline advances only in the UI.
export function storyArt(id: Scene, line: number) {
  const strip = document.createElement("div");
  strip.className = "story-art";
  strip.setAttribute("aria-hidden", "true");
  const opening = id === "opening_lockout";
  if (opening || id.endsWith("_outro")) {
    const broken = opening ? 0 : Number(id[4]);
    for (let i = 0; i < 3; i++) {
      const a = new Pixels(29, 32);
      const open = i < broken;
      a.oval(14, 16, 14, 14, ink);
      a.oval(14, 16, 13, 13, pine);
      a.oval(14, 11, 8, 9, ink);
      a.oval(14, 11, 7, 8, gold);
      a.oval(14, 11, 4, 6, pine);
      if (open) a.box(17, 8, 6, 8, pine);
      a.frame(4, 13, 21, 16, open ? jade : gold);
      a.box(6, 14, 17, 2, ivory);
      if (open) {
        for (let j = 0; j < 5; j++) a.box(9 + j, 20 + j, 2, 2, ivory);
        for (let j = 0; j < 8; j++) a.box(13 + j, 24 - j, 2, 2, ivory);
      } else {
        a.oval(14, 20, 2, 2, ink);
        a.box(13, 22, 3, 4, ink);
      }
      if (i === broken - 1) a.canvas.className = "shatter";
      if (opening && line === 0) a.canvas.style.animationDelay = i * 0.18 + "s";
      strip.append(a.canvas);
    }
  } else if (id === "finale_defeat") {
    const a = new Pixels(49, 35);
    if (line >= 2) {
      a.oval(12, 17, 9, 9, gold);
      a.oval(12, 17, 5, 5, pine);
      a.box(20, 15, 26, 5, gold);
      for (const x of [34, 41]) a.box(x, 19, 4, 6, gold);
    } else {
      for (let i = -2; i <= 2; i++) {
        const x = 24 + i * 9,
          y = 5 + Math.abs(i) * 3;
        a.oval(x, y, 2, 2, ivory);
        for (let j = 0; j < 24 - y; j++)
          a.box(
            x - Math.floor(j / 3),
            y + j,
            1 + 2 * Math.floor(j / 3),
            1,
            gold,
          );
      }
      a.frame(4, 23, 41, 8, gold);
      a.box(7, 24, 35, 2, ivory);
      a.oval(24, 24, 3, 4, jade);
    }
    strip.append(a.outline().canvas);
  }
  return strip;
}
