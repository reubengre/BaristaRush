import { Pixels, ink, ivory, gold, jade, pine } from "./Pixels";
const red = "#f04c32",
  rust = "#9c3526",
  skin = "#ffba74",
  rose = "#e67344",
  hair = "#65332b",
  shadow = "#b68b78";
export type Pose = "idle" | "run" | "jump" | "fall" | "spin" | "stomp";
export function barista(pose: Pose, frame: number) {
  const a = new Pixels(40, 42);
  const run = pose === "run",
    spin = pose === "spin",
    stomp = pose === "stomp",
    leap = pose === "jump" || pose === "fall";
  const stride = run
    ? [0, 4, 1, -3][frame]
    : pose === "fall"
      ? 1
      : leap
        ? 4
        : 0;
  const bob = stomp ? 5 : leap || spin ? 0 : frame % 2;
  const x = run ? 12 : 10,
    y = 5 + bob;
  // Boots and trouser cuffs.
  for (const side of [-1, 1]) {
    const toe = 19 + side * (4 + stride);
    const base = 40 - (side < 0 && leap ? 4 : run && side * stride < 0 ? 3 : 0);
    a.box(
      Math.min(19, toe) - 2,
      33,
      Math.abs(toe - 19) + 5,
      base - 33,
      "#40304a",
    );
    a.frame(toe - 3, base - 4, 8, 5, hair);
    a.box(toe - 2, base - 3, 4, 1, "#b96237");
    a.box(toe - 2, base, 6, 1, "#e19552");
  }
  if (run || leap || spin) {
    a.box(4, 24 + bob, 11, 3, rust);
    a.box(2, 22 + bob, 7, 3, red);
    a.box(3, 22 + bob, 4, 1, gold);
  }
  a.box(13, 22 + bob, 13, 12 - bob, ivory);
  a.frame(14, 24 + bob, 13, 12 - bob, pine);
  a.box(16, 25 + bob, 9, 8 - bob, jade);
  a.box(17, 29 + bob, 8, 4 - bob / 2, pine);
  a.box(20, 29 + bob, 3, 2, gold);
  a.box(17, 26 + bob, 1, 2, ivory);
  a.box(23, 26 + bob, 1, 2, ivory);
  a.box(16, 33, 9, 1, "#0c3d36");
  a.box(13, 23 + bob, 13, 2, red);
  for (const side of [-1, 1]) {
    const ax = side < 0 ? 10 - stride : 25 + stride;
    const ay = stomp ? 29 : leap && side > 0 ? 18 : 25 + bob;
    a.frame(ax, ay, 6, 7, ivory);
    a.box(ax + 1, ay + 4, 4, 2, shadow);
    a.frame(ax + 1, leap && side > 0 ? ay - 3 : ay + 5, 6, 5, skin);
  }
  a.pattern(
    x,
    y,
    [
      "......ggggggg",
      "....gglllllllgg",
      "..ggllgggggggggg",
      "..glggggggggyyggg",
      ".gggggggggggyyggg",
      ".ppppppppggggggggggggg",
      ".pppppppppppppppppppppp",
      "..###########yyyyyyyyy",
      ".hhhhhh##hh##sssss#",
      "hhhhh#hh#h#sssssss#",
      "h#hhh#shh#sssss##ss",
      "h#hh#sssh#sssss##ss",
      "hhh##rsr#ssssss##sss",
      "hhhhh#rssssrrsssssrr",
      "..h#hh#rssssssss##s",
      "...#h##rrsssssssss",
      "........rrrrrrrrr",
    ],
    {
      g: pine,
      l: jade,
      p: "#123d39",
      y: gold,
      h: hair,
      "#": ink,
      s: skin,
      r: rose,
    },
  );
  if (pose === "idle" && frame === 3) a.box(x + 15, y + 10, 2, 2, skin);
  if (spin) {
    if (frame % 2) {
      a.box(x + 2, y + 9, 17, 6, hair);
      a.box(14, 25, 12, 7, pine);
      a.box(15, 27, 10, 1, ivory);
    }
    for (const j of [0, 1]) {
      a.box(2 + j * 3, 25 + j * 4, 31, 1, gold);
      a.box(5 + j * 4, 24 + j * 4, 25, 1, ivory);
    }
  }
  if (stomp)
    for (const i of [8, 18, 28]) {
      a.box(i, 2, 1, 6, ivory);
      a.box(i + 2, 5, 1, 4, gold);
    }
  return a.outline();
}
export function mug(frame: number) {
  const a = new Pixels(30, 33);
  for (const x of [7, 14, 20])
    for (let i = 0; i < 8; i++)
      a.box(
        x + Math.round(Math.sin((i + frame * 2) * 0.8)),
        i + 1,
        2,
        1,
        ivory,
      );
  for (const x of [6, 17]) {
    a.box(x, 27, 4, 4, hair);
    a.box(x - 2, 30 - (x === 6 ? frame % 2 : 0), 8, 2, ink);
  }
  a.frame(20, 14, 9, 9, ivory);
  a.frame(22, 16, 5, 5, hair);
  a.box(5, 12, 18, 14, shadow);
  a.box(7, 23, 14, 5, shadow);
  a.box(6, 13, 14, 12, ivory);
  a.box(8, 23, 11, 4, ivory);
  a.frame(3, 10, 22, 5, ivory);
  a.box(5, 11, 18, 2, hair);
  for (const s of [-1, 1]) {
    const x = 13 + s * 5;
    a.box(x - 2, 17, 5, 4, ink);
    a.box(x - 1, 18, 2, 2, red);
    for (let i = 0; i < 4; i++) a.box(x - s * (i * 2 - 3), 15 + i, 2, 2, ink);
  }
  a.box(10, 23, 7, 2, ink);
  a.box(12, 22, 3, 1, ink);
  return a.outline();
}
export function icon(kind: string) {
  const a = new Pixels(28, 30);
  switch (kind) {
    case "bean":
      a.pattern(
        7,
        13,
        [
          ".....kkkkkk",
          "...kkyyyyyyk",
          "..kyywwworryk",
          ".kywworrrhoyk",
          ".kyworrhhooyk",
          "kyworrhhoorryk",
          "kyorrrhhoorryk",
          "kyorrhhoorrryk",
          "kyrhhhoorrrrok",
          "korhhoorrrrok",
          ".khhoorrrrrok",
          ".khoorrrrrok",
          "..korrrrrok",
          "...koooook",
          "....kkkkk",
        ],
        { k: ink, y: gold, w: ivory, o: "#e58338", r: "#a44d32", h: hair },
      );
      break;
    case "golden_cup":
      a.frame(3, 9, 22, 9, gold);
      a.frame(5, 11, 18, 5, rust);
      a.box(12, 18, 4, 9, gold);
      a.box(7, 25, 14, 3, gold);
      a.oval(14, 14, 6, 7, "#dc7116");
      a.box(7, 8, 14, 9, gold);
      a.box(6, 7, 16, 2, ivory);
      a.box(9, 10, 2, 7, ivory);
      a.box(13, 13, 6, 1, ivory);
      a.box(16, 11, 1, 5, ivory);
      break;
    case "spill":
      a.oval(14, 26, 12, 2, hair);
      a.oval(12, 24, 8, 2, rust);
      a.box(7, 23, 6, 1, ivory);
      for (const x of [6, 14, 21]) a.box(x, 19 - (x % 3), 2, 2, red);
      break;
    case "steam":
      for (const x of [6, 13, 20])
        for (let i = 0; i < 20; i++) {
          const dx = x + Math.round(2 * Math.sin(i * 0.43));
          a.box(dx, 4 + i, 4, 1, red);
          a.box(dx, 4 + i, 2, 1, ivory);
        }
      a.frame(1, 24, 26, 5, hair);
      for (let i = 3; i < 25; i += 4) a.box(i, 25, 2, 2, gold);
      break;
    case "sign":
      for (let i = 0; i < 19; i++)
        a.box(9 - i * 0.27, 9 + i, 10 + i * 0.54, 1, gold);
      a.box(2, 26, 24, 3, "#da681d");
      a.box(12, 11, 4, 9, ink);
      a.box(12, 21, 4, 3, ink);
      break;
    case "double_espresso":
    case "whipped_cream_shield": {
      const foam = kind === "whipped_cream_shield";
      a.box(6, 10, 16, 17, foam ? pine : red);
      a.box(8, 26, 12, 3, hair);
      a.box(6, 14, 16, 10, foam ? jade : gold);
      a.box(4, 8, 20, 4, ivory);
      if (foam) {
        for (let i = 0; i < 3; i++)
          a.oval(13 + i, 9 - i * 3, 7 - 2 * i, 2, ivory);
        a.box(12, 15, 4, 8, ivory);
        a.box(10, 17, 8, 4, ivory);
      } else {
        a.box(6, 7, 16, 3, hair);
        a.box(11, 15, 3, 8, ink);
        a.box(16, 15, 3, 8, ink);
      }
      break;
    }
    case "bell":
      a.oval(14, 19, 10, 10, gold);
      a.box(12, 5, 4, 5, hair);
      a.box(8, 13, 2, 7, ivory);
      a.frame(1, 23, 26, 6, pine);
      break;
  }
  return a.outline();
}
export function awning(width: number, press: number) {
  const a = new Pixels(width, 26);
  const y = 1 + press;
  for (const x of [10, width - 21]) {
    a.frame(x - 2, 22, 15, 3, hair);
    for (let i = 0; i < 3; i++) {
      const sy = 12 + i * 3 + press * (1 - i / 3);
      for (let j = 0; j < 10; j++) {
        const row = sy + Math.floor((9 - j) / 4);
        a.box(x + j, row, 1, 2, "#9f5438");
        a.box(x + j, row, 1, 1, j < 4 ? ivory : gold);
      }
    }
  }
  a.frame(1, y, width - 2, 9, pine);
  for (let i = 0; i < 10; i++) {
    const x = 2 + (i * (width - 4)) / 10,
      w = Math.ceil((width - 4) / 10);
    a.box(x, y + 1, w, 8, i % 2 ? ivory : jade);
    a.box(x, y + 6, w, 5, i % 2 ? "#ffcb88" : pine);
    a.box(x + 2, y + 11, w - 4, 1, i % 2 ? "#e79957" : "#0d473a");
    a.box(x, y + 2, w, 1, i % 2 ? "#fffbee" : "#84db9b");
  }
  return a.outline();
}
