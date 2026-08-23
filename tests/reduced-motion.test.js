import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("모션 감소 설정에서는 전환을 즉시 끝내고 반복 애니메이션을 멈춘다", () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /animation-duration: \.01ms !important/);
  assert.match(css, /animation-delay: 0ms !important/);
  assert.match(css, /animation-iteration-count: 1 !important/);
  assert.match(css, /transition-duration: \.01ms !important/);
});

test("모션 감소 설정에서는 정보가 없는 장식 레이어를 숨긴다", () => {
  assert.match(css, /\.title-atmosphere,[\s\S]*\.forge-fire,[\s\S]*\.anvil-reaction,[\s\S]*\.bench-motion[\s\S]*display: none/);
});
