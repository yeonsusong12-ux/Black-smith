import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

test("제작 목록의 여섯 무기 이미지에 종류별 대기 동작을 연결한다", () => {
  assert.equal((html.match(/class="item-sprite /g) ?? []).length, 6);
  assert.match(css, /\.item-sprite:is\(\.iron-sword, \.fang-sword\)[^{]*\{[^}]*animation: recipe-sword-idle/);
  assert.match(css, /\.item-sprite:is\(\.iron-dagger, \.trinket-dagger\)[^{]*\{[^}]*animation: recipe-dagger-idle/);
  assert.match(css, /\.item-sprite:is\(\.hunting-spear, \.tusk-spear\)[^{]*\{[^}]*animation: recipe-spear-idle/);
});

test("제작 성공한 무기 이미지에 일회성 완료 동작을 재생한다", () => {
  assert.match(css, /\.item-sprite\.is-crafted[^}]*animation: recipe-weapon-crafted/);
  assert.match(game, /function playCraftSuccess\(button, result\)/);
  assert.match(game, /if \(!result\.crafted\) return/);
  assert.equal((game.match(/playCraftSuccess\(craft[A-Za-z]+Button, result\);/g) ?? []).length, 6);
  assert.match(game, /animationend[^\n]*classList\.remove\("is-crafted"\)/);
});
