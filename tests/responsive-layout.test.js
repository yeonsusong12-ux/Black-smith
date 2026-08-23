import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("800px 이하에서 게임 맵은 읽을 수 있는 크기로 가로 탐색한다", () => {
  assert.match(html, /class="workshop-viewport"[\s\S]*id="workshop"/);
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*\.workshop-viewport \{[^}]*overflow-x: auto;/);
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*#workshop \{[^}]*min-width: 800px;/);
});

test("800px 이하에서 하단 메뉴는 버튼을 축소하지 않고 가로 스크롤한다", () => {
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*\.game-menu \{[^}]*position: fixed;[^}]*overflow-x: auto;[^}]*translate: none;/);
  assert.match(css, /\.game-menu button \{[^}]*flex: 0 0 auto;[^}]*min-height: 44px;[^}]*white-space: nowrap;/);
});

test("좁은 화면의 패널은 화면 안에서 스크롤되고 목록은 한 열로 표시된다", () => {
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*\.workbench-panel, \.equipment-records,[\s\S]*position: fixed;[\s\S]*inset: 12px;[\s\S]*overflow-y: auto;/);
  assert.match(css, /\.quest-list, \.equipment-management-list, \.adventurer-status-list \{ grid-template-columns: 1fr; \}/);
  assert.match(css, /\.workbench-panel \.recipe \{ align-items: stretch; flex-direction: column;/);
  assert.match(css, /footer \{ align-items: stretch; flex-direction: column;/);
});

test("480px 이하에서 알림·결과·대화·메뉴는 서로 다른 모바일 안전 영역을 사용한다", () => {
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*\.toast-notification \{[^}]*position: fixed;[^}]*top: 8px;[^}]*bottom: auto;/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*\.expedition-report \{[^}]*position: fixed;[^}]*top: 56px;[^}]*bottom: 76px;[^}]*overflow-y: auto;/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*\.dialogue \{[^}]*position: fixed;[^}]*bottom: 76px;[^}]*max-height: calc\(100dvh - 140px\);/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*\.game-menu \{[^}]*left: 8px;[^}]*right: 8px;[^}]*bottom: 8px;/);
});
