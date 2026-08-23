import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("모루에 금속 광택과 충격 장식 레이어를 제공한다", () => {
  assert.match(html, /class="anvil-reaction" aria-hidden="true"/);
  assert.match(html, /class="anvil-glint"/);
  assert.equal((html.match(/anvil-impact impact-/g) ?? []).length, 2);
});

test("모루의 상호작용 거리 진입 상태에 광택과 충격 반응을 연결한다", () => {
  assert.match(css, /\.anvil\.is-nearby[^}]*animation: anvil-impact-shock/);
  assert.match(css, /\.anvil\.is-nearby \.anvil-glint[^}]*animation: anvil-metal-glint/);
  assert.match(css, /\.anvil\.is-nearby \.anvil-impact[^}]*animation: anvil-impact-spark/);
  assert.match(css, /\.anvil-reaction[^}]*pointer-events: none/);
});
