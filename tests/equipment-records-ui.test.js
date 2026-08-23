import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("장비 기록 필터를 접근 가능한 버튼으로 접고 펼친다", () => {
  assert.match(html, /id="toggle-equipment-record-filters"[^>]+aria-expanded="true"[^>]+aria-controls="equipment-record-filters"/);
  assert.match(game, /equipmentRecordFilters\.hidden = willCollapse/);
  assert.match(game, /setAttribute\("aria-expanded", String\(!willCollapse\)\)/);
  assert.match(css, /\.equipment-record-filters\[hidden\] \{ display: none; \}/);
});

test("장비 기록 카드는 핵심 요약과 접힌 전체 이력을 분리한다", () => {
  assert.match(game, /class="equipment-record-durability"/);
  assert.match(game, /class="equipment-record-meta"/);
  assert.match(game, /<details class="equipment-record-history"><summary>/);
});
