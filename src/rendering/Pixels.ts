export const ink = "#241B18",
  ivory = "#fff3cb",
  gold = "#ffbd45",
  jade = "#38b58a",
  pine = "#12584b";
export class Pixels {
  canvas = document.createElement("canvas");
  ctx: CanvasRenderingContext2D;
  constructor(
    public w: number,
    public h: number,
  ) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx = this.canvas.getContext("2d")!;
    this.ctx.imageSmoothingEnabled = false;
  }
  box(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(w),
      Math.round(h),
    );
  }
  frame(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    border = ink,
  ) {
    this.box(x, y, w, h, border);
    this.box(x + 1, y + 1, w - 2, h - 2, color);
  }
  oval(x: number, y: number, rx: number, ry: number, color: string) {
    for (let i = -ry; i <= ry; i++) {
      const d = Math.round(rx * Math.sqrt(1 - (i * i) / (ry * ry)));
      this.box(x - d, y + i, d * 2 + 1, 1, color);
    }
  }
  pattern(
    x: number,
    y: number,
    rows: string[],
    palette: Record<string, string>,
  ) {
    rows.forEach((r, j) =>
      [...r].forEach((v, i) => {
        if (palette[v]) this.box(x + i, y + j, 1, 1, palette[v]);
      }),
    );
  }
  // Expand the opaque silhouette by one texel without soft canvas strokes.
  outline() {
    const { ctx, w, h } = this;
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = 4 * (x + y * w) + 3;
        if (
          !data[i] &&
          (data[i - 4] || data[i + 4] || data[i - 4 * w] || data[i + 4 * w])
        )
          this.box(x, y, 1, 1, ink);
      }
    return this;
  }
}

// Five-bit rows, top to bottom. Shared by the shop signs and interface.
const letters: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 17, 17, 17, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [14, 16, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
  "#": [10, 10, 31, 10, 31, 10, 10],
  "/": [1, 1, 2, 4, 8, 16, 16],
  ":": [0, 4, 4, 0, 4, 4, 0],
  ".": [0, 0, 0, 0, 0, 6, 6],
  x: [0, 0, 17, 10, 4, 10, 17],
  "-": [0, 0, 0, 31, 0, 0, 0],
};
export function label(
  a: Pixels,
  x: number,
  y: number,
  text: string,
  color: string,
  size = 1,
) {
  for (const c of text) {
    letters[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i))
          a.box(x + i * size, y + j * size, size, size, color);
    });
    x += 6 * size;
  }
}
