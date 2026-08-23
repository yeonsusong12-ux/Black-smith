import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("작업대에 랜턴과 반응하는 도구 장식 레이어를 제공한다", () => {
  assert.match(html, /class="bench-motion" aria-hidden="true"/);
  assert.match(html, /class="bench-lantern"/);
  assert.match(html, /class="lantern-glow"/);
  assert.equal((html.match(/bench-tool tool-/g) ?? []).length, 2);
});

test("랜턴 흔들림과 작업대 상호작용 거리 진입 도구 반응을 연결한다", () => {
  assert.match(css, /\.bench-lantern[^}]*animation: bench-lantern-sway/);
  assert.match(css, /\.bench\.is-nearby \.tool-hammer[^}]*animation: bench-hammer-tap/);
  assert.match(css, /\.bench\.is-nearby \.tool-tongs[^}]*animation: bench-tongs-shift/);
  assert.match(css, /\.bench-motion[^}]*pointer-events: none/);
});
