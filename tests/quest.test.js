import test from "node:test";
import assert from "node:assert/strict";
import { NPCS } from "../src/data/npcs.js";
import { QUESTS } from "../src/data/quests.js";
import { availableQuests, completeQuest, initialQuestProgress, normalizeQuestProgress, questAvailability, questBoardEntries, reRegisterCompletedQuest, selectQuest } from "../src/quest.js";

test("이야기 의뢰와 반복 의뢰는 종류와 반복 가능 여부가 명시되어 있다", () => {
  assert.equal(QUESTS.wolfSurvey.type, "story");
  assert.equal(QUESTS.wolfSurvey.repeatable, false);
  assert.equal(QUESTS.lumberSupply.type, "repeatable");
  assert.equal(QUESTS.lumberSupply.repeatable, true);
  assert.ok(Object.values(QUESTS).every((quest) => typeof quest.repeatable === "boolean"));
});

test("의뢰별 완료 횟수를 누적하고 누락되거나 잘못된 저장값을 0회로 보정한다", () => {
  const initial = initialQuestProgress(QUESTS);
  const once = completeQuest(QUESTS, initial, "lumberSupply");
  const twice = completeQuest(QUESTS, once, "lumberSupply");

  assert.equal(twice.lumberSupply.completedCount, 2);
  assert.equal(twice.wolfSurvey.completedCount, 0);
  assert.equal(normalizeQuestProgress(QUESTS, { wolfSurvey: { completedCount: -2 } }).wolfSurvey.completedCount, 0);
});

test("완료한 반복 의뢰는 선택을 해제해 의뢰판에서 다시 등록하게 한다", () => {
  const selected = selectQuest(QUESTS, "lumberSupply").selectedQuest;

  assert.equal(reRegisterCompletedQuest(QUESTS, selected, "lumberSupply"), null);
  assert.equal(selectQuest(QUESTS, "lumberSupply").selectedQuest.id, "lumberSupply");
});

test("반복 의뢰 귀환 전에 선택한 다른 의뢰는 재등록 처리로 덮어쓰지 않는다", () => {
  const nextQuest = selectQuest(QUESTS, "oreSupply").selectedQuest;

  assert.equal(reRegisterCompletedQuest(QUESTS, nextQuest, "lumberSupply"), nextQuest);
});

test("이야기 의뢰 완료는 반복 의뢰 재등록 규칙의 대상이 아니다", () => {
  const selected = selectQuest(QUESTS, "wolfSurvey").selectedQuest;

  assert.equal(reRegisterCompletedQuest(QUESTS, selected, "wolfSurvey"), selected);
});

test("현재 NPC가 제안하는 의뢰를 비교 목록으로 만든다", () => {
  const quests = availableQuests(QUESTS, NPCS);
  const lumberQuest = quests.find(({ id }) => id === "lumberSupply");
  const wolfQuest = quests.find(({ id }) => id === "wolfSurvey");

  assert.deepEqual(quests.map(({ id }) => id), ["emergencySupply", "lumberSupply", "oreSupply", "wolfSurvey", "boarTracking", "goblinScoutTracking"]);
  assert.notEqual(lumberQuest.risk.level, wolfQuest.risk.level);
  assert.notEqual(lumberQuest.reward.description, wolfQuest.reward.description);
});

test("긴급 보급 의뢰는 철과 나무가 모두 없을 때만 선택할 수 있다", () => {
  const emptyInventory = { iron: 0, wood: 0 };
  const hasIron = { iron: 1, wood: 0 };
  const hasWood = { iron: 0, wood: 1 };

  assert.equal(questAvailability(QUESTS.emergencySupply, emptyInventory).available, true);
  assert.equal(questAvailability(QUESTS.emergencySupply, hasIron).available, false);
  assert.equal(questAvailability(QUESTS.emergencySupply, hasWood).available, false);
  assert.equal(selectQuest(QUESTS, "emergencySupply", "apprentice", emptyInventory).selectedQuest.id, "emergencySupply");
  assert.equal(selectQuest(QUESTS, "emergencySupply", "apprentice", hasIron).selectedQuest, null);

  const unavailableEntry = questBoardEntries(QUESTS, NPCS, "apprentice", hasWood)
    .find(({ quest }) => quest.id === "emergencySupply");
  assert.equal(unavailableEntry.unlocked, true);
  assert.equal(unavailableEntry.available, false);
  assert.match(unavailableEntry.availabilityReason, /철과 나무가 모두 없을 때/);
});

test("의뢰판은 잠긴 의뢰와 실제 해금에 필요한 등급을 함께 보여준다", () => {
  const entries = questBoardEntries(QUESTS, NPCS, "apprentice");
  const lumber = entries.find(({ quest }) => quest.id === "lumberSupply");
  const boar = entries.find(({ quest }) => quest.id === "boarTracking");

  assert.equal(entries.length, Object.keys(QUESTS).length);
  assert.equal(lumber.unlocked, false);
  assert.equal(lumber.requiredRank.name, "청동 길드");
  assert.equal(boar.unlocked, false);
  assert.equal(boar.requiredRank.name, "은 길드");
  assert.equal(entries.find(({ quest }) => quest.id === "wolfSurvey").unlocked, true);
});

test("첫 장 이야기 의뢰는 선행 의뢰를 완료한 순서대로 하나씩 열린다", () => {
  const initial = initialQuestProgress(QUESTS);
  const initialEntries = questBoardEntries(QUESTS, NPCS, "gold", {}, initial);

  assert.equal(initialEntries.find(({ quest }) => quest.id === "wolfSurvey").available, true);
  assert.match(initialEntries.find(({ quest }) => quest.id === "forestTrailRecon").availabilityReason, /늘어난 늑대 조사.*완료 필요/);
  assert.equal(selectQuest(QUESTS, "forestTrailRecon", "gold", {}, initial).selectedQuest, null);

  const afterWolf = completeQuest(QUESTS, initial, "wolfSurvey");
  assert.equal(selectQuest(QUESTS, "wolfSurvey", "gold", {}, afterWolf).selectedQuest, null);
  assert.equal(selectQuest(QUESTS, "forestTrailRecon", "gold", {}, afterWolf).selectedQuest.id, "forestTrailRecon");
  assert.equal(selectQuest(QUESTS, "boarTracking", "gold", {}, afterWolf).selectedQuest, null);

  const afterRecon = completeQuest(QUESTS, afterWolf, "forestTrailRecon");
  const afterBoar = completeQuest(QUESTS, afterRecon, "boarTracking");
  assert.equal(selectQuest(QUESTS, "boarTracking", "gold", {}, afterRecon).selectedQuest.id, "boarTracking");
  assert.equal(selectQuest(QUESTS, "goblinScoutTracking", "gold", {}, afterRecon).selectedQuest, null);
  assert.equal(selectQuest(QUESTS, "goblinScoutTracking", "gold", {}, afterBoar).selectedQuest.id, "goblinScoutTracking");
});

test("광석 운송 의뢰는 반복 가능하며 철을 안정적으로 보상한다", () => {
  const result = selectQuest(QUESTS, "oreSupply");

  assert.equal(result.selectedQuest.repeatable, true);
  assert.deepEqual(result.selectedQuest.reward.materials, { iron: 3 });
  assert.match(result.selectedQuest.reward.description, /철 3개.*반복 가능/);
});

test("벌목 의뢰는 반복 가능하며 나무를 안정적으로 보상한다", () => {
  const result = selectQuest(QUESTS, "lumberSupply");

  assert.equal(result.selectedQuest.repeatable, true);
  assert.deepEqual(result.selectedQuest.reward.materials, { wood: 3 });
  assert.match(result.selectedQuest.reward.description, /나무 3개.*반복 가능/);
});

test("목록에서 고블린 정찰병 추적 의뢰를 선택한다", () => {
  const result = selectQuest(QUESTS, "goblinScoutTracking");

  assert.equal(result.selectedQuest.id, "goblinScoutTracking");
  assert.match(result.message, /고블린 정찰병 추적.*선택/);
  assert.match(result.selectedQuest.risk.description, /매복.*도주/);
  assert.deepEqual(result.selectedQuest.reward.materials, { wood: 2, goblinTrinket: 1, blackEmber: 1 });
  assert.match(result.selectedQuest.reward.description, /고블린 장식.*검은 불씨/);
});

test("목록에서 멧돼지 추적 의뢰를 선택한다", () => {
  const result = selectQuest(QUESTS, "boarTracking");

  assert.equal(result.selectedQuest.id, "boarTracking");
  assert.match(result.message, /멧돼지 추적.*선택/);
});

test("존재하지 않는 의뢰는 선택하지 않는다", () => {
  const result = selectQuest(QUESTS, "missing");

  assert.equal(result.selectedQuest, null);
  assert.match(result.message, /선택할 수 없는/);
});
