import { registerOffline } from "./ui/Offline";
import { AudioEngine } from "./audio/AudioEngine";
import { loadPreferences } from "./storage/Preferences";
import { GamepadInput } from "./input/GamepadInput";
import "./ui/main.css";
import { Game } from "./core/Game";
import { GameLoop } from "./core/GameLoop";
import { keyboard } from "./input/KeyboardInput";
import { GameRenderer } from "./rendering/GameRenderer";
import { GameUI } from "./ui/GameUI";
import { setupSettings } from "./ui/Settings";

const events = new AbortController();
const game = new Game();
const controller = new GamepadInput();
const prefs = loadPreferences(
  matchMedia("(prefers-reduced-motion: reduce)").matches,
  navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches,
);
const audio = new AudioEngine(prefs);
audio.bind(events.signal);
const view = new GameRenderer(prefs);
game.onCue = (event) => {
  view.feel.cue(event, game.world);
  audio.play(event);
};
setupSettings(game, prefs, () => audio.apply(), events.signal);

const loop = new GameLoop((ms) => {
  const stateBeforePoll = game.state;
  const previousWorld = game.world;
  controller.poll(game, controller.current(), reset, ui.navigate);
  game.frame(
    game.state === stateBeforePoll && game.world === previousWorld ? ms : 0,
  );
  audio.update(game);
  view.draw(game, ms);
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
void registerOffline();
