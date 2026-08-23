import test from "node:test";
import assert from "node:assert/strict";
import { NPCS } from "../src/data/npcs.js";
import { QUESTS } from "../src/data/quests.js";
import { RECIPES } from "../src/data/recipes.js";
import { guildUnlockState, unlockedEntries } from "../src/guild-unlocks.js";
import { availableQuests, selectQuest } from "../src/quest.js";
import { availableVisitors } from "../src/visitor.js";

test("길드 등급에 따라 의뢰가 단계적으로 해금된다", () => {
  assert.deepEqual(availableQuests(QUESTS, NPCS, "apprentice").map(({ id }) => id), ["emergencySupply", "wolfSurvey"]);
  assert.deepEqual(availableQuests(QUESTS, NPCS, "bronze").map(({ id }) => id), ["emergencySupply", "lumberSupply", "oreSupply", "wolfSurvey"]);
  assert.equal(availableQuests(QUESTS, NPCS, "silver").some(({ id }) => id === "boarTracking"), true);
  assert.equal(availableQuests(QUESTS, NPCS, "silver").some(({ id }) => id === "goblinScoutTracking"), false);
  assert.equal(selectQuest(QUESTS, "goblinScoutTracking", "silver").selectedQuest, null);
});

test("청동 등급에서 루크와 새 제작법이 해금된다", () => {
  assert.deepEqual(availableVisitors(NPCS, "apprentice").map(({ id }) => id), ["thomas"]);
  assert.deepEqual(availableVisitors(NPCS, "bronze").map(({ id }) => id), ["thomas", "luke"]);
  assert.deepEqual(unlockedEntries(RECIPES, "apprentice").map(({ id }) => id), ["iron-sword", "iron-dagger"]);
  assert.deepEqual(unlockedEntries(RECIPES, "bronze").map(({ id }) => id), ["iron-sword", "iron-dagger", "hunting-spear", "fang-sword"]);
});

test("은과 금 등급은 특수 재료 제작법을 순서대로 해금한다", () => {
  assert.equal(unlockedEntries(RECIPES, "silver").some(({ id }) => id === "tusk-spear"), true);
  assert.equal(unlockedEntries(RECIPES, "silver").some(({ id }) => id === "trinket-dagger"), false);
  assert.equal(unlockedEntries(RECIPES, "gold").some(({ id }) => id === "trinket-dagger"), true);
});

test("등급 변경 결과를 의뢰판·NPC 방문·작업대 제작 목록에 함께 반영한다", () => {
  const apprentice = guildUnlockState({ quests: QUESTS, npcs: NPCS, recipes: RECIPES }, "apprentice");
  const bronze = guildUnlockState({ quests: QUESTS, npcs: NPCS, recipes: RECIPES }, "bronze");

  assert.deepEqual(apprentice.quests.map(({ id }) => id), ["emergencySupply", "wolfSurvey"]);
  assert.deepEqual(apprentice.visitors.map(({ id }) => id), ["thomas"]);
  assert.deepEqual(apprentice.recipes.map(({ id }) => id), ["iron-sword", "iron-dagger"]);

  assert.deepEqual(bronze.quests.map(({ id }) => id), ["emergencySupply", "lumberSupply", "oreSupply", "wolfSurvey", "forestTrailRecon"]);
  assert.deepEqual(bronze.visitors.map(({ id }) => id), ["thomas", "luke"]);
  assert.deepEqual(bronze.recipes.map(({ id }) => id), ["iron-sword", "iron-dagger", "hunting-spear", "fang-sword"]);
});
