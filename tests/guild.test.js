import test from "node:test";
import assert from "node:assert/strict";
import { guildAfterQuest, guildOverview, guildRankForReputation, INITIAL_GUILD_STATE, questReputationChange } from "../src/guild.js";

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

test("길드 현황은 현재 명성과 다음 승급까지 필요한 누적 최고 명성을 계산한다", () => {
  const overview = guildOverview({ reputation: 9, highestReputation: 10, rankId: "bronze" });

  assert.equal(overview.rank.name, "청동 길드");
  assert.equal(overview.reputation, 9);
  assert.equal(overview.highestReputation, 10);
  assert.equal(overview.nextRank.name, "은 길드");
  assert.equal(overview.reputationNeeded, 20);
});

test("금 길드는 다음 승급 조건 없이 최고 등급으로 표시된다", () => {
  const overview = guildOverview({ reputation: 58, highestReputation: 60, rankId: "gold" });

  assert.equal(overview.rank.name, "금 길드");
  assert.equal(overview.nextRank, null);
  assert.equal(overview.reputationNeeded, 0);
});
