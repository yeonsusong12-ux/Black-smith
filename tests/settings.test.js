import test from "node:test";
import assert from "node:assert/strict";
import { applySettings, clearSavedGame, DEFAULT_SETTINGS, loadSettings, saveSettings, SETTINGS_KEY } from "../src/settings.js";
import { SAVE_KEY } from "../src/persistence.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, value); },
    removeItem(key) { values.delete(key); },
    has(key) { return values.has(key); }
  };
}

test("모션 감소와 글자 크기 설정을 저장하고 복원한다", () => {
  const storage = memoryStorage();
  assert.deepEqual(loadSettings(storage), DEFAULT_SETTINGS);
  assert.equal(saveSettings(storage, { reducedMotion: true, textSize: "large" }), true);
  assert.deepEqual(loadSettings(storage), { reducedMotion: true, textSize: "large" });
  assert.ok(storage.has(SETTINGS_KEY));
});

test("잘못된 설정값은 안전한 기본값으로 보완한다", () => {
  const storage = memoryStorage();
  storage.setItem(SETTINGS_KEY, JSON.stringify({ reducedMotion: "yes", textSize: "huge" }));
  assert.deepEqual(loadSettings(storage), DEFAULT_SETTINGS);
});

test("설정을 DOM 속성으로 즉시 적용한다", () => {
  const root = { dataset: {} };
  applySettings(root, { reducedMotion: true, textSize: "extra-large" });
  assert.deepEqual(root.dataset, { reducedMotion: "true", textSize: "extra-large" });
});

test("저장 초기화는 진행 데이터만 지우고 화면 설정은 보존한다", () => {
  const storage = memoryStorage();
  storage.setItem(SAVE_KEY, "saved game");
  storage.setItem(SETTINGS_KEY, "saved settings");
  assert.equal(clearSavedGame(storage), true);
  assert.equal(storage.has(SAVE_KEY), false);
  assert.equal(storage.has(SETTINGS_KEY), true);
});
