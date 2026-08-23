export const EXPEDITION_DURATION_HOURS = 6;

const FOREST_REPORTS = Object.freeze({
  "iron-sword": Object.freeze({
    summary: "철검의 긴 사거리를 살려 늑대 무리를 정면으로 물리쳤습니다.",
    battles: 1,
    kills: Object.freeze({ wolf: 2 }),
    injuries: 0,
    durabilityLoss: 12,
    loot: Object.freeze({ wolfFang: 1 })
  }),
  "iron-dagger": Object.freeze({
    summary: "단검으로 빠르게 파고들어 늑대를 쓰러뜨렸지만 팔을 다쳤습니다.",
    battles: 1,
    kills: Object.freeze({ wolf: 1 }),
    injuries: 1,
    durabilityLoss: 20,
    loot: Object.freeze({ wolfFang: 1 })
  })
});

function recordExpeditionResult(npc, expedition) {
  const equipmentReport = FOREST_REPORTS[npc.equipment.id] ?? FOREST_REPORTS["iron-sword"];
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
  const combatRecord = {
    type: "combat",
    location: expedition.destination,
    battles: report.battles,
    kills: { ...report.kills },
    injuries: report.injuries,
    durabilityBefore,
    durabilityAfter,
    durabilityLoss: report.durabilityLoss,
    description: `${npc.name}가 ${npc.equipment.name}으로 늑대 ${report.kills.wolf}마리를 쓰러뜨렸습니다. 내구도 ${durabilityBefore} → ${durabilityAfter}.`
  };

  return {
    ...npc,
    equipment: {
      ...npc.equipment,
      durability: durabilityAfter,
      maxDurability,
      history: [...(npc.equipment.history ?? []), combatRecord]
    },
    expedition: { ...expedition, report }
  };
}

export function startExpedition(npc, destination = "숲") {
  if (!npc.equipment) {
    return {
      departed: false,
      npc,
      message: `${npc.name}에게 원정 장비가 필요합니다.`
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
      expedition: { status: "away", destination, elapsedHours: 0 }
    },
    message: `${npc.name}이(가) ${destination} 원정을 떠났습니다.`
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
