import test from "node:test";
import assert from "node:assert/strict";
import { dialogueStep } from "../src/dialogue.js";
import { NPCS } from "../src/data/npcs.js";

test("토마스의 대화를 첫 대사부터 순서대로 진행한다", () => {
  const first = dialogueStep(NPCS.thomas.dialogue);
  const second = dialogueStep(NPCS.thomas.dialogue, first.index);

  assert.deepEqual(first, { open: true, index: 0, line: NPCS.thomas.dialogue[0] });
  assert.deepEqual(second, { open: true, index: 1, line: NPCS.thomas.dialogue[1] });
});

test("마지막 대사 다음에는 대화를 닫는다", () => {
  assert.deepEqual(dialogueStep(NPCS.thomas.dialogue, NPCS.thomas.dialogue.length - 1), {
    open: false,
    index: -1,
    line: null
  });
});

test("대사가 없는 NPC는 대화를 열지 않는다", () => {
  assert.deepEqual(dialogueStep([]), { open: false, index: -1, line: null });
});
