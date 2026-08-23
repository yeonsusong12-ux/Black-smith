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

function parseSave(serialized) {
  const saved = JSON.parse(serialized);
  if (saved?.version !== SAVE_VERSION || !saved.state || typeof saved.state !== "object" || Array.isArray(saved.state)) return null;
  return migrateState(saved.state);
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
    return parseSave(storage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

export function exportGame(storage) {
  try {
    const state = parseSave(storage.getItem(SAVE_KEY));
    return state ? JSON.stringify({ version: SAVE_VERSION, state }, null, 2) : null;
  } catch {
    return null;
  }
}

export function importGame(storage, serialized) {
  try {
    const state = parseSave(serialized);
    return state ? saveGame(storage, state) : false;
  } catch {
    return false;
  }
}
