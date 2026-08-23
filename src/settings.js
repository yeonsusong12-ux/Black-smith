import { SAVE_KEY } from "./persistence.js";

export const SETTINGS_KEY = "last-blacksmith.settings";
export const DEFAULT_SETTINGS = Object.freeze({ reducedMotion: false, textSize: "normal" });
const TEXT_SIZES = new Set(["normal", "large", "extra-large"]);

export function normalizeSettings(settings) {
  return {
    reducedMotion: settings?.reducedMotion === true,
    textSize: TEXT_SIZES.has(settings?.textSize) ? settings.textSize : DEFAULT_SETTINGS.textSize
  };
}

export function loadSettings(storage) {
  try {
    return normalizeSettings(JSON.parse(storage.getItem(SETTINGS_KEY)));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(storage, settings) {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(normalizeSettings(settings)));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedGame(storage) {
  try {
    storage.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function applySettings(root, settings) {
  const normalized = normalizeSettings(settings);
  root.dataset.reducedMotion = normalized.reducedMotion ? "true" : "false";
  root.dataset.textSize = normalized.textSize;
  return normalized;
}
