import test from "node:test";
import assert from "node:assert/strict";
import { advanceExpedition, expeditionPreview, expeditionWeaponComparison, EXPEDITION_DURATION_HOURS, startExpedition } from "../src/expedition.js";

test("의뢰 선택 전에 추천 무기와 예상 위험 및 내구도 손실을 계산한다", () => {
  assert.deepEqual(expeditionPreview("wolfSurvey"), {
    recommendedWeapon: "창", expectedRisk: "부상 없음", durabilityLoss: 8
  });
  assert.deepEqual(expeditionPreview("boarTracking"), {
    recommendedWeapon: "창", expectedRisk: "부상 없음", durabilityLoss: 10
  });
  assert.deepEqual(expeditionPreview("goblinScoutTracking"), {
    recommendedWeapon: "단검", expectedRisk: "부상 없음", durabilityLoss: 8
  });
});

test("보급 의뢰는 장비 필요 여부와 고정 내구도 손실을 미리 보여준다", () => {
  assert.deepEqual(expeditionPreview("lumberSupply"), {
    recommendedWeapon: "무기 종류 무관", expectedRisk: "부상 없음", durabilityLoss: 4
  });
  assert.deepEqual(expeditionPreview("emergencySupply"), {
    recommendedWeapon: "장비 불필요", expectedRisk: "전투 없음", durabilityLoss: 0
  });
});

test("원정 결과에서 사용한 무기와 다른 최적 무기의 예상 결과를 비교한다", () => {
  assert.deepEqual(expeditionWeaponComparison("boarTracking", "sword"), {
    usedWeapon: "검",
    alternativeWeapon: "창",
    used: { kills: 1, injuries: 1, durabilityLoss: 24 },
    alternative: { kills: 1, injuries: 0, durabilityLoss: 10 }
  });
  assert.deepEqual(expeditionWeaponComparison("goblinScoutTracking", "spear"), {
    usedWeapon: "창",
    alternativeWeapon: "단검",
    used: { kills: 0, injuries: 2, durabilityLoss: 28 },
    alternative: { kills: 1, injuries: 0, durabilityLoss: 8 }
  });
  assert.equal(expeditionWeaponComparison("lumberSupply", "spear"), null);
});

test("장비를 받은 토마스가 숲 원정을 떠난다", () => {
  const thomas = {
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검" }
  };

  const result = startExpedition(thomas);

  assert.equal(result.departed, true);
  assert.deepEqual(result.npc.expedition, { status: "away", destination: "숲", elapsedHours: 0 });
  assert.equal(result.npc.equipment.name, "철검");
  assert.equal(result.message, "토마스이(가) 숲 원정을 떠났습니다.");
  assert.equal(thomas.expedition, undefined);
});

test("내구도가 0인 장비로는 원정을 떠날 수 없고 수리 방법을 안내한다", () => {
  const thomas = {
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검", durability: 0, maxDurability: 100 }
  };

  const result = startExpedition(thomas);

  assert.equal(result.departed, false);
  assert.equal(result.npc, thomas);
  assert.equal(thomas.expedition, undefined);
  assert.match(result.message, /철검.*내구도가 0.*원정.*사용할 수 없습니다.*작업대.*수리/);
});

test("장비가 필요 없는 긴급 보급은 보유 장비의 내구도가 0이어도 출발한다", () => {
  const result = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검", durability: 0, maxDurability: 100 }
  }, "숲", "emergencySupply", { requiresEquipment: false });

  assert.equal(result.departed, true);
});

test("원정 시간을 진행하면 토마스가 6시간 뒤 장비를 지닌 채 귀환한다", () => {
  const departed = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검" }
  }).npc;

  const exploring = advanceExpedition(departed, 2);
  const returned = advanceExpedition(exploring.npc, 4);

  assert.equal(exploring.returned, false);
  assert.equal(exploring.npc.expedition.elapsedHours, 2);
  assert.equal(returned.returned, true);
  assert.equal(returned.npc.expedition.status, "returned");
  assert.equal(returned.npc.expedition.elapsedHours, EXPEDITION_DURATION_HOURS);
  assert.equal(returned.npc.equipment.name, "철검");
  assert.equal(returned.message, "토마스이(가) 숲 원정에서 돌아왔습니다.");
});

test("귀환 시 원정 결과를 만들고 철검에 전투 기록을 보존한다", () => {
  const departed = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: {
      id: "iron-sword",
      name: "철검",
      history: [{ type: "crafted", description: "대장간에서 제작했습니다." }]
    }
  }).npc;

  const returned = advanceExpedition(departed, EXPEDITION_DURATION_HOURS);

  assert.deepEqual(returned.npc.expedition.report, {
    summary: "철검의 긴 사거리를 살려 늑대 무리를 정면으로 물리쳤습니다.",
    battles: 1,
    kills: { wolf: 2 },
    injuries: 0,
    loot: { wolfFang: 1 },
    durabilityLoss: 10,
    durabilityAfter: 90,
    maxDurability: 100,
    matchup: {
      npcId: "thomas",
      monsterId: "wolf",
      weaponType: "sword",
      monsterModifier: 0,
      npcModifier: 1,
      score: 1,
      grade: "good",
      reason: "검은 늑대의 빠른 도약에 특별한 이점도 약점도 없었습니다. 토마스가 익숙한 검이라 제 성능을 냈습니다."
    },
    trustChange: 2
  });
  assert.equal(returned.npc.equipment.history.length, 2);
  assert.deepEqual(returned.npc.equipment.history[1], {
    type: "combat",
    location: "숲",
    battles: 1,
    kills: { wolf: 2 },
    injuries: 0,
    durabilityBefore: 100,
    durabilityAfter: 90,
    durabilityLoss: 10,
    description: "토마스가 철검으로 늑대 2마리를 쓰러뜨렸습니다. 내구도 100 → 90."
  });
  assert.equal(returned.npc.equipment.durability, 90);
  assert.equal(returned.npc.equipment.maxDurability, 100);
  assert.equal(returned.npc.trust, 2);
  assert.equal(returned.npc.expedition.report.trustChange, 2);
  assert.equal(departed.equipment.history.length, 1);
  assert.deepEqual(returned.npc.expedition.report.loot, { wolfFang: 1 });
});

test("단검을 선택하면 철검과 다른 원정 결과와 전투 기록을 만든다", () => {
  const departed = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-dagger", name: "단검" }
  }).npc;

  const returned = advanceExpedition(departed, EXPEDITION_DURATION_HOURS);

  assert.equal(returned.npc.expedition.report.kills.wolf, 1);
  assert.equal(returned.npc.expedition.report.injuries, 1);
  assert.deepEqual(returned.npc.expedition.report.loot, { wolfFang: 1 });
  assert.match(returned.npc.expedition.report.summary, /단검/);
  assert.equal(
    returned.npc.equipment.history[0].description,
    "토마스가 단검으로 늑대 1마리를 쓰러뜨렸습니다. 내구도 100 → 80."
  );
  assert.equal(returned.npc.equipment.durability, 80);
});

test("사냥 창은 늑대의 도약에 유리해 검과 단검보다 내구도 손실이 적다", () => {
  const departed = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "hunting-spear", name: "사냥 창", weaponType: "spear" }
  }).npc;

  const returned = advanceExpedition(departed, EXPEDITION_DURATION_HOURS);

  assert.equal(returned.npc.expedition.report.kills.wolf, 2);
  assert.equal(returned.npc.expedition.report.injuries, 0);
  assert.equal(returned.npc.expedition.report.durabilityLoss, 8);
  assert.equal(returned.npc.expedition.report.matchup.grade, "good");
  assert.match(returned.npc.expedition.report.summary, /사냥 창/);
});

test("멧돼지 추적 의뢰에서 창은 돌진 부상과 내구도 손실을 줄인다", () => {
  const swordNpc = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검", weaponType: "sword" }
  }, "숲", "boarTracking").npc;
  const spearNpc = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "hunting-spear", name: "사냥 창", weaponType: "spear" }
  }, "숲", "boarTracking").npc;

  const swordReturn = advanceExpedition(swordNpc, EXPEDITION_DURATION_HOURS).npc;
  const spearReturn = advanceExpedition(spearNpc, EXPEDITION_DURATION_HOURS).npc;

  assert.equal(swordReturn.expedition.questId, "boarTracking");
  assert.equal(swordReturn.expedition.report.kills.boar, 1);
  assert.equal(swordReturn.expedition.report.injuries, 1);
  assert.equal(swordReturn.expedition.report.durabilityLoss, 24);
  assert.equal(swordReturn.expedition.report.matchup.monsterId, "boar");
  assert.deepEqual(swordReturn.expedition.report.loot, { wood: 2, boarTusk: 1 });
  assert.equal(spearReturn.expedition.report.injuries, 0);
  assert.equal(spearReturn.expedition.report.durabilityLoss, 10);
  assert.deepEqual(spearReturn.expedition.report.loot, { wood: 2, boarTusk: 1 });
  assert.match(spearReturn.expedition.report.summary, /돌진을 막아/);
  assert.match(spearReturn.expedition.report.matchup.reason, /긴 자루.*멧돼지의 돌진/);
  assert.match(spearReturn.equipment.history[0].description, /멧돼지 1마리.*부상 0회.*100 → 90/);
});

test("고블린 정찰병 추적에서 단검은 매복을 깨고 도주를 막는다", () => {
  const daggerNpc = startExpedition({
    id: "luke",
    name: "루크",
    equipment: { id: "iron-dagger", name: "단검", weaponType: "dagger" }
  }, "숲", "goblinScoutTracking").npc;
  const spearNpc = startExpedition({
    id: "luke",
    name: "루크",
    equipment: { id: "hunting-spear", name: "사냥 창", weaponType: "spear" }
  }, "숲", "goblinScoutTracking").npc;

  const daggerReturn = advanceExpedition(daggerNpc, EXPEDITION_DURATION_HOURS).npc;
  const spearReturn = advanceExpedition(spearNpc, EXPEDITION_DURATION_HOURS).npc;

  assert.equal(daggerReturn.expedition.report.matchup.monsterId, "goblin");
  assert.equal(daggerReturn.expedition.report.matchup.grade, "excellent");
  assert.equal(daggerReturn.expedition.report.event, "ambush-foiled");
  assert.equal(daggerReturn.expedition.report.kills.goblin, 1);
  assert.equal(daggerReturn.expedition.report.injuries, 0);
  assert.equal(daggerReturn.expedition.report.durabilityLoss, 8);
  assert.deepEqual(daggerReturn.expedition.report.loot, { wood: 2, goblinTrinket: 1, blackEmber: 1 });
  assert.match(daggerReturn.expedition.report.summary, /매복.*도주.*따라잡.*검은 불씨/);
  assert.match(daggerReturn.expedition.report.storyClue, /폐광.*다음 이야기/);
  assert.match(daggerReturn.expedition.report.matchup.reason, /좁은 매복 지형.*루크가 익숙한 단검/);
  assert.equal(spearReturn.expedition.report.event, "escaped");
  assert.equal(spearReturn.expedition.report.kills.goblin, 0);
  assert.equal(spearReturn.expedition.report.injuries, 2);
  assert.equal(spearReturn.expedition.report.durabilityLoss, 28);
  assert.equal(spearReturn.expedition.report.storyClue, undefined);
  assert.deepEqual(spearReturn.expedition.report.loot, {});
  assert.match(spearReturn.expedition.report.summary, /매복.*도주를 허용/);
  assert.match(spearReturn.equipment.history[0].description, /고블린 정찰병 0마리.*부상 2회.*100 → 72/);
});

test("반복 벌목 의뢰는 매번 나무를 보상하고 장비를 잃지 않는다", () => {
  let luke = {
    id: "luke",
    name: "루크",
    equipment: { id: "hunting-spear", name: "사냥 창", weaponType: "spear", history: [] }
  };

  for (let run = 0; run < 2; run += 1) {
    luke = startExpedition(luke, "숲", "lumberSupply").npc;
    luke = advanceExpedition(luke, EXPEDITION_DURATION_HOURS).npc;
    assert.equal(luke.expedition.report.event, "lumber-supplied");
    assert.deepEqual(luke.expedition.report.loot, { wood: 3 });
    assert.equal(luke.expedition.report.battles, 0);
    assert.equal(luke.lostEquipment, undefined);
    assert.equal(luke.equipment.id, "hunting-spear");
  }

  assert.equal(luke.equipment.history.length, 2);
  assert.equal(luke.equipment.durability, 92);
});

test("반복 광석 운송 의뢰는 매번 철을 보상하고 장비를 잃지 않는다", () => {
  let luke = {
    id: "luke",
    name: "루크",
    equipment: { id: "hunting-spear", name: "사냥 창", weaponType: "spear", history: [] }
  };

  for (let run = 0; run < 2; run += 1) {
    luke = startExpedition(luke, "숲", "oreSupply").npc;
    luke = advanceExpedition(luke, EXPEDITION_DURATION_HOURS).npc;
    assert.equal(luke.expedition.report.event, "ore-supplied");
    assert.deepEqual(luke.expedition.report.loot, { iron: 3 });
    assert.equal(luke.expedition.report.battles, 0);
    assert.equal(luke.lostEquipment, undefined);
    assert.equal(luke.equipment.id, "hunting-spear");
    assert.match(luke.equipment.history.at(-1).description, /광석 운송/);
  }

  assert.equal(luke.equipment.history.length, 2);
  assert.equal(luke.equipment.durability, 92);
});

test("긴급 보급 의뢰는 장비 없이 출발해 철과 나무를 함께 회수한다", () => {
  const thomas = { id: "thomas", name: "토마스", trust: 0, equipment: null };
  const departure = startExpedition(thomas, "숲", "emergencySupply", { requiresEquipment: false });

  assert.equal(departure.departed, true);
  const returned = advanceExpedition(departure.npc, EXPEDITION_DURATION_HOURS).npc;
  assert.equal(returned.equipment, null);
  assert.equal(returned.expedition.report.event, "emergency-supplied");
  assert.equal(returned.expedition.report.battles, 0);
  assert.deepEqual(returned.expedition.report.loot, { iron: 2, wood: 2 });
});

test("두 번째 원정에서 장비를 잃고 후속 원정에서 같은 장비를 회수한다", () => {
  const equipment = {
    id: "iron-sword",
    name: "철검",
    durability: 88,
    maxDurability: 100,
    history: [{ type: "combat", description: "첫 원정을 마쳤습니다." }]
  };
  const secondDeparture = startExpedition({ id: "thomas", name: "토마스", equipment }).npc;
  const lost = advanceExpedition(secondDeparture, EXPEDITION_DURATION_HOURS);

  assert.equal(lost.npc.equipment, null);
  assert.equal(lost.npc.lostEquipment.id, "iron-sword");
  assert.equal(lost.npc.expedition.report.event, "lost");
  assert.deepEqual(lost.npc.lostEquipment.history.slice(-2).map(({ type }) => type), ["combat", "lost"]);

  const recoveryDeparture = startExpedition(lost.npc);
  assert.equal(recoveryDeparture.departed, true);
  assert.equal(recoveryDeparture.npc.expedition.kind, "recovery");
  assert.match(recoveryDeparture.message, /철검 회수 원정/);

  const recovered = advanceExpedition(recoveryDeparture.npc, EXPEDITION_DURATION_HOURS);
  assert.equal(recovered.npc.lostEquipment, null);
  assert.equal(recovered.npc.equipment.id, "iron-sword");
  assert.equal(recovered.npc.expedition.report.event, "recovered");
  assert.equal(recovered.npc.equipment.history.at(-1).type, "recovered");
  assert.match(recovered.npc.equipment.history.at(-1).description, /회수/);
});

test("원정 내구도 감소는 0 아래로 내려가지 않고 실제 감소량을 기록한다", () => {
  const departed = startExpedition({
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검", durability: 5, maxDurability: 100 }
  }).npc;

  const returned = advanceExpedition(departed, EXPEDITION_DURATION_HOURS);

  assert.equal(returned.npc.equipment.durability, 0);
  assert.equal(returned.npc.expedition.report.durabilityLoss, 5);
  assert.equal(returned.npc.equipment.history[0].durabilityAfter, 0);
});

test("원정 중이 아니면 시간을 진행해도 상태를 바꾸지 않는다", () => {
  const thomas = { id: "thomas", name: "토마스" };
  const result = advanceExpedition(thomas, 2);

  assert.equal(result.returned, false);
  assert.equal(result.npc, thomas);
  assert.equal(result.message, "현재 원정 중인 모험가가 없습니다.");
});

test("장비가 없으면 원정을 떠나지 않는다", () => {
  const thomas = { id: "thomas", name: "토마스" };
  const result = startExpedition(thomas);

  assert.equal(result.departed, false);
  assert.equal(result.npc, thomas);
  assert.equal(result.message, "토마스에게 원정 장비가 필요합니다.");
});

test("이미 원정 중인 NPC는 다시 출발하지 않는다", () => {
  const thomas = {
    id: "thomas",
    name: "토마스",
    equipment: { id: "iron-sword", name: "철검" },
    expedition: { status: "away", destination: "숲" }
  };
  const result = startExpedition(thomas);

  assert.equal(result.departed, false);
  assert.equal(result.npc, thomas);
});
