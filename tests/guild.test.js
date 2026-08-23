import test from "node:test";
import assert from "node:assert/strict";
import { guildAfterQuest, guildRankForReputation, INITIAL_GUILD_STATE, questReputationChange } from "../src/guild.js";

test("보상을 획득한 의뢰 성공은 길드 명성을 올린다", () => {
  const result = guildAfterQuest(INITIAL_GUILD_STATE, { loot: { wood: 3 } });

  assert.equal(result.reputationChange, 2);
  assert.deepEqual(result.guild, { reputation: 2, highestReputation: 2, rankId: "apprentice" });
});

test("보상 없이 실패하거나 장비를 분실한 의뢰는 길드 명성을 내린다", () => {
  assert.equal(questReputationChange({ loot: {}, event: "escaped" }), -1);
  assert.equal(questReputationChange({ loot: { wolfFang: 1 }, event: "lost" }), -1);
  assert.deepEqual(guildAfterQuest({ reputation: 3 }, { loot: {} }), {
    guild: { reputation: 2, highestReputation: 3, rankId: "apprentice" },
    reputationChange: -1
  });
});

test("길드 명성은 0 아래로 내려가지 않고 장비 회수 원정에는 변하지 않는다", () => {
  assert.equal(guildAfterQuest({ reputation: 0 }, { loot: {} }).guild.reputation, 0);
  assert.deepEqual(guildAfterQuest({ reputation: 4 }, { event: "recovered", loot: {} }), {
    guild: { reputation: 4, highestReputation: 4, rankId: "apprentice" },
    reputationChange: 0
  });
});

test("누적 최고 명성이 10, 30, 60에 도달하면 청동, 은, 금 길드로 승급한다", () => {
  assert.equal(guildRankForReputation(0).id, "apprentice");
  assert.equal(guildRankForReputation(9).id, "apprentice");
  assert.equal(guildRankForReputation(10).id, "bronze");
  assert.equal(guildRankForReputation(30).id, "silver");
  assert.equal(guildRankForReputation(60).id, "gold");
  assert.equal(guildRankForReputation(999).id, "gold");
});

test("명성이 감소해도 달성한 최고 등급은 강등되지 않는다", () => {
  const result = guildAfterQuest(
    { reputation: 10, highestReputation: 10, rankId: "bronze" },
    { loot: {}, event: "escaped" }
  );

  assert.deepEqual(result.guild, {
    reputation: 9,
    highestReputation: 10,
    rankId: "bronze"
  });
});
