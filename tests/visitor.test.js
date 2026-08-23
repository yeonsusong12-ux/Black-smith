import test from "node:test";
import assert from "node:assert/strict";
import { NPCS } from "../src/data/npcs.js";
import { QUESTS } from "../src/data/quests.js";
import { findVisitor } from "../src/visitor.js";

test("방문 중인 토마스의 NPC 데이터를 찾는다", () => {
  assert.deepEqual(findVisitor(NPCS, "thomas"), NPCS.thomas);
  assert.equal(NPCS.thomas.name, "토마스");
  assert.equal(NPCS.thomas.role, "모험가");
  assert.equal(NPCS.thomas.dialogue.length, 3);
});

test("등록되지 않은 방문자는 등장하지 않는다", () => {
  assert.equal(findVisitor(NPCS, "unknown"), null);
});

test("정찰꾼 루크의 방문 정보와 현재 상태를 찾는다", () => {
  const luke = findVisitor(NPCS, "luke");

  assert.equal(luke.name, "루크");
  assert.equal(luke.role, "정찰꾼");
  assert.equal(luke.status, "첫 방문 · 소개 대화 대기");
  assert.equal(luke.dialogue.length, 3);
});

test("토마스와 루크가 목적·위험도·보상이 다른 의뢰를 가진다", () => {
  const thomasQuest = QUESTS[NPCS.thomas.questId];
  const lukeQuest = QUESTS[NPCS.luke.questId];

  assert.equal(thomasQuest.npcId, "thomas");
  assert.equal(lukeQuest.npcId, "luke");
  assert.notEqual(thomasQuest.purpose, lukeQuest.purpose);
  assert.notEqual(thomasQuest.risk.level, lukeQuest.risk.level);
  assert.notDeepEqual(thomasQuest.reward.materials, lukeQuest.reward.materials);
  assert.equal(thomasQuest.reward.materials.wolfFang, 1);
  assert.equal(lukeQuest.reward.materials.wood, 2);
});
