import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("제작 화면에 제작 가능 장비 필터와 재료별 비용 표시가 있다", () => {
  assert.match(html, /id="craftable-only"/);
  assert.equal((html.match(/class="recipe-costs"/g) ?? []).length, 6);
  assert.match(game, /craftableOnlyInput\.checked && !availability\.craftable/);
});

test("재료 변경 시 부족한 재료를 강조하고 길드 잠금도 유지한다", () => {
  assert.match(game, /classList\.toggle\("is-missing", material\.missing > 0\)/);
  assert.match(game, /dataset\.guildUnlocked === "false"/);
  assert.match(css, /\.recipe-material\.is-missing[^}]*color:/);
});
