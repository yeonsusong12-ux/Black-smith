import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createToastController } from "../src/toast.js";

function fakeElement() {
  const classes = new Set();
  return {
    hidden: true,
    textContent: "",
    dataset: {},
    offsetWidth: 320,
    classList: {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      contains: (name) => classes.has(name)
    }
  };
}

test("토스트는 메시지를 표시하고 지정 시간이 지나면 화면에서 사라진다", () => {
  const element = fakeElement();
  let scheduled;
  const toast = createToastController(element, { duration: 3000, schedule: (callback, delay) => { scheduled = { callback, delay }; return 1; } });

  toast.show("철검을 제작했습니다.", "craft");
  assert.equal(element.hidden, false);
  assert.equal(element.textContent, "철검을 제작했습니다.");
  assert.equal(element.dataset.kind, "craft");
  assert.equal(element.classList.contains("is-visible"), true);
  assert.equal(scheduled.delay, 3000);

  scheduled.callback();
  assert.equal(element.hidden, true);
  assert.equal(element.textContent, "");
});

test("연속 알림은 이전 닫기 예약을 취소하고 최신 메시지로 교체한다", () => {
  const element = fakeElement();
  const cancelled = [];
  let timer = 0;
  const toast = createToastController(element, { schedule: () => ++timer, cancel: (id) => cancelled.push(id) });

  toast.show("의뢰를 선택했습니다.", "quest");
  toast.show("토마스가 귀환했습니다.", "return");

  assert.deepEqual(cancelled, [1]);
  assert.equal(element.textContent, "토마스가 귀환했습니다.");
  assert.equal(element.dataset.kind, "return");
});

test("제작 성공·의뢰 선택·원정 귀환이 공통 비차단 토스트에 연결된다", () => {
  const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
  const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

  assert.match(html, /id="toast-notification"[^>]*role="status"[^>]*aria-live="polite"[^>]*hidden/);
  assert.match(css, /\.toast-notification \{[^}]*pointer-events: none;/);
  assert.match(game, /if \(result\.crafted\) toast\.show\(result\.message, "craft"\)/);
  assert.match(game, /if \(result\.selectedQuest\) toast\.show\(result\.message, "quest"\)/);
  assert.match(game, /toast\.show\(`\$\{result\.npc\.name\}가 원정에서 귀환했습니다\. 결과를 확인하세요\.`/);
});
