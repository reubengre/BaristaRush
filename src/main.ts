import { GamepadInput } from "./input/GamepadInput";
import "./ui/main.css";
import { Game } from "./core/Game";
import { GameLoop } from "./core/GameLoop";
import { keyboard } from "./input/KeyboardInput";
import { GameRenderer } from "./rendering/GameRenderer";
import { GameUI } from "./ui/GameUI";

const events = new AbortController();
const game = new Game();
const controller = new GamepadInput();
const view = new GameRenderer();
const loop = new GameLoop((ms) => {
  const stateBeforePoll = game.state;
  const previousWorld = game.world;
  controller.poll(game, controller.current(), reset, ui.navigate);
  game.frame(
    game.state === stateBeforePoll && game.world === previousWorld ? ms : 0,
  );
  view.draw(game);
  ui.draw(game, ms);
});
const reset = () => loop.reset();
const ui = new GameUI(game, reset, events.signal);
keyboard(
  game,
  reset,
  () => (ui.debug.hidden = !ui.debug.hidden),
  events.signal,
);
loop.start();
function dispose() {
  loop.dispose();
  events.abort();
  view.dispose();
}
window.addEventListener(
  "pagehide",
  (e) => {
    if (!e.persisted) dispose();
  },
  { signal: events.signal },
);
import.meta.hot?.dispose(dispose);
