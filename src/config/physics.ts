export const hz = 60;
export const dt = 1 / hz;
const ticks = (ms: number) => Math.ceil((ms * hz) / 1000);
export const physics = {
  version: 1,
  width: 0.68,
  height: 1.4,
  walk: 5,
  sprint: 8,
  groundAccel: 45,
  brake: 55,
  airAccel: 25,
  jump: 11,
  rise: 24,
  fall: 36,
  maxFall: 22,
  coyote: ticks(100),
  buffer: ticks(120),
  delay: ticks(120),
  stomp: 28,
  spin: 10,
  spinFall: 42,
  release: 0.45,
} as const;
