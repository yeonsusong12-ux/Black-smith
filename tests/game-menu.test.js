import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("게임 메뉴에서 대장장이·의뢰·모험가 화면을 직접 전환한다", () => {
  assert.match(html, /id="game-menu"[\s\S]*data-menu-target="workbench-panel"[\s\S]*data-menu-target="quest-board"[\s\S]*data-menu-target="adventurer-status"/);
  assert.match(game, /function selectMenuScreen\(panel\)[\s\S]*otherPanel !== panel[\s\S]*closePanel\(otherPanel\)/);
  assert.match(game, /openSmithScreenButton\.addEventListener[\s\S]*openPanel\(workbenchPanel\)/);
  assert.match(css, /\.game-menu button\.is-selected/);
});

test("메뉴 순서에 맞는 슬라이드·페이드와 현재 메뉴 강조를 모든 화면에 적용한다", () => {
  assert.match(game, /const direction = currentIndex >= 0[\s\S]*nextIndex < currentIndex \? "backward" : "forward"/);
  assert.match(game, /panel\.dataset\.menuMotion = direction/);
  assert.match(game, /setAttribute\("aria-current", "page"\)[\s\S]*removeAttribute\("aria-current"\)/);
  assert.match(css, /\.guild-records\.is-opening[\s\S]*\.settings-panel\.is-opening/);
  assert.match(css, /@keyframes menu-panel-enter-forward[\s\S]*opacity: 0; transform: translateX\(18px\)/);
  assert.match(css, /@keyframes menu-panel-enter-backward[\s\S]*opacity: 0; transform: translateX\(-18px\)/);
  assert.match(css, /\.game-menu button\[aria-current="page"\]/);
});
