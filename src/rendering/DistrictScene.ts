import type { District } from "../campaign/Districts";
import { Pixels, ink } from "./Pixels";
export function districtArt(district: District) {
  const image = document.querySelector<HTMLImageElement>("#districts")!;
  const w = Math.floor(image.naturalWidth / 2),
    h = Math.floor(image.naturalHeight / 2);
  const pixels = new Pixels(w, h);
  pixels.ctx.drawImage(
    image,
    ((district.id - 1) % 2) * w,
    district.id > 2 ? h : 0,
    w,
    h,
    0,
    0,
    w,
    h,
  );
  return pixels;
}
export function tiles(w: number, h: number, d: District) {
  const a = new Pixels(w, h);
  a.box(0, 0, w, h, d.shade);
  const spacing = d.id === 3 ? 10 : 18;
  for (let y = 0; y < h; y += 8) {
    for (
      let x = y % 16 === 0 || d.id === 3 ? 0 : -spacing / 2;
      x < w;
      x += spacing
    ) {
      a.box(x + 1, y + 1, spacing - 1, 7, d.tile);
      a.box(x + 1, y + 1, spacing - 2, 1, d.accent + "66");
      a.box(x + 2, y + 6, spacing - 2, 2, ink + "44");
    }
  }
  a.frame(0, 0, w, 8, d.edge);
  for (let x = 0; x < w; x += 14) {
    a.box(x, 1, 1, 6, d.shade);
    a.box(x + 2, 5, 11, 2, d.tile);
  }
  if (h > 24) {
    a.frame(0, 16, w, 6, d.shade);
    a.box(0, 17, w, 2, d.accent);
    for (let x = 8; x < w - 5; x += d.id === 4 ? 24 : 43) {
      a.frame(x, 14, 6, 10, d.tile);
      a.box(x + 1, 15, 2, 7, d.edge);
      if (d.id === 4) {
        for (let i = 0; i < 10; i++)
          a.box(
            x + 2 - Math.min(i, 9 - i),
            27 + i,
            1 + 2 * Math.min(i, 9 - i),
            1,
            d.edge,
          );
      }
    }
  }
  a.box(0, h - 1, w, 1, ink);
  return a;
}

// Silhouettes in front of the painted plate move at a separate scroll speed.
export function fittings(d: District) {
  const a = new Pixels(184, 88);
  const dark = d.shade;
  if (d.id === 2) {
    for (const x of [12, 28, 162]) {
      a.frame(x, 0, 9, 88, d.tile);
      a.box(x + 2, 0, 2, 88, d.edge);
      for (let y = 4; y < 88; y += 28) a.frame(x - 2, y, 13, 6, d.tile);
    }
    a.oval(24, 42, 12, 12, ink);
    a.oval(24, 42, 10, 10, d.edge);
    a.oval(24, 42, 7, 7, dark);
    for (let i = 0; i < 6; i++) a.box(23 + i, 42 - i, 2, 2, d.edge);
  } else {
    const dock = d.id === 3;
    for (let x = 0; x < 184; x += 46) {
      const y = dock ? 49 : 55;
      a.frame(x, y, 6, 88 - y, dark);
      a.frame(x - 1, y, 8, 4, d.edge);
      for (let j = 0; j < 46; j++) {
        const py =
          y + 6 + Math.round((dock ? 12 : 2) * Math.sin((Math.PI * j) / 46));
        a.box(x + j, py, 1, 3, ink);
        a.box(x + j, py, 1, 1, d.accent);
        if (!dock && j % 9 === 5) a.box(x + j, py + 3, 2, 25, dark);
      }
    }
    a.frame(44, 22, 8, 66, dark);
    a.frame(41, 8, 14, 20, ink);
    a.box(43, 11, 10, 14, d.edge);
    a.box(47, 9, 2, 17, dark);
    a.box(39, 6, 18, 3, dark);
    a.box(44, 3, 8, 3, d.accent);
  }
  return a;
}
