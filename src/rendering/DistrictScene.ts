import type { Theme } from "../campaign/Districts";
import market from "./art/market.png";
import docks from "./art/docks.png";
import roastery from "./art/roastery.png";
import spire from "./art/spire.png";
import street from "./art/street.png";

const scenes = { market, docks, roastery, spire, street };
export function sceneUrl(id: string, theme: Theme) {
  return scenes[id === "morning-rush-01" ? "street" : theme];
}

// Decode on demand so the title screen only needs the original street scene.
const images = new Map<Theme, HTMLImageElement>();
export function districtArt(theme: Theme) {
  let image = images.get(theme);
  if (!image) {
    image = new Image();
    image.src = scenes[theme];
    images.set(theme, image);
  }
  return image.complete && image.naturalWidth ? image : undefined;
}
