import type { Game } from "../core/Game";

// Only the length and digest are embedded by Vite. This is a discovery
// gesture, not authorization. Warp runs are independently isolated.
declare const __WARP_KEY__: { length: number; digest: string };
export function secretCodeListener(
  game: Game,
  title: HTMLElement,
  open: () => void,
  signal: AbortSignal,
  key = __WARP_KEY__,
) {
  let buffer = "",
    generation = 0;
  let taps: number[] = [];
  let screen = game.state;
  const reset = () => {
    buffer = "";
    taps = [];
    generation++;
    screen = game.state;
  };
  const active = () =>
    !signal.aborted &&
    !game.overlay &&
    (game.state === "MAIN_MENU" || game.state === "OVERWORLD") &&
    !document.querySelector("dialog[open]");
  window.addEventListener("blur", reset, { signal });
  window.addEventListener(
    "pointerdown",
    () => {
      buffer = "";
      generation++;
    },
    { signal },
  );
  window.addEventListener(
    "keydown",
    async (e) => {
      if (screen !== game.state) reset();
      if (
        !active() ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing ||
        (e.target as HTMLElement)?.closest?.(
          "input,textarea,select,[contenteditable]",
        )
      ) {
        reset();
        return;
      }
      if (e.repeat || e.key === "Shift") return;
      if (e.key.length !== 1) {
        reset();
        return;
      }
      buffer = (buffer + e.key.toUpperCase()).slice(-key.length);
      if (buffer.length !== key.length || !globalThis.crypto?.subtle) return;
      const current = ++generation;
      const hash = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(buffer),
      );
      if (current !== generation || screen !== game.state || !active()) return;
      const hex = Array.from(new Uint8Array(hash), (v) =>
        v.toString(16).padStart(2, "0"),
      ).join("");
      if (hex === key.digest) {
        reset();
        open();
      }
    },
    { capture: true, signal },
  );
  title.addEventListener(
    "click",
    (e) => {
      if (e.pointerType !== "touch" || game.state !== "MAIN_MENU" || !active())
        return;
      taps = taps.filter((t) => e.timeStamp - t <= 3000);
      taps.push(e.timeStamp);
      if (taps.length === 7) {
        reset();
        open();
      }
    },
    { signal },
  );
}
