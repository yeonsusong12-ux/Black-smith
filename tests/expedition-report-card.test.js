import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("원정 결과는 우측 요약 카드에서 상세 정보를 접어 표시한다", () => {
  assert.match(html, /class="expedition-report"/);
  assert.match(html, /<p id="report-summary"><\/p>\s*<details class="report-details">/);
  assert.match(html, /<summary>상세 결과 펼쳐 보기<\/summary>/);
  assert.doesNotMatch(html, /<details class="report-details" open>/);
  assert.match(css, /\.expedition-report \{[^}]*right: 18px;[^}]*width: 280px;[^}]*max-height:/);
  assert.match(css, /\.expedition-report \.report-details summary/);
});
