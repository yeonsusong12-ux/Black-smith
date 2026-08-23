import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

test("상단 길드 요약은 등급과 명성, 다음 승급만 표시한다", () => {
  const summary = html.match(/<aside class="guild-status"[\s\S]*?<\/aside>/)?.[0] ?? "";
  assert.match(summary, /id="guild-rank"/);
  assert.match(summary, /id="guild-reputation"/);
  assert.match(summary, /id="guild-next-rank"/);
  assert.doesNotMatch(summary, /guild-record|guild-activity-log/);
});

test("길드 기록과 활동 로그는 메뉴에서 여는 별도 화면에 있다", () => {
  assert.match(html, /data-menu-target="guild-records"/);
  assert.match(html, /id="guild-records"[\s\S]*id="guild-record"[\s\S]*id="guild-activity-log"/);
  assert.match(game, /openGuildRecordsButton\.addEventListener/);
  assert.match(game, /guildRecordsOpen: panelIsOpen\(guildRecordsPanel\)/);
});
