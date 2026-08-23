import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("장비 기록 화면도 이동과 배경 상호작용을 차단한다", () => {
  assert.match(game, /equipmentRecordsOpen: panelIsOpen\(equipmentRecords\)/);
  assert.match(game, /if \(panelIsOpen\(questBoard\) \|\| panelIsOpen\(equipmentRecords\) \|\| panelIsOpen\(equipmentManagement\) \|\| panelIsOpen\(adventurerStatusPanel\) \|\| panelIsOpen\(materialLedgerPanel\) \|\| panelIsOpen\(guildRecordsPanel\)\) return;/);
  assert.match(game, /openPanel\(equipmentRecords\);\s*pressedKeys\.clear\(\);/);
});

test("정지 중에는 게임 DOM을 매 프레임 다시 그리지 않는다", () => {
  assert.match(game, /if \(pressedKeys\.size > 0\)[\s\S]*if \(renderNeeded\)/);
  assert.match(game, /if \(renderNeeded\) \{\s*render\(\);\s*renderNeeded = false;/);
});

test("좁은 화면에서 전체 화면 패널과 의뢰 목록이 겹치지 않는다", () => {
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*\.workbench-panel, \.equipment-records,[\s\S]*inset: 12px;/);
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*\.quest-list, \.equipment-management-list, \.adventurer-status-list \{ grid-template-columns: 1fr;/);
});
