export interface Preferences {
  mute: boolean;
  music: number;
  sfx: number;
  reduced: boolean;
  shake: boolean;
  touch: boolean;
  opacity: number;
}
type Store = Pick<Storage, "getItem" | "setItem">;
const key = "barista:settings";
export function loadPreferences(
  reduced = false,
  touch = false,
  storage: () => Store = () => localStorage,
): Preferences {
  let raw: Partial<Preferences> = {};
  try {
    raw = JSON.parse(storage().getItem(key) ?? "{}") ?? {};
  } catch {}
  const flag = (v: unknown, fallback = false) =>
    typeof v === "boolean" ? v : fallback;
  const percent = (v: unknown, fallback: number, min = 0) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(min, Math.min(100, Math.round(v)))
      : fallback;
  return {
    mute: flag(raw.mute),
    music: percent(raw.music, 45),
    sfx: percent(raw.sfx, 70),
    reduced: flag(raw.reduced, reduced),
    shake: flag(raw.shake, true),
    touch: flag(raw.touch, touch),
    opacity: percent(raw.opacity, 80, 25),
  };
}
export function savePreferences(
  p: Preferences,
  storage: () => Store = () => localStorage,
) {
  try {
    storage().setItem(key, JSON.stringify(p));
  } catch {
    /* session only */
  }
}
