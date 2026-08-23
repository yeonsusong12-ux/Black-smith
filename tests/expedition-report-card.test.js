import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

test("원정 결과는 우측 요약 카드에서 상세 정보를 접어 표시한다", () => {
  assert.match(html, /class="expedition-report"/);
  assert.match(html, /<p id="report-summary"><\/p>\s*<details class="report-details">/);
  assert.match(html, /<summary>상세 결과 펼쳐 보기<\/summary>/);
  assert.doesNotMatch(html, /<details class="report-details" open>/);
  assert.match(css, /\.expedition-report \{[^}]*right: 18px;[^}]*width: 280px;[^}]*max-height:/);
  assert.match(css, /\.expedition-report \.report-details summary/);
});

test("원정 결과를 닫고 새 결과 배지 버튼으로 다시 열 수 있다", () => {
  assert.match(html, /id="open-expedition-report"[^>]*aria-controls="expedition-report"[^>]*hidden/);
  assert.match(html, /id="new-expedition-report-badge"[^>]*hidden>새 결과<\/span>/);
  assert.match(html, /id="close-expedition-report"[^>]*aria-label="원정 결과 닫기"/);
  assert.match(game, /expeditionReportOpen = false;\s*renderExpeditionReport\(\);\s*openExpeditionReportButton\.focus\(\)/);
  assert.match(game, /expeditionReportOpen = true;\s*expeditionReportUnread = false;\s*renderExpeditionReport\(\)/);
  assert.match(game, /if \(result\.returned\) \{\s*latestReportNpcId = result\.npc\.id;\s*expeditionReportOpen = true;\s*expeditionReportUnread = true;/);
  assert.match(css, /\.expedition-report-notice \{[^}]*right: 18px;[^}]*top: 18px;/);
  assert.match(css, /\.new-report-badge\[hidden\] \{ display: none; \}/);
});
