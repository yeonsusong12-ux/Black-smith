import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const transitions = readFileSync(new URL("../src/panel-transition.js", import.meta.url), "utf8");

test("네 화면이 공통 등장과 퇴장 전환을 사용한다", () => {
  assert.match(game, /openPanel\(dialogueElement\)/);
  assert.match(game, /closePanel\(dialogueElement\)/);
  assert.match(game, /openPanel\(workbenchPanel\)/);
  assert.match(game, /closePanel\(workbenchPanel\)/);
  assert.match(game, /openPanel\(questBoard\)/);
  assert.match(game, /closePanel\(questBoard/);
  assert.match(game, /openPanel\(equipmentRecords\)/);
  assert.match(game, /closePanel\(equipmentRecords/);
});

test("퇴장 완료 뒤 화면을 숨기고 퇴장 중 입력을 차단한다", () => {
  assert.match(transitions, /element\.hidden = true/);
  assert.match(transitions, /animationend/);
  assert.match(css, /\.is-closing[^}]*pointer-events: none/);
  assert.match(css, /@keyframes panel-enter/);
  assert.match(css, /@keyframes panel-exit/);
});
