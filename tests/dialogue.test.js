import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dialogueStep } from "../src/dialogue.js";
import { NPCS } from "../src/data/npcs.js";

const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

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

test("루크의 소개 대화를 첫 대사부터 마지막까지 진행한다", () => {
  let step = dialogueStep(NPCS.luke.dialogue);
  const lines = [step.line];
  while (step.open) {
    step = dialogueStep(NPCS.luke.dialogue, step.index);
    if (step.line) lines.push(step.line);
  }

  assert.deepEqual(lines, NPCS.luke.dialogue);
  assert.deepEqual(step, { open: false, index: -1, line: null });
});

test("대화창은 현재 NPC 가까이에 말풍선으로 표시되고 긴 대사를 제한한다", () => {
  assert.match(game, /dialogueElement\.dataset\.npcId = npc\.id/);
  assert.match(css, /\.dialogue\[data-npc-id="luke"\]/);
  assert.match(css, /\.dialogue::before[^{]*\{[^}]*transform: rotate\(45deg\)/);
  assert.match(css, /\.dialogue p \{[^}]*max-width: 30ch;[^}]*overflow-wrap: anywhere;[^}]*word-break: keep-all;/);
});
