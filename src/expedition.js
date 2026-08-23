import { weaponMatchup } from "./data/matchups.js";
import { trustAfterExpedition } from "./trust.js";

export const EXPEDITION_DURATION_HOURS = 6;

const WOLF_REPORTS = Object.freeze({
  sword: Object.freeze({
    summary: "철검의 긴 사거리를 살려 늑대 무리를 정면으로 물리쳤습니다.",
    battles: 1,
    kills: Object.freeze({ wolf: 2 }),
    injuries: 0,
    durabilityLoss: 10,
    loot: Object.freeze({ wolfFang: 1 })
  }),
  dagger: Object.freeze({
    summary: "단검으로 빠르게 파고들어 늑대를 쓰러뜨렸지만 팔을 다쳤습니다.",
    battles: 1,
    kills: Object.freeze({ wolf: 1 }),
    injuries: 1,
    durabilityLoss: 20,
    loot: Object.freeze({ wolfFang: 1 })
  }),
  spear: Object.freeze({
    summary: "사냥 창의 긴 자루로 늑대의 도약을 막아 내며 안전하게 무리를 물리쳤습니다.",
    battles: 1,
    kills: Object.freeze({ wolf: 2 }),
    injuries: 0,
    durabilityLoss: 8,
    loot: Object.freeze({ wolfFang: 1 })
  })
});

const BOAR_REPORTS = Object.freeze({
  sword: Object.freeze({
    summary: "철검으로 멧돼지의 돌진을 비껴 냈지만 충격으로 어깨를 다쳤습니다.",
    battles: 1,
    kills: Object.freeze({ boar: 1 }),
    injuries: 1,
    durabilityLoss: 24,
    loot: Object.freeze({ wood: 2, boarTusk: 1 })
  }),
  dagger: Object.freeze({
    summary: "단검으로 멧돼지의 돌진을 피하려다 옆구리를 크게 다치고 장비도 손상됐습니다.",
    battles: 1,
    kills: Object.freeze({ boar: 0 }),
    injuries: 2,
    durabilityLoss: 32,
    loot: Object.freeze({})
  }),
  spear: Object.freeze({
    summary: "사냥 창의 긴 자루로 멧돼지의 돌진을 막아 부상 없이 제압했습니다.",
    battles: 1,
    kills: Object.freeze({ boar: 1 }),
    injuries: 0,
    durabilityLoss: 10,
    loot: Object.freeze({ wood: 2, boarTusk: 1 })
  })
});

const GOBLIN_REPORTS = Object.freeze({
  sword: Object.freeze({
    summary: "철검으로 고블린 정찰병의 매복을 막았지만 재빠른 도주를 허용했습니다.",
    battles: 1,
    kills: Object.freeze({ goblin: 0 }),
    injuries: 1,
    durabilityLoss: 18,
    loot: Object.freeze({}),
    event: "escaped"
  }),
  dagger: Object.freeze({
    summary: "단검으로 매복을 역이용해 도주하던 고블린 정찰병을 따라잡고 검은 불씨를 회수했습니다.",
    battles: 1,
    kills: Object.freeze({ goblin: 1 }),
    injuries: 0,
    durabilityLoss: 8,
    loot: Object.freeze({ wood: 2, goblinTrinket: 1, blackEmber: 1 }),
    storyClue: "검은 불씨에는 숲 너머 폐광의 문양이 새겨져 있습니다. 다음 이야기는 폐광으로 이어집니다.",
    event: "ambush-foiled"
  }),
  spear: Object.freeze({
    summary: "사냥 창을 돌리기 어려운 매복에 걸려 부상당하고 고블린 정찰병의 도주를 허용했습니다.",
    battles: 1,
    kills: Object.freeze({ goblin: 0 }),
    injuries: 2,
    durabilityLoss: 28,
    loot: Object.freeze({}),
    event: "escaped"
  })
});

const WEAPON_TYPES_BY_ID = Object.freeze({
  "iron-sword": "sword",
  "fang-sword": "sword",
  "tusk-spear": "spear",
  "trinket-dagger": "dagger",
  "iron-dagger": "dagger",
  "hunting-spear": "spear"
});

const LUMBER_REPORT = Object.freeze({
  summary: "숲 가장자리에서 곧게 자란 나무를 골라 안전하게 벌목했습니다.",
  battles: 0,
  kills: Object.freeze({}),
  injuries: 0,
  durabilityLoss: 4,
  loot: Object.freeze({ wood: 3 }),
  event: "lumber-supplied"
});

const ORE_REPORT = Object.freeze({
  summary: "숲길의 오래된 채굴장에서 철 광석을 수레에 싣고 안전하게 운반했습니다.",
  battles: 0,
  kills: Object.freeze({}),
  injuries: 0,
  durabilityLoss: 4,
  loot: Object.freeze({ iron: 3 }),
  event: "ore-supplied"
});

const EMERGENCY_SUPPLY_REPORT = Object.freeze({
  summary: "전투를 피해 대장간 근처의 폐자재에서 철과 나무를 긴급 회수했습니다.",
  battles: 0,
  kills: Object.freeze({}),
  injuries: 0,
  durabilityLoss: 0,
  durabilityAfter: 0,
  maxDurability: 0,
  loot: Object.freeze({ iron: 2, wood: 2 }),
  event: "emergency-supplied"
});

const SUPPLY_REPORTS = Object.freeze({
  emergencySupply: EMERGENCY_SUPPLY_REPORT,
  lumberSupply: LUMBER_REPORT,
  oreSupply: ORE_REPORT
});

const WEAPON_NAMES = Object.freeze({ sword: "검", dagger: "단검", spear: "창" });

function combatReports(questId) {
  return questId === "boarTracking"
    ? BOAR_REPORTS
    : questId === "goblinScoutTracking" ? GOBLIN_REPORTS : WOLF_REPORTS;
}

function totalKills(report) {
  return Object.values(report.kills ?? {}).reduce((total, quantity) => total + quantity, 0);
}

export function expeditionPreview(questId) {
  const supplyReport = SUPPLY_REPORTS[questId];
  if (questId === "emergencySupply") {
    return { recommendedWeapon: "장비 불필요", expectedRisk: "전투 없음", durabilityLoss: 0 };
  }
  if (supplyReport) {
    return { recommendedWeapon: "무기 종류 무관", expectedRisk: "부상 없음", durabilityLoss: supplyReport.durabilityLoss };
  }

  const reports = combatReports(questId);
  const [weaponType, report] = Object.entries(reports).sort(([, left], [, right]) =>
    left.injuries - right.injuries || left.durabilityLoss - right.durabilityLoss
  )[0];

  return {
    recommendedWeapon: WEAPON_NAMES[weaponType],
    expectedRisk: report.injuries > 0 ? `부상 ${report.injuries}회 예상` : "부상 없음",
    durabilityLoss: report.durabilityLoss
  };
}

export function expeditionWeaponComparison(questId, usedWeaponType) {
  if (SUPPLY_REPORTS[questId] || !WEAPON_NAMES[usedWeaponType]) return null;

  const reports = combatReports(questId);
  const usedReport = reports[usedWeaponType];
  if (!usedReport) return null;

  const [alternativeWeaponType, alternativeReport] = Object.entries(reports)
    .filter(([weaponType]) => weaponType !== usedWeaponType)
    .sort(([, left], [, right]) =>
      left.injuries - right.injuries
      || totalKills(right) - totalKills(left)
      || left.durabilityLoss - right.durabilityLoss
    )[0];

  return {
    usedWeapon: WEAPON_NAMES[usedWeaponType],
    alternativeWeapon: WEAPON_NAMES[alternativeWeaponType],
    used: { kills: totalKills(usedReport), injuries: usedReport.injuries, durabilityLoss: usedReport.durabilityLoss },
    alternative: {
      kills: totalKills(alternativeReport),
      injuries: alternativeReport.injuries,
      durabilityLoss: alternativeReport.durabilityLoss
    }
  };
}

function recordExpeditionResult(npc, expedition) {
  if (expedition.kind === "recovery") {
    const recoveredEquipment = npc.lostEquipment;
    const recoveredRecord = {
      type: "recovered",
      location: expedition.destination,
      description: `${npc.name}가 ${expedition.destination}에서 ${recoveredEquipment.name}을(를) 회수했습니다.`
    };
    const report = {
      summary: `지난 원정에서 잃어버린 ${recoveredEquipment.name}을(를) 숲에서 회수했습니다.`,
      battles: 0,
      kills: {},
      injuries: 0,
      durabilityLoss: 0,
      durabilityAfter: recoveredEquipment.durability ?? recoveredEquipment.maxDurability ?? 100,
      maxDurability: recoveredEquipment.maxDurability ?? 100,
      loot: {},
      event: "recovered"
    };

    const trustResult = trustAfterExpedition(npc, report);
    report.trustChange = trustResult.trustChange;
    return {
      ...trustResult.npc,
      equipment: {
        ...recoveredEquipment,
        history: [...(recoveredEquipment.history ?? []), recoveredRecord]
      },
      lostEquipment: null,
      expedition: { ...expedition, report }
    };
  }

  if (expedition.questId === "emergencySupply" && !npc.equipment) {
    const report = {
      ...EMERGENCY_SUPPLY_REPORT,
      kills: {},
      loot: { ...EMERGENCY_SUPPLY_REPORT.loot }
    };
    const trustResult = trustAfterExpedition(npc, report);
    report.trustChange = trustResult.trustChange;
    return { ...trustResult.npc, expedition: { ...expedition, report } };
  }

  const weaponType = npc.equipment.weaponType ?? WEAPON_TYPES_BY_ID[npc.equipment.id] ?? "sword";
  const supplyReport = SUPPLY_REPORTS[expedition.questId];
  const isSupplyQuest = Boolean(supplyReport);
  const monsterId = expedition.questId === "boarTracking"
    ? "boar"
    : expedition.questId === "goblinScoutTracking" ? "goblin" : "wolf";
  const monsterName = monsterId === "boar" ? "멧돼지" : monsterId === "goblin" ? "고블린 정찰병" : "늑대";
  const reports = monsterId === "boar" ? BOAR_REPORTS : monsterId === "goblin" ? GOBLIN_REPORTS : WOLF_REPORTS;
  const matchup = weaponMatchup(npc.id, monsterId, weaponType);
  const equipmentReport = supplyReport ?? reports[weaponType] ?? reports.sword;
  const durabilityBefore = npc.equipment.durability ?? npc.equipment.maxDurability ?? 100;
  const maxDurability = npc.equipment.maxDurability ?? 100;
  const durabilityAfter = Math.max(0, durabilityBefore - equipmentReport.durabilityLoss);
  const report = {
    ...equipmentReport,
    kills: { ...equipmentReport.kills },
    loot: { ...equipmentReport.loot },
    durabilityLoss: durabilityBefore - durabilityAfter,
    durabilityAfter,
    maxDurability
  };
  if (equipmentReport.event) report.event = equipmentReport.event;
  if (!isSupplyQuest) report.matchup = matchup;
  const trustResult = trustAfterExpedition(npc, report);
  report.trustChange = trustResult.trustChange;
  const combatRecord = {
    type: isSupplyQuest ? "supply" : "combat",
    location: expedition.destination,
    battles: report.battles,
    kills: { ...report.kills },
    injuries: report.injuries,
    durabilityBefore,
    durabilityAfter,
    durabilityLoss: report.durabilityLoss,
    description: isSupplyQuest
      ? `${npc.name}가 ${npc.equipment.name}을(를) 지니고 ${expedition.questId === "oreSupply" ? "광석 운송" : "벌목"}을 마쳤습니다. 내구도 ${durabilityBefore} → ${durabilityAfter}.`
      : monsterId !== "wolf"
      ? `${npc.name}가 ${npc.equipment.name}으로 ${monsterName} ${report.kills[monsterId]}마리를 쓰러뜨렸습니다. 부상 ${report.injuries}회, 내구도 ${durabilityBefore} → ${durabilityAfter}.`
      : `${npc.name}가 ${npc.equipment.name}으로 ${monsterName} ${report.kills[monsterId]}마리를 쓰러뜨렸습니다. 내구도 ${durabilityBefore} → ${durabilityAfter}.`
  };
  const previousExpeditions = (npc.equipment.history ?? []).filter(({ type }) => type === "combat").length;

  if (!isSupplyQuest && previousExpeditions >= 1) {
    const lostRecord = {
      type: "lost",
      location: expedition.destination,
      description: `${npc.name}가 후퇴하는 중 ${npc.equipment.name}을(를) 숲에 잃어버렸습니다.`
    };
    const lostEquipment = {
      ...npc.equipment,
      durability: durabilityAfter,
      maxDurability,
      history: [...(npc.equipment.history ?? []), combatRecord, lostRecord]
    };

    return {
      ...trustResult.npc,
      equipment: null,
      lostEquipment,
      expedition: {
        ...expedition,
        report: {
          ...report,
          summary: `${report.summary} 하지만 후퇴하는 중 ${npc.equipment.name}을(를) 숲에 잃어버렸습니다.`,
          event: "lost"
        }
      }
    };
  }

  return {
    ...trustResult.npc,
    equipment: {
      ...npc.equipment,
      durability: durabilityAfter,
      maxDurability,
      history: [...(npc.equipment.history ?? []), combatRecord]
    },
    expedition: { ...expedition, report }
  };
}

export function startExpedition(npc, destination = "숲", questId = npc.questId, { requiresEquipment = true } = {}) {
  if (requiresEquipment && !npc.equipment && !npc.lostEquipment) {
    return {
      departed: false,
      npc,
      message: `${npc.name}에게 원정 장비가 필요합니다.`
    };
  }

  const equipmentDurability = npc.equipment?.durability ?? npc.equipment?.maxDurability ?? 100;
  if (requiresEquipment && npc.equipment && equipmentDurability <= 0) {
    return {
      departed: false,
      npc,
      message: `${npc.name}의 ${npc.equipment.name}은(는) 내구도가 0이라 원정에 사용할 수 없습니다. 작업대에서 먼저 수리하세요.`
    };
  }

  if (npc.expedition?.status === "away") {
    return {
      departed: false,
      npc,
      message: `${npc.name}은(는) 이미 원정 중입니다.`
    };
  }

  return {
    departed: true,
    npc: {
      ...npc,
      expedition: {
        status: "away",
        destination,
        elapsedHours: 0,
        ...(questId ? { questId } : {}),
        ...(npc.lostEquipment ? { kind: "recovery" } : {})
      }
    },
    message: npc.lostEquipment
      ? `${npc.name}이(가) ${npc.lostEquipment.name} 회수 원정을 떠났습니다.`
      : `${npc.name}이(가) ${destination} 원정을 떠났습니다.`
  };
}

export function advanceExpedition(npc, hours = 1) {
  if (npc.expedition?.status !== "away") {
    return {
      returned: false,
      npc,
      message: "현재 원정 중인 모험가가 없습니다."
    };
  }

  const elapsedHours = Math.min(
    EXPEDITION_DURATION_HOURS,
    (npc.expedition.elapsedHours ?? 0) + Math.max(0, hours)
  );
  const returned = elapsedHours >= EXPEDITION_DURATION_HOURS;
  const expedition = {
    ...npc.expedition,
    status: returned ? "returned" : "away",
    elapsedHours
  };

  const nextNpc = returned
    ? recordExpeditionResult(npc, expedition)
    : { ...npc, expedition };

  return {
    returned,
    npc: nextNpc,
    message: returned
      ? `${npc.name}이(가) ${expedition.destination} 원정에서 돌아왔습니다.`
      : `${elapsedHours}시간이 지났습니다. ${npc.name}은(는) 아직 원정 중입니다.`
  };
}
