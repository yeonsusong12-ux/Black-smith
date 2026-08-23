import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("모든 버튼은 기본·호버·선택·비활성 상태의 공통 대비 규칙을 사용한다", () => {
  assert.match(css, /button \{[\s\S]*transition: color 140ms ease/);
  assert.match(css, /button:hover:not\(:disabled\) \{ filter: brightness\(1\.22\); \}/);
  assert.match(css, /button:is\(\.is-selected, \[aria-current="page"\], \[aria-selected="true"\], \[aria-pressed="true"\]\) \{[\s\S]*box-shadow:/);
  assert.match(css, /button:disabled \{[\s\S]*cursor: not-allowed;[\s\S]*opacity: \.72;/);
});

test("제작·수리·개조 행동 버튼은 하기 문구로 통일한다", () => {
  const actionButtons = [...html.matchAll(/<button id="(?:craft-[^"]+|repair-equipment|modify-equipment)"[^>]*>([^<]+)<\/button>/g)];
  assert.equal(actionButtons.length, 8);
  for (const [, label] of actionButtons) assert.match(label, /하기$/);
});
