import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("모든 메뉴 화면은 같은 제목과 뒤로가기 헤더를 사용한다", () => {
  const menuPanelIds = [
    "workbench-panel", "equipment-records", "equipment-management", "quest-board",
    "adventurer-status", "settings-panel", "material-ledger", "guild-records",
  ];

  for (const id of menuPanelIds) {
    const panel = html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))?.[0];
    assert.ok(panel, `${id} 패널이 있어야 한다`);
    assert.match(panel, /<header class="menu-panel-header">/);
    assert.match(panel, /class="menu-panel-back"[^>]*>뒤로<\/button>/);
  }

  assert.match(css, /\.menu-panel-header \{[^}]*justify-content: space-between;[^}]*margin: 0 0 18px;/);
  assert.match(css, /\.menu-panel-header \.menu-panel-back \{[^}]*min-width: 64px;/);
});

test("작업대 뒤로 버튼은 패널 상태를 닫고 메뉴 버튼으로 초점을 돌린다", () => {
  assert.match(game, /closeWorkbenchButton\.addEventListener\("click"[\s\S]*workbenchOpen = false;[\s\S]*closePanel\(workbenchPanel, \(\) => openSmithScreenButton\.focus\(\)\)/);
});
