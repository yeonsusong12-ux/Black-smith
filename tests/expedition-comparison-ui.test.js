import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("원정 보고서에 다른 무기의 예상 결과 비교를 표시한다", () => {
  const html = fs.readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
  const game = fs.readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
  const css = fs.readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

  assert.match(html, /id="report-weapon-comparison"/);
  assert.match(game, /다른 선택.*대신.*처치.*부상.*내구도 손실/);
  assert.match(css, /\.expedition-report \.weapon-comparison/);
});
