import test from "node:test";
import assert from "node:assert/strict";
import { tutorialProgress } from "../src/tutorial.js";

test("새 게임 핵심 조작을 실제 완료 순서에 따라 안내한다", () => {
  assert.equal(tutorialProgress(), null);
  assert.deepEqual(tutorialProgress({ active: true }), {
    id: "move", current: 1, total: 4, instruction: "WASD로 대장간 안을 이동해 보세요."
  });
  assert.equal(tutorialProgress({ active: true, moved: true }).id, "talk");
  assert.equal(tutorialProgress({ active: true, moved: true, talked: true }).id, "craft");
  assert.equal(tutorialProgress({ active: true, moved: true, talked: true, crafted: true }).id, "expedition");
  assert.equal(tutorialProgress({ active: true, moved: true, talked: true, crafted: true, expeditionStarted: true }), null);
});

test("앞 단계 상태가 함께 복원되면 완료하지 않은 첫 단계부터 이어서 안내한다", () => {
  const progress = tutorialProgress({ active: true, moved: true, talked: true });
  assert.equal(progress.current, 3);
  assert.match(progress.instruction, /장비 하나를 제작/);
});
