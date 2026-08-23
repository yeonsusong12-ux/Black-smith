import test from "node:test";
import assert from "node:assert/strict";
import { MATERIALS } from "../src/data/materials.js";
import { NPCS } from "../src/data/npcs.js";
import { QUESTS } from "../src/data/quests.js";
import { RECIPES } from "../src/data/recipes.js";
import { advanceExpedition, EXPEDITION_DURATION_HOURS, startExpedition } from "../src/expedition.js";
import { INITIAL_GUILD_STATE } from "../src/guild.js";
import { guildPromotionReport } from "../src/guild-promotion.js";
import { guildUnlockState } from "../src/guild-unlocks.js";
import { loadGame, saveGame } from "../src/persistence.js";
import { initialQuestProgress, questAvailability, reRegisterCompletedQuest, selectQuest } from "../src/quest.js";
import { claimQuestReport } from "../src/quest-reward.js";
import { craft } from "../src/workbench.js";

function spendCoreMaterials(inventory, cycle) {
  const recipes = cycle === 0
    ? [RECIPES.ironSword, RECIPES.ironDagger]
    : [RECIPES.ironDagger, RECIPES.ironDagger];

  return recipes.reduce((currentInventory, recipe, recipeIndex) => {
    const result = craft(recipe, currentInventory, `2026-08-24T0${cycle}:${recipeIndex}0:00.000Z`);
    assert.equal(result.crafted, true);
    return result.inventory;
  }, inventory);
}

test("새 게임에서 긴급 보급을 반복해 청동 길드로 승급하고 해금 상태를 저장한다", () => {
  let inventory = Object.fromEntries(Object.values(MATERIALS).map(({ id, quantity }) => [id, quantity]));
  let guild = { ...INITIAL_GUILD_STATE };
  let progress = initialQuestProgress(QUESTS);
  let thomas = { ...NPCS.thomas };
  let selectedQuest = null;
  let promotion = null;

  const apprenticeUnlocks = guildUnlockState({ quests: QUESTS, npcs: NPCS, recipes: RECIPES }, guild.rankId);
  assert.deepEqual(apprenticeUnlocks.visitors.map(({ id }) => id), ["thomas"]);
  assert.equal(apprenticeUnlocks.quests.some(({ id }) => id === "lumberSupply"), false);

  for (let completed = 0; completed < 5; completed += 1) {
    inventory = spendCoreMaterials(inventory, completed);
    assert.deepEqual({ iron: inventory.iron, wood: inventory.wood }, { iron: 0, wood: 0 });
    assert.equal(questAvailability(QUESTS.emergencySupply, inventory).available, true);

    selectedQuest = selectQuest(QUESTS, "emergencySupply", guild.rankId, inventory).selectedQuest;
    assert.equal(selectedQuest.id, "emergencySupply");

    const departure = startExpedition(thomas, "숲", selectedQuest.id, { requiresEquipment: false });
    assert.equal(departure.departed, true);
    const arrival = advanceExpedition(departure.npc, EXPEDITION_DURATION_HOURS);
    assert.equal(arrival.returned, true);
    thomas = arrival.npc;

    const previousGuild = guild;
    const reward = claimQuestReport({
      quests: QUESTS,
      progress,
      questId: selectedQuest.id,
      inventory,
      guild,
      report: thomas.expedition.report,
      claimedAt: `2026-08-24T${String(10 + completed).padStart(2, "0")}:00:00.000Z`
    });
    assert.equal(reward.claimed, true);
    inventory = reward.inventory;
    guild = reward.guild;
    progress = reward.progress;
    thomas = { ...thomas, expedition: { ...thomas.expedition, report: reward.report } };
    promotion = guildPromotionReport(previousGuild, guild, { quests: QUESTS, npcs: NPCS, recipes: RECIPES });
    selectedQuest = reRegisterCompletedQuest(QUESTS, selectedQuest, thomas.expedition.questId);

    assert.equal(selectedQuest, null);
    assert.equal(guild.reputation, (completed + 1) * 2);
    assert.equal(promotion?.rank.id ?? null, completed === 4 ? "bronze" : null);
  }

  assert.equal(progress.emergencySupply.completedCount, 5);
  assert.equal(guild.activityLog.length, 5);
  assert.equal(guild.rankId, "bronze");
  assert.match(promotion.unlocks.join("\n"), /루크/);

  const bronzeUnlocks = guildUnlockState({ quests: QUESTS, npcs: NPCS, recipes: RECIPES }, guild.rankId);
  assert.equal(bronzeUnlocks.visitors.some(({ id }) => id === "luke"), true);
  assert.equal(bronzeUnlocks.quests.some(({ id }) => id === "lumberSupply"), true);
  assert.equal(bronzeUnlocks.recipes.some(({ id }) => id === "hunting-spear"), true);

  const memory = new Map();
  const storage = { setItem: (key, value) => memory.set(key, value), getItem: (key) => memory.get(key) };
  assert.equal(saveGame(storage, { inventory, guildState: guild, questProgress: progress, visitorState: thomas }), true);
  const restored = loadGame(storage);
  assert.equal(restored.guildState.rankId, "bronze");
  assert.equal(restored.guildState.reputation, 10);
  assert.equal(restored.questProgress.emergencySupply.completedCount, 5);
  assert.equal(restored.guildState.activityLog.length, 5);
});
