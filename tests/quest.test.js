import test from "node:test";
import assert from "node:assert/strict";
import { NPCS } from "../src/data/npcs.js";
import { QUESTS } from "../src/data/quests.js";
import { availableQuests, selectQuest } from "../src/quest.js";

test("현재 NPC가 제안하는 의뢰를 비교 목록으로 만든다", () => {
  const quests = availableQuests(QUESTS, NPCS);

  assert.deepEqual(quests.map(({ id }) => id), ["wolfSurvey", "forestTrailRecon"]);
  assert.notEqual(quests[0].risk.level, quests[1].risk.level);
  assert.notEqual(quests[0].reward.description, quests[1].reward.description);
});

test("목록에서 의뢰 하나를 선택한다", () => {
  const result = selectQuest(QUESTS, "forestTrailRecon");

  assert.equal(result.selectedQuest.id, "forestTrailRecon");
  assert.match(result.message, /숲길 흔적 정찰.*선택/);
});

test("존재하지 않는 의뢰는 선택하지 않는다", () => {
  const result = selectQuest(QUESTS, "missing");

  assert.equal(result.selectedQuest, null);
  assert.match(result.message, /선택할 수 없는/);
});
