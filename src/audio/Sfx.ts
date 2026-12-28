import type { Cue } from "../core/Cues";
// Start Hz, end Hz, seconds, waveform, optional answering pitches.
const voices: Record<
  Cue,
  [number, number, number, OscillatorType, ...number[]]
> = {
  jump: [280, 720, 0.14, "square"],
  spin: [490, 1150, 0.09, "triangle", 810, 1040],
  dive: [630, 90, 0.15, "sawtooth"],
  slam: [155, 34, 0.19, "triangle", 52],
  land: [112, 55, 0.06, "triangle"],
  awning: [185, 880, 0.2, "triangle"],
  spring: [145, 680, 0.1, "square", 430, 790],
  clink: [1860, 970, 0.085, "triangle", 10, 12],
  smash: [215, 42, 0.095, "sawtooth", 85, 50],
  stomp: [360, 84, 0.12, "square"],
  hurt: [270, 50, 0.3, "sawtooth", 125],
  power: [330, 660, 0.2, "triangle", 831, 990, 1320],
  bean: [930, 1330, 0.085, "sine"],
  cup: [784, 784, 0.27, "sine", 1175, 1568],
  checkpoint: [520, 660, 0.18, "triangle", 880],
  goal: [784, 784, 0.65, "sine", 988, 1568],
  secret: [600, 900, 0.35, "triangle", 1245, 1661, 2093],
  warning: [164, 189, 0.13, "square", 164],
  hit: [300, 62, 0.19, "sawtooth", 990],
  defeat: [156, 40, 0.5, "triangle", 330, 494, 660, 988],
  click: [550, 420, 0.04, "triangle"],
  confirm: [610, 760, 0.07, "triangle", 1070],
};
export function playEffect(ctx: AudioContext, bus: GainNode, cue: Cue) {
  const [start, end, length, type, ...echoes] = voices[cue];
  for (const [i, hz] of [start, ...echoes].entries()) {
    const t = ctx.currentTime + i * 0.065,
      osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    if (!i) osc.frequency.exponentialRampToValueAtTime(end, t + length);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(
      type === "square" || type === "sawtooth" ? 0.065 : 0.21,
      t + 0.005,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(bus);
    osc.start(t);
    osc.stop(t + length + 0.01);
  }
}
