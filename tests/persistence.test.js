import test from "node:test";
import assert from "node:assert/strict";
import { exportGame, importGame, loadGame, SAVE_KEY, SAVE_VERSION, saveGame } from "../src/persistence.js";

function memoryStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem(key) { return key === SAVE_KEY ? value : null; },
    setItem(key, nextValue) { if (key === SAVE_KEY) value = nextValue; }
  };
}

test("핵심 진행, 재료, NPC와 장비 기록을 저장하고 복원한다", () => {
  const storage = memoryStorage();
  const state = {
    talkedToThomas: true,
    inventory: { iron: 1, wood: 2, wolfFang: 1 },
    materialLedger: [{ occurredAt: "2026-08-24T08:00:00.000Z", reason: "초기 지급", changes: [{ materialId: "iron", quantity: 3 }] }],
    visitorState: {
      id: "thomas",
      trust: 3,
      equipment: { id: "iron-sword", history: [{ type: "combat", kills: { wolf: 2 } }] },
      expedition: { status: "returned", elapsedHours: 6 }
    },
    lukeState: { id: "luke", trust: 1 },
    questProgress: { wolfSurvey: { completedCount: 1 } },
    guildState: {
      reputation: 7,
      highestReputation: 10,
      rankId: "bronze",
      activityLog: [{ questId: "lumberSupply", questTitle: "벌목지 목재 보급", completedAt: "2026-08-24T09:00:00.000Z", materials: { wood: 3 }, reputationChange: 2 }],
      record: { completedQuests: 6, successfulQuests: 5, cumulativeReputation: 11, highestRankId: "bronze" }
    }
  };

  assert.equal(saveGame(storage, state), true);
  assert.deepEqual(loadGame(storage), state);
});

test("길드 데이터가 없는 기존 저장값은 견습 길드 상태로 마이그레이션한다", () => {
  const legacyState = {
    talkedToThomas: true,
    inventory: { iron: 1, wood: 2 }
  };
  const storage = memoryStorage(JSON.stringify({ version: SAVE_VERSION, state: legacyState }));

  assert.deepEqual(loadGame(storage), {
    ...legacyState,
    materialLedger: [],
    guildState: {
      reputation: 0,
      highestReputation: 0,
      rankId: "apprentice",
      activityLog: [],
      record: {
        completedQuests: 0,
        successfulQuests: 0,
        cumulativeReputation: 0,
        highestRankId: "apprentice"
      }
    }
  });
});

test("일부 길드 데이터만 있는 저장값도 누락된 길드 기록을 안전하게 보완한다", () => {
  const storage = memoryStorage(JSON.stringify({
    version: SAVE_VERSION,
    state: { guildState: { reputation: 4, record: { completedQuests: 2 } } }
  }));

  assert.deepEqual(loadGame(storage).guildState, {
    reputation: 4,
    highestReputation: 0,
    rankId: "apprentice",
    activityLog: [],
    record: {
      completedQuests: 2,
      successfulQuests: 0,
      cumulativeReputation: 0,
      highestRankId: "apprentice"
    }
  });
});

test("손상되었거나 다른 버전인 저장값은 복원하지 않는다", () => {
  assert.equal(loadGame(memoryStorage("not-json")), null);
  assert.equal(loadGame(memoryStorage(JSON.stringify({ version: SAVE_VERSION + 1, state: {} }))), null);
});

test("저장 공간 오류가 게임 진행을 중단시키지 않는다", () => {
  const storage = { setItem() { throw new Error("quota"); } };
  assert.equal(saveGame(storage, { inventory: {} }), false);
});

test("게임 진행을 JSON 백업으로 내보내고 다른 저장 공간에 가져온다", () => {
  const source = memoryStorage();
  const target = memoryStorage();
  const state = { inventory: { iron: 2, wood: 1 }, talkedToThomas: true };
  saveGame(source, state);

  const backup = exportGame(source);
  assert.equal(JSON.parse(backup).version, SAVE_VERSION);
  assert.equal(importGame(target, backup), true);
  assert.deepEqual(loadGame(target), loadGame(source));
});

test("손상되거나 다른 버전인 백업은 기존 진행을 덮어쓰지 않는다", () => {
  const storage = memoryStorage();
  saveGame(storage, { inventory: { iron: 3 } });
  const before = exportGame(storage);

  assert.equal(importGame(storage, "not-json"), false);
  assert.equal(importGame(storage, JSON.stringify({ version: SAVE_VERSION + 1, state: {} })), false);
  assert.equal(exportGame(storage), before);
});
