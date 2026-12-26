import { Pixels, ink, gold, ivory, pine, label } from "./Pixels";
const iron = "#43273a",
  chocolate = "#713637";
export function sunset() {
  const a = new Pixels(512, 320);
  const colors = [
    "#fa9771",
    "#ffa769",
    "#ffb666",
    "#ffc674",
    "#ffd988",
    "#ffe599",
    "#ffeba9",
  ];
  colors.forEach((c, i) => a.box(0, i * 25, 512, 25, c));
  a.box(0, 175, 512, 145, colors[6]);
  a.oval(225, 85, 39, 39, "#ffe89b");
  a.oval(225, 85, 31, 31, "#fff8c2");
  for (let i = 0; i < 11; i++) {
    const x = (i * 97) % 510,
      y = 24 + ((i * 27) % 109);
    if (x > 165 && x < 260) continue;
    for (let j = 0; j < 4; j++)
      a.oval(x + j * 9, y, 13, 2 + ((i + j * 3) % 8), "#ffeaba");
    a.box(x - 25, y, 84, 3, "#fff3c2");
  }
  for (const [x, y] of [
    [176, 61],
    [185, 57],
    [270, 78],
    [420, 52],
  ]) {
    a.box(x, y, 2, 1, "#b76550");
    a.box(x + 2, y + 1, 2, 1, "#b76550");
    a.box(x + 4, y, 2, 1, "#b76550");
  }
  return a;
}
export function skyline() {
  const a = new Pixels(512, 260);
  for (let n = 0; n < 2; n++) {
    const shade = n ? "#cc7051" : "#ea9865";
    for (let i = 0; i < 16; i++) {
      const x = i * 32,
        y = 92 + ((i * 37 + n * 11) % 49) + n * 30;
      a.box(x, y, 32, 260 - y, shade);
      a.box(x + 4, y - 13, 6, 14, shade);
      a.box(x + 2, y - 14, 10, 3, shade);
      if (i % 4 === 1) {
        a.oval(x + 17, y, 13, 16, shade);
        a.box(x + 16, y - 27, 2, 17, shade);
      }
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 5; k++)
          a.box(x + 4 + 6 * j, y + 6 + 10 * k, 3, 5, "#ffbc73");
    }
  }
  return a;
}
function bricks(a: Pixels, w: number, h: number, back = false) {
  const palette = back
    ? ["#be6043", "#c56948", "#ce7048", "#bb5f46"]
    : ["#87403a", "#954338", "#733437", "#a74d38"];
  a.box(0, 0, w, h, back ? "#a55040" : "#512638");
  for (let j = 0; j < h / 7; j++)
    for (let i = -1; i < w / 15; i++) {
      const x = i * 15 + (j % 2) * 7;
      a.box(x, 7 * j, 14, 6, palette[(i * i + 3 * j + i * j + 8) % 4]);
      a.box(x + 1, 7 * j, 10, 1, back ? "#df8655" : "#c86644");
      a.box(x + 11, 7 * j + 4, 2, 1, back ? "#ac503e" : "#692f31");
    }
}
function pipe(a: Pixels, x: number, y: number, length: number) {
  a.frame(x, y, 8, length, "#b46033", iron);
  a.box(x + 2, y + 1, 2, length - 2, "#ffda78");
  a.box(x + 4, y + 1, 2, length - 2, "#ec9841");
  for (let i = y + 6; i < y + length; i += 31) {
    a.frame(x - 2, i, 12, 5, "#cc7534", iron);
    a.box(x - 1, i + 1, 10, 1, gold);
  }
}
export function cafe() {
  const a = new Pixels(512, 230);
  for (const [x, y, w] of [
    [0, 55, 116],
    [210, 92, 128],
    [335, 68, 70],
  ]) {
    const wall = new Pixels(w, 200);
    bricks(wall, w, 200, true);
    a.ctx.drawImage(wall.canvas, x, y);
    a.box(x, y, w, 6, chocolate);
    a.box(x, y - 2, w, 3, "#ffbf6b");
    for (let u = x + 12; u < x + w - 20; u += 32) {
      a.frame(u, y + 14, 22, 34, "#713d42", chocolate);
      a.box(u + 3, y + 16, 16, 29, "#f99954");
      a.box(u + 3, y + 17, 16, 10, "#ffe190");
      a.box(u + 10, y + 15, 2, 31, chocolate);
      a.box(u, y + 28, 21, 2, chocolate);
      a.box(u - 2, y + 47, 26, 3, "#f69f55");
    }
    pipe(a, x + 1, y + 4, 159);
    if (w < 90) continue;
    // Stepped brick cornice, planter boxes and trailing leaves.
    for (let u = x + 7; u < x + w - 4; u += 9) a.box(u, y + 6, 4, 3, chocolate);
    for (let u = x + 13; u < x + w - 22; u += 32) {
      a.box(u, y + 45, 21, 5, "#743330");
      a.box(u, y + 45, 21, 2, "#f4a454");
      for (let k = 0; k < 6; k++) {
        const dx = u + k * 3,
          dy = y + 41 - ((k * k) % 5);
        a.box(dx, dy, 4, 5, "#425343");
        a.box(dx, dy, 3, 2, "#899346");
        if (k % 2) a.box(dx + 1, dy - 1, 2, 2, "#ffb354");
      }
    }
    a.frame(x + 16, y + 53, w - 32, 17, iron, chocolate);
    a.frame(x + 18, y + 55, w - 36, 13, iron, "#d78c50");
    const word = x ? "ROASTERY" : "CAFE";
    label(a, x + w / 2 - word.length * 3, y + 58, word, "#ffd381");
    for (let j = 0; j < 12; j++) {
      const dx = x + (j * w) / 12;
      a.box(dx, y + 70, Math.ceil(w / 12), 9, j % 2 ? "#963c38" : "#ffb56d");
      a.box(dx, y + 76, Math.ceil(w / 12), 5, j % 2 ? "#722d35" : "#dc7248");
    }
    for (let u = x + 10; u < x + w - 24; u += 34) {
      a.frame(u, y + 83, 30, 58, iron);
      a.box(u + 3, y + 85, 24, 48, "#ffad5e");
      a.box(u + 3, y + 88, 24, 18, "#ffdf88");
      a.box(u + 14, y + 85, 2, 49, iron);
      a.box(u + 1, y + 101, 28, 2, iron);
    }
  }
  // Hanging string lights across the open street.
  for (let i = 0; i < 99; i++) {
    const y = 71 + Math.round(Math.sin((i / 99) * Math.PI) * 16);
    a.box(114 + i, y, 1, 1, iron);
    if (i % 12 === 3) {
      a.box(113 + i, y, 3, 4, iron);
      a.oval(114 + i, y + 5, 2, 2, ivory);
    }
  }
  return a;
}
export function railing() {
  const a = new Pixels(192, 110);
  for (let i = 0; i < 192; i += 12) {
    a.box(i, 67, 2, 43, iron);
    a.oval(i + 6, 76, 5, 5, iron);
    a.ctx.clearRect(i + 3, 73, 7, 7);
    a.box(i + 5, 74, 3, 5, iron);
  }
  a.box(0, 66, 192, 3, iron);
  a.box(0, 82, 192, 2, iron);
  for (const x of [13, 145]) {
    a.box(x - 2, 62, 6, 48, iron);
    a.box(x, 64, 1, 40, "#ad5b3f");
    a.oval(x, 60, 3, 3, iron);
  }
  a.box(143, 27, 4, 40, iron);
  a.frame(138, 12, 14, 17, gold, iron);
  a.box(141, 14, 8, 12, ivory);
  a.box(144, 12, 2, 16, iron);
  a.box(136, 10, 18, 3, iron);
  a.box(140, 7, 10, 3, iron);
  a.box(144, 3, 2, 5, iron);
  for (let i = 0; i < 20; i++) {
    const x = 39 + i * 3,
      y = 93 - ((i * i + 3 * i) % 11);
    a.oval(x, y, 6, 7, "#254638");
    a.oval(x, y - 3, 5, 4, "#54733d");
    a.box(x - 2, y - 6, 4, 2, "#a3a348");
    if (i % 4 === 0) a.oval(x, y - 3, 2, 2, "#ef6741");
  }
  return a;
}
export function platform(w: number, h: number, roof: boolean) {
  const a = new Pixels(w, h);
  bricks(a, w, h);
  if (roof) a.box(0, 0, w, h, pine);
  a.box(0, 0, w, 9, ink);
  for (let x = 1; x < w; x += 16) {
    a.box(x, 1, 15, 5, "#e39a56");
    a.box(x, 1, 15, 2, ivory);
    a.box(x, 6, 15, 1, "#8e4837");
    a.box(x + 6, 10, 2, 2, gold);
  }
  if (h > 36) {
    a.frame(0, 25, w, 9, "#9c512e");
    a.box(0, 26, w, 3, gold);
    a.box(0, 26, w, 1, ivory);
    for (let x = 9; x < w - 6; x += 48) {
      a.frame(x, 22, 7, 15, "#ae6032");
      a.box(x + 1, 23, 2, 12, gold);
    }
  }
  a.box(0, 0, 1, h, ink);
  a.box(w - 1, 0, 1, h, ink);
  a.box(0, h - 1, w, 1, ink);
  return a;
}
