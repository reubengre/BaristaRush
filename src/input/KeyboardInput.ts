import type { Game } from "../core/Game";
import type { Action } from "./InputManager";
const bindings: Record<string, Action> = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  Space: "jump",
  KeyZ: "jump",
  KeyW: "jump",
  KeyX: "spin",
  KeyC: "spin",
  ShiftLeft: "sprint",
  ShiftRight: "sprint",
  KeyS: "stomp",
  ArrowDown: "stomp",
};
export function keyboard(
  game: Game,
  resetTime: () => void,
  debug: () => void,
  signal: AbortSignal,
) {
  const pause = () => game.pause();
  window.addEventListener("blur", pause, { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) pause();
    },
    { signal },
  );
  window.addEventListener("keyup", (e) => game.input.up(e.code), { signal });
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const action = bindings[e.code];
      if (action && game.state === "PLAYING") {
        e.preventDefault();
        if (!e.repeat) game.input.down(e.code, action);
        return;
      }
      if (e.repeat) return;
      if (e.code === "Backquote") debug();
      if (game.state === "MAIN_MENU" || game.state === "OVERWORLD") return;
      if (e.code === "KeyR") {
        game.restart();
        resetTime();
      }
      if (e.code === "Escape") {
        if (game.state === "PAUSED") {
          game.resume();
          resetTime();
        } else pause();
      }
    },
    { signal },
  );
}
