import type { Game } from "../core/Game";
import { TouchInput } from "../input/TouchInput";
export function touchOverlay(game: Game, signal: AbortSignal) {
  const adapter = new TouchInput(game.input);
  const panel = document.querySelector("nav")!;
  const toggle = document.querySelector<HTMLInputElement>("#touch")!;
  toggle.checked =
    navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches;
  for (const action of [
    "left",
    "right",
    "sprint",
    "stomp",
    "spin",
    "jump",
  ] as const) {
    const b = document.createElement("button");
    b.textContent = {
      left: "◀",
      right: "▶",
      jump: "Jump",
      spin: "Spin",
      sprint: "Run",
      stomp: "↓",
    }[action];
    b.setAttribute("aria-label", action);
    panel.append(b);
    b.addEventListener(
      "pointerdown",
      (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        adapter.press(e.pointerId, action);
      },
      { signal },
    );
    b.addEventListener("pointerup", (e) => adapter.release(e.pointerId), {
      signal,
    });
    b.addEventListener("pointercancel", (e) => adapter.cancel(e.pointerId), {
      signal,
    });
    b.addEventListener(
      "lostpointercapture",
      (e) => adapter.release(e.pointerId),
      { signal },
    );
  }
  return () => (panel.hidden = game.state !== "PLAYING" || !toggle.checked);
}
