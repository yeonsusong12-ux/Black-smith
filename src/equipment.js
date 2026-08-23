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
