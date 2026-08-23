import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("첫 화면에 카메라와 장식 대기 레이어를 제공한다", () => {
  assert.match(html, /class="title-camera" aria-hidden="true"/);
  assert.match(html, /class="title-atmosphere" aria-hidden="true"/);
  assert.equal((html.match(/title-ember ember-/g) ?? []).length, 6);
});

test("첫 화면 카메라 이동과 빛 번짐 및 불씨 상승 동작을 연결한다", () => {
  assert.match(css, /animation: title-camera-drift 22s/);
  assert.match(css, /@keyframes title-camera-drift/);
  assert.match(css, /animation: title-bloom-breathe/);
  assert.match(css, /@keyframes title-ember-rise/);
  assert.match(css, /pointer-events: none/);
});
