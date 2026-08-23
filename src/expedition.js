export const EXPEDITION_DURATION_HOURS = 6;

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

  return {
    returned,
    npc: { ...npc, expedition },
    message: returned
      ? `${npc.name}이(가) ${expedition.destination} 원정에서 돌아왔습니다.`
      : `${elapsedHours}시간이 지났습니다. ${npc.name}은(는) 아직 원정 중입니다.`
  };
}
