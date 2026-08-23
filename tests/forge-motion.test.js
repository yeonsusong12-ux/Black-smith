import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("화로에 불꽃과 광원 및 연기 장식 레이어를 제공한다", () => {
  assert.match(html, /class="forge-fire" aria-hidden="true"/);
  assert.equal((html.match(/forge-flame flame-/g) ?? []).length, 2);
  assert.equal((html.match(/forge-smoke smoke-/g) ?? []).length, 3);
  assert.match(html, /class="forge-glow"/);
});

test("화로 장식에 맥동과 광원 및 연기 상승 동작을 연결한다", () => {
  assert.match(css, /@keyframes forge-flame-pulse/);
  assert.match(css, /@keyframes forge-glow-pulse/);
  assert.match(css, /@keyframes forge-smoke-rise/);
  assert.match(css, /\.forge-fire[^}]*pointer-events: none/);
});
