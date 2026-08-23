import test from "node:test";
import assert from "node:assert/strict";
import { receiveMaterials } from "../src/data/materials.js";
import { QUESTS } from "../src/data/quests.js";
import { advanceExpedition, EXPEDITION_DURATION_HOURS, startExpedition } from "../src/expedition.js";
import { guildAfterQuest, INITIAL_GUILD_STATE } from "../src/guild.js";

function completeSupplyQuest(npc, questId) {
  const departure = startExpedition(npc, "숲", questId);
  assert.equal(departure.departed, true);

  const result = advanceExpedition(departure.npc, EXPEDITION_DURATION_HOURS);
  assert.equal(result.returned, true);
  return result.npc;
}

test("철과 나무 보급을 한 번씩 완료하면 기본 제작 재료와 명성 4를 확보한다", () => {
  let luke = {
    id: "luke",
    name: "루크",
    equipment: { id: "hunting-spear", name: "사냥 창", weaponType: "spear", history: [] }
  };
  let inventory = { iron: 0, wood: 0 };
  let guild = { ...INITIAL_GUILD_STATE };

  for (const questId of [QUESTS.oreSupply.id, QUESTS.lumberSupply.id]) {
    luke = completeSupplyQuest(luke, questId);
    inventory = receiveMaterials(inventory, luke.expedition.report.loot);
    guild = guildAfterQuest(guild, luke.expedition.report).guild;
  }

  assert.deepEqual(inventory, { iron: 3, wood: 3 });
  assert.equal(guild.reputation, 4);
  assert.equal(guild.rankId, "apprentice");
  assert.equal(luke.equipment.durability, 92);
});

test("반복 보급 성공만으로 5회·15회·30회에 청동·은·금 등급에 도달한다", () => {
  let luke = {
    id: "luke",
    name: "루크",
    equipment: { id: "hunting-spear", name: "사냥 창", weaponType: "spear", durability: 1000, maxDurability: 1000, history: [] }
  };
  let inventory = { iron: 0, wood: 0 };
  let guild = { ...INITIAL_GUILD_STATE };
  const rankAtCompletion = new Map();

  for (let completed = 1; completed <= 30; completed += 1) {
    const questId = completed % 2 === 1 ? QUESTS.oreSupply.id : QUESTS.lumberSupply.id;
    luke = completeSupplyQuest(luke, questId);
    inventory = receiveMaterials(inventory, luke.expedition.report.loot);
    guild = guildAfterQuest(guild, luke.expedition.report).guild;

    if ([5, 15, 30].includes(completed)) rankAtCompletion.set(completed, guild.rankId);
  }

  assert.deepEqual([...rankAtCompletion], [[5, "bronze"], [15, "silver"], [30, "gold"]]);
  assert.deepEqual(inventory, { iron: 45, wood: 45 });
  assert.equal(guild.reputation, 60);
  assert.equal(guild.highestReputation, 60);
  assert.equal(luke.equipment.history.length, 30);
});
