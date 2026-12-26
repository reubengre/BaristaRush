import type { Game } from "../core/Game";
import type { Action } from "./InputManager";
import { morningRush } from "../levels/morningRush";
type Pad = {
  axes: readonly number[];
  buttons: readonly { pressed: boolean }[];
};
export type MapAction = "next" | "previous" | "launch" | "menu";
export class GamepadInput {
  current() {
    try {
      return (
        Array.from(navigator.getGamepads?.() ?? []).find(
          (p) => p?.mapping === "standard",
        ) ?? undefined
      );
    } catch {
      return undefined;
    } // Gamepad access may be disabled by a frame policy.
  }
  private last = new Set<string>();
  poll(
    game: Game,
    pad: Pad | undefined,
    reset: () => void,
    navigate?: (action: MapAction) => void,
  ) {
    const down = (...indices: number[]) =>
      indices.some((n) => pad?.buttons[n]?.pressed);
    const x = pad?.axes[0] ?? 0;
    const active: Record<Action, boolean> = {
      left: x < -0.25 || down(14),
      right: x > 0.25 || down(15),
      jump: down(0),
      spin: down(1, 3),
      sprint: down(2, 5, 7),
      stomp: (pad?.axes[1] ?? 0) > 0.25 || down(13),
    };
    const next = new Set<string>();
    const edge = (key: string, pressed: boolean) => {
      if (pressed) next.add(key);
      return pressed && !this.last.has(key);
    };
    const start = edge("start", down(9)),
      back = edge("back", down(8));
    const confirm = edge("confirm", down(0)),
      cancel = edge("cancel", down(1));
    const right = edge("right", active.right),
      left = edge("left", active.left);
    if (game.overlay) {
      for (const action of Object.keys(active) as Action[])
        edge("pad:" + action, active[action]);
      this.last = next;
      return;
    }
    if (game.state === "OVERWORLD") {
      this.last = next;
      if (back || cancel) navigate?.("menu");
      else if (start || confirm) navigate?.("launch");
      else if (left || right) navigate?.(left ? "previous" : "next");
      return;
    }
    if (back && game.state === "MAIN_MENU") {
      game.overworld();
      this.last = next;
      return;
    }
    if (back && game.state !== "MAIN_MENU") {
      game.restart();
      reset();
    } else if (start) {
      switch (game.state) {
        case "PLAYING":
          game.pause();
          break;
        case "PAUSED":
          game.resume();
          break;
        case "MAIN_MENU":
          game.restart(morningRush, game.selectedKeys);
          break;
        case "DEAD":
          game.retry();
          break;
        case "LEVEL_COMPLETE":
          game.restart();
          break;
      }
      reset();
    }
    for (const action of Object.keys(active) as Action[]) {
      const key = "pad:" + action;
      const fresh = edge(key, active[action]);
      if (!pad) game.input.cancel(key);
      else if (!active[action]) game.input.up(key);
      else if (game.state === "PLAYING" && fresh && !start && !back)
        game.input.down(key, action);
    }
    this.last = next;
  }
}
