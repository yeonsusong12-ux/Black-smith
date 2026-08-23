import test from "node:test";
import assert from "node:assert/strict";
import { guildAfterQuest, INITIAL_GUILD_STATE, questReputationChange } from "../src/guild.js";

test("보상을 획득한 의뢰 성공은 길드 명성을 올린다", () => {
  const result = guildAfterQuest(INITIAL_GUILD_STATE, { loot: { wood: 3 } });

  assert.equal(result.reputationChange, 2);
  assert.deepEqual(result.guild, { reputation: 2 });
});

test("보상 없이 실패하거나 장비를 분실한 의뢰는 길드 명성을 내린다", () => {
  assert.equal(questReputationChange({ loot: {}, event: "escaped" }), -1);
  assert.equal(questReputationChange({ loot: { wolfFang: 1 }, event: "lost" }), -1);
  assert.deepEqual(guildAfterQuest({ reputation: 3 }, { loot: {} }), {
    guild: { reputation: 2 },
    reputationChange: -1
  });
});

test("길드 명성은 0 아래로 내려가지 않고 장비 회수 원정에는 변하지 않는다", () => {
  assert.equal(guildAfterQuest({ reputation: 0 }, { loot: {} }).guild.reputation, 0);
  assert.deepEqual(guildAfterQuest({ reputation: 4 }, { event: "recovered", loot: {} }), {
    guild: { reputation: 4 },
    reputationChange: 0
  });
});
