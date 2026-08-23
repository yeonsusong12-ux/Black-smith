import test from "node:test";
import assert from "node:assert/strict";
import { isTypingTarget, PANEL_SHORTCUTS } from "../src/keyboard-navigation.js";

test("주요 패널은 서로 겹치지 않는 키보드 단축키를 제공한다", () => {
  assert.deepEqual(PANEL_SHORTCUTS, {
    q: "quest-board",
    r: "equipment-records",
    g: "equipment-management",
    v: "adventurer-status",
    l: "material-ledger",
    h: "guild-records",
    o: "settings-panel"
  });
  assert.equal(new Set(Object.values(PANEL_SHORTCUTS)).size, 7);
});

test("입력 요소에서 패널 단축키를 가로채지 않는다", () => {
  for (const tagName of ["INPUT", "SELECT", "TEXTAREA"]) assert.equal(isTypingTarget({ tagName }), true);
  assert.equal(isTypingTarget({ tagName: "BUTTON" }), false);
  assert.equal(isTypingTarget({ tagName: "DIV", isContentEditable: true }), true);
});
