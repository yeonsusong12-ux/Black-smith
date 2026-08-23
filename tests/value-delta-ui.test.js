import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("재료·명성·시간·내구도 변화량을 공통 증감 배지로 표시한다", () => {
  assert.match(game, /function createDeltaIndicator\(delta, unit = ""\)/);
  assert.match(game, /inventory\[material\.id\] - renderedInventory\[material\.id\]/);
  assert.match(game, /overview\.reputation - renderedGuildReputation/);
  assert.match(game, /!renderedTimeWasAway \|\| elapsedHours === null \? 0 : elapsedHours - renderedElapsedHours/);
  assert.match(game, /createDeltaIndicator\(-report\.durabilityLoss\)/);
  assert.match(css, /\.value-delta--increase[^}]*color: #79d89a/);
  assert.match(css, /\.value-delta--decrease[^}]*color: #f19a84/);
});

test("0 또는 유효하지 않은 변화에는 배지를 만들지 않고 접근 가능한 설명을 제공한다", () => {
  assert.match(game, /!Number\.isFinite\(delta\) \|\| delta === 0\) return null/);
  assert.match(game, /setAttribute\("aria-label", `\$\{delta > 0 \? "증가" : "감소"\}/);
});
