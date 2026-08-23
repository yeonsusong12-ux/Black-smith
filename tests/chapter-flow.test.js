import test from "node:test";
import assert from "node:assert/strict";
import { NPCS } from "../src/data/npcs.js";
import { QUESTS } from "../src/data/quests.js";
import { RECIPES } from "../src/data/recipes.js";
import { receiveMaterials } from "../src/data/materials.js";
import { dialogueStep } from "../src/dialogue.js";
import { giveEquipment } from "../src/equipment.js";
import { advanceExpedition, EXPEDITION_DURATION_HOURS, startExpedition } from "../src/expedition.js";
import { loadGame, saveGame } from "../src/persistence.js";
import { selectQuest } from "../src/quest.js";
import { trustAfterDialogue } from "../src/trust.js";
import { craft, discoverActivatedTrait } from "../src/workbench.js";

function finishDialogue(npc) {
  let index = -1;
  let step;
  do {
    step = dialogueStep(npc.dialogue, index);
    index = step.index;
  } while (step.open);
  return trustAfterDialogue(npc);
}

function completeExpedition(npc, questId) {
  const departure = startExpedition(npc, "숲", questId);
  assert.equal(departure.departed, true);
  return advanceExpedition(departure.npc, EXPEDITION_DURATION_HOURS).npc;
}

test("토마스의 늑대 조사부터 루크의 멧돼지·고블린 추적과 다음 장 단서까지 연결된다", () => {
  let inventory = { iron: 8, wood: 8, wolfFang: 0, boarTusk: 0, goblinTrinket: 0, blackEmber: 0 };

  let thomas = finishDialogue(NPCS.thomas);
  const swordCraft = craft(RECIPES.ironSword, inventory, "2026-01-01T09:00:00.000Z");
  inventory = swordCraft.inventory;
  thomas = giveEquipment(swordCraft.item, thomas).npc;
  thomas = completeExpedition(thomas, selectQuest(QUESTS, "wolfSurvey").selectedQuest.id);
  inventory = receiveMaterials(inventory, thomas.expedition.report.loot);
  assert.equal(inventory.wolfFang, 1);

  const fangCraft = craft(RECIPES.fangSword, inventory, "2026-01-01T15:00:00.000Z");
  inventory = fangCraft.inventory;
  const fangDiscovery = discoverActivatedTrait(fangCraft.item);
  assert.equal(fangDiscovery.trait.name, "늑대의 본능");

  let luke = finishDialogue(NPCS.luke);
  const spearCraft = craft(RECIPES.huntingSpear, inventory, "2026-01-02T09:00:00.000Z");
  inventory = spearCraft.inventory;
  luke = giveEquipment(spearCraft.item, luke).npc;
  luke = completeExpedition(luke, selectQuest(QUESTS, "boarTracking").selectedQuest.id);
  inventory = receiveMaterials(inventory, luke.expedition.report.loot);
  assert.equal(inventory.boarTusk, 1);
  assert.equal(luke.expedition.report.injuries, 0);

  const daggerCraft = craft(RECIPES.ironDagger, inventory, "2026-01-02T15:00:00.000Z");
  inventory = daggerCraft.inventory;
  let goblinLuke = { ...luke, equipment: giveEquipment(daggerCraft.item, { ...luke, equipment: null }).npc.equipment };
  goblinLuke = completeExpedition(goblinLuke, selectQuest(QUESTS, "goblinScoutTracking").selectedQuest.id);
  inventory = receiveMaterials(inventory, goblinLuke.expedition.report.loot);

  assert.equal(inventory.goblinTrinket, 1);
  assert.equal(inventory.blackEmber, 1);
  assert.match(goblinLuke.expedition.report.storyClue, /폐광.*다음 이야기/);

  const memory = new Map();
  const storage = { setItem: (key, value) => memory.set(key, value), getItem: (key) => memory.get(key) };
  assert.equal(saveGame(storage, { inventory, visitorState: thomas, lukeState: goblinLuke }), true);
  const restored = loadGame(storage);
  assert.equal(restored.inventory.blackEmber, 1);
  assert.equal(restored.lukeState.expedition.report.event, "ambush-foiled");
  assert.equal(restored.visitorState.equipment.history.some(({ type }) => type === "combat"), true);
});
