import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

test("목표·재료·시간 값이 바뀔 때만 짧은 상태 피드백을 재생한다", () => {
  assert.match(game, /function playStateFeedback\(element, className = "is-updated"\)/);
  assert.match(game, /renderedInventory\[material\.id\] !== inventory\[material\.id\]/);
  assert.match(game, /objectiveText\.textContent !== nextObjective/);
  assert.match(game, /previousStatus !== nextStatus/);
  assert.match(css, /\.objective output\.is-updated, \.materials li\.is-updated, #time-status\.is-updated[^}]*animation: status-value-feedback/);
});

test("버튼의 활성 상태가 바뀌면 짧은 버튼 피드백을 재생한다", () => {
  assert.match(game, /function setButtonDisabled\(button, disabled, announceChange = true\)/);
  assert.match(game, /changed && announceChange\) playStateFeedback\(button, "is-state-changed"\)/);
  assert.match(game, /setButtonDisabled\(advanceTimeButton, !isAway\)/);
  assert.match(game, /setButtonDisabled\(repairEquipmentButton,/);
  assert.match(css, /button\.is-state-changed[^}]*animation: button-state-feedback/);
});
