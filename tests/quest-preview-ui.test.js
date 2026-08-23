import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("의뢰 카드에 선택 전 원정 예상 정보를 표시한다", () => {
  assert.match(game, /expeditionPreview\(quest\.id\)/);
  assert.match(game, /추천 무기.*예상 위험.*예상 내구도 손실/);
  assert.match(css, /\.quest-list \.quest-preview/);
});
