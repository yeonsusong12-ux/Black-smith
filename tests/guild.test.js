import test from "node:test";
import assert from "node:assert/strict";
import { GUILD_RANKS } from "../src/data/guild-ranks.js";
import { GUILD_REPUTATION_REWARDS } from "../src/data/guild-reputation-rewards.js";
import { guildAfterQuest, guildOverview, guildRankForReputation, guildRecord, INITIAL_GUILD_STATE, questReputationChange } from "../src/guild.js";

test("길드 명성 보상표는 성공, 부분 성공, 실패, 장비 분실 결과를 데이터로 제공한다", () => {
  assert.deepEqual(GUILD_REPUTATION_REWARDS, {
    success: 2,
    partialSuccess: 1,
    failure: -1,
    equipmentLost: -1
  });
});

test("보상을 획득한 의뢰 성공은 길드 명성을 올린다", () => {
  const result = guildAfterQuest(INITIAL_GUILD_STATE, { loot: { wood: 3 } });

  assert.equal(result.reputationChange, 2);
  assert.equal(result.guild.reputation, 2);
  assert.deepEqual(result.guild.record, { completedQuests: 1, successfulQuests: 1, cumulativeReputation: 2, highestRankId: "apprentice" });
});

test("보상 없이 실패하거나 장비를 분실한 의뢰는 길드 명성을 내린다", () => {
  assert.equal(questReputationChange({ loot: {}, event: "escaped" }), -1);
  assert.equal(questReputationChange({ loot: { wolfFang: 1 }, event: "lost" }), -1);
  const result = guildAfterQuest({ reputation: 3 }, { loot: {} });
  assert.equal(result.reputationChange, -1);
  assert.equal(result.guild.reputation, 2);
  assert.deepEqual(result.guild.record, { completedQuests: 1, successfulQuests: 0, cumulativeReputation: 0, highestRankId: "apprentice" });
});

test("보상을 얻었지만 부상당한 부분 성공은 명성 1을 얻는다", () => {
  assert.equal(questReputationChange({ loot: { wolfFang: 1 }, injuries: 1 }), 1);
});

test("길드 명성은 0 아래로 내려가지 않고 장비 회수 원정에는 변하지 않는다", () => {
  assert.equal(guildAfterQuest({ reputation: 0 }, { loot: {} }).guild.reputation, 0);
  const recovery = guildAfterQuest({ reputation: 4 }, { event: "recovered", loot: {} });
  assert.equal(recovery.reputationChange, 0);
  assert.equal(recovery.guild.record.completedQuests, 0);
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

  assert.equal(result.guild.reputation, 9);
  assert.equal(result.guild.highestReputation, 10);
  assert.equal(result.guild.rankId, "bronze");
});

test("길드 기록은 완료 수, 성공률, 누적 명성, 최고 등급을 보존한다", () => {
  const first = guildAfterQuest(INITIAL_GUILD_STATE, { loot: { wood: 3 } }).guild;
  const second = guildAfterQuest(first, { loot: { wood: 3 }, injuries: 1 }).guild;
  const third = guildAfterQuest(second, { loot: {}, event: "escaped" }).guild;
  const promoted = { ...third, rankId: "bronze", highestReputation: 10, record: { ...third.record, highestRankId: "bronze" } };

  assert.deepEqual(guildRecord(promoted), {
    completedQuests: 3,
    successfulQuests: 2,
    successRate: 67,
    cumulativeReputation: 3,
    highestRank: GUILD_RANKS[1]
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
