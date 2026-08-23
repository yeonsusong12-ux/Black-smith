import { INITIAL_GUILD_STATE } from "./guild.js";

export const SAVE_KEY = "last-blacksmith.save";
export const SAVE_VERSION = 1;

function migrateState(state) {
  const guildState = state.guildState ?? {};
  return {
    ...state,
    materialLedger: Array.isArray(state.materialLedger) ? state.materialLedger : [],
    guildState: {
      ...INITIAL_GUILD_STATE,
      ...guildState,
      activityLog: Array.isArray(guildState.activityLog) ? guildState.activityLog : [],
      record: {
        ...INITIAL_GUILD_STATE.record,
        ...(guildState.record ?? {})
      }
    }
  };
}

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
    return migrateState(saved.state);
  } catch {
    return null;
  }
}
