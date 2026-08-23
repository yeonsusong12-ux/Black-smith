export const EXPEDITION_DURATION_HOURS = 6;

const FOREST_REPORT = Object.freeze({
  summary: "숲 가장자리에서 늑대 무리와 조우했습니다.",
  battles: 1,
  kills: Object.freeze({ wolf: 2 }),
  injuries: 0,
  loot: Object.freeze({ wolfFang: 1 })
});

function recordExpeditionResult(npc, expedition) {
  const report = {
    ...FOREST_REPORT,
    kills: { ...FOREST_REPORT.kills },
    loot: { ...FOREST_REPORT.loot }
  };
  const combatRecord = {
    type: "combat",
    location: expedition.destination,
    battles: report.battles,
    kills: { ...report.kills },
    injuries: report.injuries,
    description: "토마스가 늑대 2마리를 쓰러뜨렸습니다."
  };

  return {
    ...npc,
    equipment: {
      ...npc.equipment,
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
