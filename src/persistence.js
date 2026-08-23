export const SAVE_KEY = "last-blacksmith.save";
export const SAVE_VERSION = 1;

export function saveGame(storage, state) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, state }));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(storage) {
  try {
    const saved = JSON.parse(storage.getItem(SAVE_KEY));
    if (saved?.version !== SAVE_VERSION || !saved.state || typeof saved.state !== "object") return null;
    return saved.state;
  } catch {
    return null;
  }
}
