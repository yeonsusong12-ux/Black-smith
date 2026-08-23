import test from "node:test";
import assert from "node:assert/strict";
import { expeditionTrustChange, trustAfterDialogue, trustAfterExpedition } from "../src/trust.js";

test("첫 대화를 마치면 신뢰가 1 오르고 반복 대화에는 중복 적용하지 않는다", () => {
  const npc = { id: "thomas", trust: 0 };
  const afterFirstDialogue = trustAfterDialogue(npc);

  assert.equal(afterFirstDialogue.trust, 1);
  assert.equal(afterFirstDialogue.dialogueCompleted, true);
  assert.equal(trustAfterDialogue(afterFirstDialogue), afterFirstDialogue);
  assert.equal(npc.trust, 0);
});

test("원정 결과의 처치와 부상 여부에 따라 신뢰 변화량을 계산한다", () => {
  assert.equal(expeditionTrustChange({ kills: { wolf: 2 }, injuries: 0 }), 2);
  assert.equal(expeditionTrustChange({ kills: { boar: 1 }, injuries: 1 }), 1);
  assert.equal(expeditionTrustChange({ kills: { goblin: 0 }, injuries: 2 }), -1);
  assert.equal(expeditionTrustChange({ event: "recovered", kills: {}, injuries: 0 }), 1);
});

test("원정 실패로 신뢰가 감소해도 0 아래로 내려가지 않는다", () => {
  const result = trustAfterExpedition({ id: "luke", trust: 0 }, { kills: {}, injuries: 2 });

  assert.equal(result.trustChange, -1);
  assert.equal(result.npc.trust, 0);
});
