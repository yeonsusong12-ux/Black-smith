import test from "node:test";
import assert from "node:assert/strict";
import { loadGame, SAVE_KEY, SAVE_VERSION, saveGame } from "../src/persistence.js";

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
      record: { completedQuests: 6, successfulQuests: 5, cumulativeReputation: 11, highestRankId: "bronze" }
    }
  };

  assert.equal(saveGame(storage, state), true);
  assert.deepEqual(loadGame(storage), state);
});

test("손상되었거나 다른 버전인 저장값은 복원하지 않는다", () => {
  assert.equal(loadGame(memoryStorage("not-json")), null);
  assert.equal(loadGame(memoryStorage(JSON.stringify({ version: SAVE_VERSION + 1, state: {} }))), null);
});

test("저장 공간 오류가 게임 진행을 중단시키지 않는다", () => {
  const storage = { setItem() { throw new Error("quota"); } };
  assert.equal(saveGame(storage, { inventory: {} }), false);
});
