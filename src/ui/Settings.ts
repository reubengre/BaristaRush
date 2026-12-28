import type { Game } from "../core/Game";
import type { Preferences } from "../storage/Preferences";
import { savePreferences } from "../storage/Preferences";
import "./settings.css";
export function setupSettings(
  game: Game,
  prefs: Preferences,
  apply: () => void,
  signal: AbortSignal,
) {
  const panel = document.querySelector<HTMLDialogElement>("#settings")!;
  const input = (id: string) =>
    document.querySelector<HTMLInputElement>("#" + id)!;
  const touch = input("touch"),
    secondary = input("settings-touch");
  const sync = () => {
    touch.checked = secondary.checked = prefs.touch;
    input("shake").disabled = prefs.reduced;
    input("shake").checked = prefs.shake && !prefs.reduced;
    document.documentElement.style.setProperty(
      "--touch-opacity",
      String(prefs.opacity / 100),
    );
    for (const key of ["music", "sfx", "opacity"] as const) {
      input(key).value = String(prefs[key]);
      panel.querySelector("output[for=" + key + "]")!.textContent =
        prefs[key] + "%";
    }
    apply();
  };
  const change = () => {
    sync();
    savePreferences(prefs);
  };
  for (const key of ["mute", "reduced", "shake"] as const) {
    const control = input(key);
    control.checked = prefs[key];
    control.addEventListener(
      "change",
      () => {
        prefs[key] = control.checked;
        change();
      },
      { signal },
    );
  }
  for (const key of ["music", "sfx", "opacity"] as const) {
    const control = input(key);
    control.addEventListener(
      "input",
      () => {
        prefs[key] = control.valueAsNumber;
        change();
      },
      { signal },
    );
  }
  for (const control of [touch, secondary])
    control.addEventListener(
      "change",
      () => {
        prefs.touch = control.checked;
        change();
      },
      { signal },
    );
  sync();
  const full = document.querySelector<HTMLButtonElement>("#fullscreen")!,
    other = input("settings-fullscreen");
  const fullscreen = () => {
    const active = !!document.fullscreenElement;
    other.checked = active;
    full.textContent = active ? "Exit Fullscreen" : "Fullscreen";
    full.setAttribute("aria-pressed", String(active));
  };
  full.hidden = !document.fullscreenEnabled;
  other.disabled = !document.fullscreenEnabled;
  const status = panel.querySelector("#settings-status")!;
  if (other.disabled)
    status.textContent = "Fullscreen unavailable in this browser.";
  fullscreen();
  document.addEventListener("fullscreenchange", fullscreen, { signal });
  const toggleFullscreen = async (enter: boolean) => {
    const message = panel.open
      ? status
      : document.querySelector("#fullscreen-status")!;
    message.textContent = "";
    try {
      if (enter) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      message.textContent = "Fullscreen change blocked.";
    }
    fullscreen();
  };
  full.addEventListener(
    "click",
    () => void toggleFullscreen(!document.fullscreenElement),
    { signal },
  );
  other.addEventListener(
    "change",
    () => void toggleFullscreen(other.checked),
    { signal },
  );
  document.querySelector("#settings-open")!.addEventListener(
    "click",
    () => {
      game.overlay = true;
      game.input.clear();
      panel.showModal();
    },
    { signal },
  );
  panel.addEventListener(
    "close",
    () => {
      game.overlay = false;
      game.input.clear();
    },
    { signal },
  );
  panel.addEventListener("keydown", (e) => e.stopPropagation(), { signal });
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        !game.overlay &&
        game.state === "MAIN_MENU" &&
        e.key === "Escape" &&
        !e.repeat &&
        document.fullscreenElement
      )
        full.click();
    },
    { signal },
  );
  document.addEventListener(
    "click",
    (e) => {
      const button = (e.target as Element).closest("button");
      if (button)
        game.uiClick(
          button.matches(
            "#play,#map,[data-action=launch],[data-boss],#settings button",
          ),
        );
    },
    { capture: true, signal },
  );
  document
    .querySelector("#rotate button")!
    .addEventListener(
      "click",
      () => document.querySelector("#rotate")!.remove(),
      { signal },
    );
}
