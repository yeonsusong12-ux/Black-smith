export function giveEquipment(item, npc) {
  if (!item) {
    return {
      given: false,
      item: null,
      npc,
      message: "지급할 장비가 없습니다."
    };
  }

  if (npc.equipment) {
    return {
      given: false,
      item,
      npc,
      message: `${npc.name}은(는) 이미 장비를 보유하고 있습니다.`
    };
  }

  return {
    given: true,
    item: null,
    npc: { ...npc, equipment: { ...item } },
    message: `${npc.name}에게 ${item.name}을(를) 지급했습니다.`
  };
}

export function equipmentRecord(item, userName = "사용자 없음") {
  if (!item) return null;

  const history = item.history ?? [];
  const expeditions = history.filter((record) => record.type === "combat");
  const kills = expeditions.reduce(
    (total, record) => total + Object.values(record.kills ?? {}).reduce((sum, count) => sum + count, 0),
    0
  );
  const trait = item.hiddenTrait?.discovered ? item.hiddenTrait : null;

  return {
    name: item.name,
    userName,
    expeditionCount: expeditions.length,
    kills,
    trait,
    history
  };
}
