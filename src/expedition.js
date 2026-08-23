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
      expedition: { status: "away", destination }
    },
    message: `${npc.name}이(가) ${destination} 원정을 떠났습니다.`
  };
}
