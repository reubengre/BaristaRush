import { hz } from "../config/physics";
export class Clock {
  private remainder = 0;
  discardedMs = 0;
  advance(ms: number, step: () => void) {
    const capped = Math.min(250, Math.max(0, ms));
    this.remainder += (capped * hz) / 1000;
    const due = Math.floor(this.remainder + 1e-9);
    this.remainder = Math.max(0, this.remainder - due);
    this.discardedMs +=
      Math.max(0, ms - 250) + (Math.max(0, due - 5) * 1000) / hz;
    for (let n = 0; n < Math.min(due, 5); n++) step();
    return this.remainder;
  }
}
export class GameLoop {
  private id?: number;
  private last?: number;
  constructor(private frame: (ms: number) => void) {}
  private draw = (now: number) => {
    const delta = now - (this.last ?? now);
    this.last = now;
    this.id = requestAnimationFrame(this.draw);
    this.frame(delta);
  };
  reset() {
    this.last = undefined;
  }
  start() {
    if (this.id === undefined) this.id = requestAnimationFrame(this.draw);
  }
  stop() {
    if (this.id !== undefined) cancelAnimationFrame(this.id);
    this.id = undefined;
    this.reset();
  }
  dispose() {
    this.stop();
  }
}
