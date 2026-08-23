import test from "node:test";
import assert from "node:assert/strict";
import { advanceExpedition, EXPEDITION_DURATION_HOURS, startExpedition } from "../src/expedition.js";

const QUEST_CASES = Object.freeze({
  wolfSurvey: Object.freeze({
    sword: { kills: 2, injuries: 0, durabilityLoss: 10, reward: "wolfFang" },
    dagger: { kills: 1, injuries: 1, durabilityLoss: 20, reward: "wolfFang" },
    spear: { kills: 2, injuries: 0, durabilityLoss: 8, reward: "wolfFang" }
  }),
  boarTracking: Object.freeze({
    sword: { kills: 1, injuries: 1, durabilityLoss: 24, reward: "boarTusk" },
    dagger: { kills: 0, injuries: 2, durabilityLoss: 32, reward: null },
    spear: { kills: 1, injuries: 0, durabilityLoss: 10, reward: "boarTusk" }
  }),
  goblinScoutTracking: Object.freeze({
    sword: { kills: 0, injuries: 1, durabilityLoss: 18, reward: null },
    dagger: { kills: 1, injuries: 0, durabilityLoss: 8, reward: "goblinTrinket" },
    spear: { kills: 0, injuries: 2, durabilityLoss: 28, reward: null }
  })
});

const MONSTER_BY_QUEST = Object.freeze({
  wolfSurvey: "wolf",
  boarTracking: "boar",
  goblinScoutTracking: "goblin"
});

function completeWith(questId, weaponType) {
  const npc = {
    id: "balance-tester",
    name: "검증 모험가",
    trust: 0,
    equipment: {
      id: `test-${weaponType}`,
      name: `검증용 ${weaponType}`,
      weaponType,
      durability: 100,
      maxDurability: 100,
      history: []
    }
  };
  const departure = startExpedition(npc, "숲", questId);
  assert.equal(departure.departed, true);
  return advanceExpedition(departure.npc, EXPEDITION_DURATION_HOURS).npc.expedition.report;
}

test("첫 장 전투 의뢰의 모든 무기 조합에서 처치·부상·내구도·핵심 보상이 균형표와 일치한다", () => {
  for (const [questId, weaponCases] of Object.entries(QUEST_CASES)) {
    for (const [weaponType, expected] of Object.entries(weaponCases)) {
      const report = completeWith(questId, weaponType);
      assert.equal(report.kills[MONSTER_BY_QUEST[questId]], expected.kills, `${questId}/${weaponType} 처치`);
      assert.equal(report.injuries, expected.injuries, `${questId}/${weaponType} 부상`);
      assert.equal(report.durabilityLoss, expected.durabilityLoss, `${questId}/${weaponType} 내구도`);
      assert.equal(expected.reward ? report.loot[expected.reward] : undefined, expected.reward ? 1 : undefined, `${questId}/${weaponType} 핵심 보상`);
    }
  }
});

test("각 전투 의뢰의 추천 무기는 부상 없이 10 이하 내구도만 잃고 비추천 무기보다 뚜렷하게 안전하다", () => {
  const recommendedWeapons = { wolfSurvey: "spear", boarTracking: "spear", goblinScoutTracking: "dagger" };

  for (const [questId, recommendedWeapon] of Object.entries(recommendedWeapons)) {
    const recommended = QUEST_CASES[questId][recommendedWeapon];
    const alternatives = Object.entries(QUEST_CASES[questId]).filter(([weapon]) => weapon !== recommendedWeapon);
    assert.equal(recommended.injuries, 0);
    assert.ok(recommended.durabilityLoss <= 10);
    assert.ok(alternatives.every(([, result]) => result.durabilityLoss >= recommended.durabilityLoss + 2));
    assert.ok(alternatives.some(([, result]) => result.injuries > recommended.injuries));
  }
});
