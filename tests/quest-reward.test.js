import test from "node:test";
import assert from "node:assert/strict";
import { QUESTS } from "../src/data/quests.js";
import { INITIAL_GUILD_STATE } from "../src/guild.js";
import { initialQuestProgress } from "../src/quest.js";
import { claimQuestReport } from "../src/quest-reward.js";

test("같은 원정 보고서의 재료와 명성 보상은 한 번만 수령한다", () => {
  const initial = {
    quests: QUESTS,
    progress: initialQuestProgress(QUESTS),
    questId: "lumberSupply",
    inventory: { iron: 0, wood: 0 },
    guild: { ...INITIAL_GUILD_STATE },
    report: { event: "lumber-supplied", loot: { wood: 3 } },
    claimedAt: "2026-08-24T09:00:00.000Z"
  };

  const first = claimQuestReport(initial);
  const second = claimQuestReport({
    ...initial,
    progress: first.progress,
    inventory: first.inventory,
    guild: first.guild,
    report: first.report
  });

  assert.equal(first.claimed, true);
  assert.equal(first.report.rewardsClaimed, true);
  assert.equal(first.inventory.wood, 3);
  assert.equal(first.guild.reputation, 2);
  assert.equal(first.progress.lumberSupply.completedCount, 1);
  assert.deepEqual(first.guild.activityLog, [{
    questId: "lumberSupply",
    questTitle: "대장간 땔감 벌목",
    completedAt: "2026-08-24T09:00:00.000Z",
    materials: { wood: 3 },
    reputationChange: 2
  }]);
  assert.equal(second.claimed, false);
  assert.equal(second.inventory.wood, 3);
  assert.equal(second.guild.reputation, 2);
  assert.equal(second.progress.lumberSupply.completedCount, 1);
  assert.equal(second.guild.activityLog.length, 1);
});

test("보상 수령 표시가 없는 다른 보고서는 각각 한 번씩 처리한다", () => {
  const base = {
    quests: QUESTS,
    progress: initialQuestProgress(QUESTS),
    questId: "oreSupply",
    inventory: { iron: 0, wood: 0 },
    guild: { ...INITIAL_GUILD_STATE }
  };
  const first = claimQuestReport({ ...base, report: { event: "ore-supplied", loot: { iron: 3 } } });
  const next = claimQuestReport({
    ...base,
    progress: first.progress,
    inventory: first.inventory,
    guild: first.guild,
    report: { event: "ore-supplied", loot: { iron: 3 } }
  });

  assert.equal(next.inventory.iron, 6);
  assert.equal(next.guild.reputation, 4);
  assert.equal(next.progress.oreSupply.completedCount, 2);
  assert.deepEqual(next.guild.activityLog.map((entry) => entry.questId), ["oreSupply", "oreSupply"]);
});

test("이야기 의뢰 보상은 반복 의뢰 길드 활동 로그에 추가하지 않는다", () => {
  const result = claimQuestReport({
    quests: QUESTS,
    progress: initialQuestProgress(QUESTS),
    questId: "wolfSurvey",
    inventory: { wolfFang: 0 },
    guild: { ...INITIAL_GUILD_STATE },
    report: { event: "returned", loot: { wolfFang: 1 } },
    claimedAt: "2026-08-24T10:00:00.000Z"
  });

  assert.deepEqual(result.guild.activityLog, []);
});
