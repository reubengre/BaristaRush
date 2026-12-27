import type { Preferences } from "../storage/Preferences";
import type { Game } from "../core/Game";
import type { Cue } from "../core/Cues";
import { Music } from "./Music";
import { playEffect } from "./Sfx";
export class AudioEngine {
  private audio?: {
    ctx: AudioContext;
    master: GainNode;
    music: GainNode;
    sfx: GainNode;
    track: Music;
  };
  private paused = false;
  constructor(private prefs: Preferences) {}
  unlock() {
    try {
      if (!this.audio) {
        if (typeof AudioContext === "undefined") return;
        const ctx = new AudioContext(),
          master = ctx.createGain(),
          music = ctx.createGain(),
          sfx = ctx.createGain();
        music.connect(master);
        sfx.connect(master);
        master.connect(ctx.destination);
        master.gain.value = 0;
        music.gain.value = 0;
        sfx.gain.value = 0;
        this.audio = { ctx, master, music, sfx, track: new Music(ctx, music) };
        this.apply();
      }
      const ctx = this.audio.ctx;
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    } catch {
      /* Audio devices can be disabled. */
    }
  }
  bind(signal: AbortSignal) {
    for (const type of ["pointerdown", "keydown"])
      document.addEventListener(type, () => this.unlock(), {
        capture: true,
        signal,
      });
    document.addEventListener(
      "visibilitychange",
      () => {
        const ctx = this.audio?.ctx;
        if (ctx)
          void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
      },
      { signal },
    );
    signal.addEventListener(
      "abort",
      () => void this.audio?.ctx.close().catch(() => {}),
    );
  }
  apply() {
    if (!this.audio) return;
    const { ctx, master, music, sfx } = this.audio;
    const set = (bus: GainNode, v: number) =>
      bus.gain.setTargetAtTime(v, ctx.currentTime, 0.025);
    set(master, this.prefs.mute ? 0 : 1);
    set(music, (this.prefs.music / 100) * (this.paused ? 0.22 : 1));
    set(sfx, this.prefs.sfx / 100);
  }
  update(game: Game) {
    const pause = game.state === "PAUSED";
    if (pause !== this.paused) {
      this.paused = pause;
      this.apply();
    }
    if (
      this.audio?.ctx.state === "running" &&
      !this.prefs.mute &&
      this.prefs.music
    )
      this.audio.track.update(game);
  }
  play(event: Cue) {
    if (this.audio && !this.prefs.mute && this.prefs.sfx)
      playEffect(this.audio.ctx, this.audio.sfx, event);
  }
}
