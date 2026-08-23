import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("대장장이 화면은 제작·수리·개조를 한 번에 하나만 보이는 탭으로 나눈다", () => {
  assert.match(html, /role="tablist"[\s\S]*id="workbench-craft-tab"[\s\S]*id="workbench-repair-tab"[\s\S]*id="workbench-modify-tab"/);
  assert.match(html, /id="workbench-craft-panel"[^>]*role="tabpanel"[\s\S]*id="workbench-repair-panel"[^>]*role="tabpanel"[^>]*hidden[\s\S]*id="workbench-modify-panel"[^>]*role="tabpanel"[^>]*hidden/);
  assert.match(game, /function selectWorkbenchTab[\s\S]*\.hidden = !selected/);
  assert.match(css, /\.workbench-tab-panel\[hidden\] \{ display: none; \}/);
});

test("작업대를 다시 열면 제작 탭을 기본 선택하고 방향키로 탭을 이동한다", () => {
  assert.match(game, /openSmithScreenButton\.addEventListener[\s\S]*selectWorkbenchTab\(workbenchTabs\[0\]\)/);
  assert.match(game, /function toggleWorkbench\(\)[\s\S]*if \(workbenchOpen\) \{[\s\S]*selectWorkbenchTab\(workbenchTabs\[0\]\)/);
  assert.match(game, /event\.key !== "ArrowLeft"[\s\S]*event\.key !== "ArrowRight"[\s\S]*selectWorkbenchTab\(workbenchTabs\[nextIndex\], true\)/);
});
