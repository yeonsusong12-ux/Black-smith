import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

const majorPanels = [
  "workbench-panel",
  "quest-board",
  "adventurer-status",
  "equipment-management",
  "equipment-records",
  "material-ledger",
  "guild-records",
  "settings-panel"
];

test("전체 주요 화면은 독립된 모달 제목과 닫기 포커스 대상을 제공한다", () => {
  for (const id of majorPanels) {
    const openingTag = html.match(new RegExp(`<section id="${id}"[^>]*>`))?.[0];
    assert.ok(openingTag, `${id} 화면이 있어야 한다`);
    assert.match(openingTag, /role="dialog"/);
    assert.match(openingTag, /aria-modal="true"/);
    assert.match(openingTag, /aria-labelledby="[^"]+"/);
    assert.match(html, new RegExp(`id="close-${id.replace("-panel", "")}"|id="close-[^"]+"[^>]*aria-label="[^"]+ 닫기"`));
  }
  assert.match(game, /openKeyboardPanel && trapPanelFocus\(event, openKeyboardPanel\)/);
});

test("메뉴 화면은 하나씩 전환되고 모든 화면이 배경 조작을 차단한다", () => {
  assert.match(game, /function selectMenuScreen\(panel\)[\s\S]*otherPanel !== panel[\s\S]*closePanel\(otherPanel\)/);
  assert.match(game, /workbenchOpen,/);
  for (const state of [
    "questBoardOpen", "adventurerStatusOpen", "equipmentManagementOpen",
    "equipmentRecordsOpen", "materialLedgerOpen", "guildRecordsOpen", "settingsOpen"
  ]) assert.match(game, new RegExp(`${state}:`));
  assert.match(game, /panelIsOpen\(materialLedgerPanel\) \|\| panelIsOpen\(guildRecordsPanel\)/);
});

test("좁은 화면 스크롤과 모션 감소가 모든 주요 화면에 공통 적용된다", () => {
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*\.workbench-panel, \.equipment-records,[\s\S]*\.guild-records, \.settings-panel \{[\s\S]*position: fixed;[\s\S]*inset: 12px;[\s\S]*overflow-y: auto;[\s\S]*overscroll-behavior: contain;/);
  assert.match(css, /html\[data-reduced-motion="true"\] \*,[\s\S]*animation-duration: \.01ms !important;[\s\S]*transition-duration: \.01ms !important;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*scroll-behavior: auto !important;[\s\S]*animation-duration: \.01ms !important;/);
});
