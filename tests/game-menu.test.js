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
