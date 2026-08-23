import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

test("초보자 안내와 현재 목표를 하나의 안내 영역에서 번갈아 표시한다", () => {
  assert.equal((html.match(/class="objective"/g) ?? []).length, 1);
  assert.doesNotMatch(html, /class="tutorial"/);
  assert.match(html, /id="guidance"[\s\S]*id="objective-title"[\s\S]*id="tutorial-step"[\s\S]*id="objective-text"/);
  assert.match(game, /function renderGuidance\(nextObjective[\s\S]*progress\?\.instruction \?\? nextObjective/);
  assert.match(game, /objectiveTitle\.textContent = "초보 대장장이 안내"[\s\S]*objectiveTitle\.textContent = "현재 목표"/);
});
