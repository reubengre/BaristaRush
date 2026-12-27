import type { Game } from "../core/Game";
import type { SaveManager } from "../storage/SaveManager";
export function credits(game: Game, save: SaveManager) {
  const { beans, cups } = save.totals();
  const box = document.createElement("dialog");
  box.className = "credits";
  box.setAttribute("aria-label", "Victory and credits");
  box.innerHTML = `<h2>♛ The morning rush returns</h2><p>The Great Decaf Lockout · Credits</p>
 <p>Barista — You<br>Kiosk — Shon · Workshop — Kieran<br>Warehouse — Damien · Courier — Gwen<br>Archives — Duy · Head Roaster — Joel</p>
 <strong>${cups}/60 Golden Cups · ${beans} Beans · 4/4 Bosses</strong><br>
 <button>District Map</button><button>Main Menu</button>`;
  document.body.append(box);
  game.setOverlay(true);
  const exit = (menu = false) => {
    box.close();
    box.remove();
    game.setOverlay(false);
    if (menu) game.menu();
    else game.overworld();
  };
  box
    .querySelectorAll("button")
    .forEach((b, i) => (b.onclick = () => exit(i === 1)));
  box.oncancel = () => exit();
  box.showModal();
}
