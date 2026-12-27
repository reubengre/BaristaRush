import type { Game } from "../core/Game";
// Original eight-note phrases. Negative steps leave room for the bass.
const tunes = {
  kiosk: [92, 55, 0, 7, 11, 14, -1, 9, 7, 4],
  market: [112, 60, 4, 7, 12, -1, 9, 14, 7, 2],
  roastery: [126, 50, 0, 3, 10, 7, 5, -1, 12, 10],
  docks: [84, 53, 7, -1, 14, 12, 10, 3, -1, 5],
  spire: [132, 57, 12, 7, 15, 10, 14, 5, 3, 7],
  boss: [145, 48, 0, 12, 3, 7, 1, 8, 7, 3],
  joel: [158, 46, 12, 13, 7, 0, 10, 15, 6, 7],
  victory: [118, 60, 0, 4, 7, 14, 16, -1, 19, -1],
};
type Tune = keyof typeof tunes;
export function zone(g: Game): Tune {
  if (g.state === "MAIN_MENU" || g.state === "OVERWORLD") return "kiosk";
  if (g.state === "LEVEL_COMPLETE") return "victory";
  if (g.world.boss) return g.world.boss.spec.id === "joel" ? "joel" : "boss";
  return g.world.level.theme ?? "market";
}
export class Music {
  private current = "";
  private voice?: GainNode;
  private next = 0;
  private index = 0;
  constructor(
    private ctx: AudioContext,
    private out: GainNode,
  ) {}
  update(game: Game) {
    const tune = zone(game),
      phase = tune === "boss" || tune === "joel" ? game.world.boss!.phase : 1;
    const [bpm, root, ...notes] = tunes[tune],
      beat = 30 / (bpm + 12 * (phase - 1));
    const now = this.ctx.currentTime;
    if (this.current !== tune + phase) {
      // Previously scheduled tails fade through their own bus.
      this.voice?.gain.setTargetAtTime(0, now, 0.11);
      this.voice = this.ctx.createGain();
      this.voice.gain.setValueAtTime(0, now);
      this.voice.gain.linearRampToValueAtTime(1, now + 0.38);
      this.voice.connect(this.out);
      this.current = tune + phase;
      this.index = 0;
      this.next = now + 0.01;
    }
    this.next = Math.max(now, this.next);
    while (this.next < now + 0.17) {
      const i = this.index++,
        key = root + [0, 5, -2, 0][Math.floor(i / 8) % 4];
      const note = notes[i % 8];
      if (note >= 0) this.tone(key + note, beat * 1.35, 0.095, "triangle");
      if (i % 2 === 0)
        this.tone(key - 12 + (i % 4 ? 7 : 0), beat * 1.7, 0.11, "sine");
      if (phase > 1 && i % 2) this.tone(key + 12, beat * 0.4, 0.028, "square");
      this.next += beat;
    }
  }
  private tone(
    note: number,
    length: number,
    level: number,
    type: OscillatorType,
  ) {
    const t = this.next,
      osc = this.ctx.createOscillator(),
      gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    // A short FM attack gives the lead a ceramic, bell-like edge.
    if (type === "triangle") {
      const mod = this.ctx.createOscillator(),
        depth = this.ctx.createGain();
      mod.frequency.value = osc.frequency.value * 2;
      depth.gain.setValueAtTime(osc.frequency.value * 0.65, t);
      depth.gain.exponentialRampToValueAtTime(0.01, t + length * 0.55);
      mod.connect(depth).connect(osc.frequency);
      mod.start(t);
      mod.stop(t + length);
    }
    osc.connect(gain).connect(this.voice!);
    osc.start(t);
    osc.stop(t + length + 0.01);
  }
}
