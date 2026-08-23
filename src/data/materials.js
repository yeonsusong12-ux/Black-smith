export const MATERIALS = Object.freeze({
  iron: Object.freeze({
    id: "iron",
    name: "철",
    description: "무기의 날과 몸체를 만드는 단단한 금속",
    quantity: 3
  }),
  wood: Object.freeze({
    id: "wood",
    name: "나무",
    description: "무기의 손잡이를 만드는 질긴 목재",
    quantity: 2
  }),
  wolfFang: Object.freeze({
    id: "wolfFang",
    name: "늑대 송곳니",
    description: "숲의 늑대에게서 얻은 날카로운 송곳니",
    quantity: 0
  }),
  boarTusk: Object.freeze({
    id: "boarTusk",
    name: "멧돼지 엄니",
    description: "멧돼지의 돌진을 견뎌 낸 단단하고 굽은 엄니",
    quantity: 0
  }),
  goblinTrinket: Object.freeze({
    id: "goblinTrinket",
    name: "고블린 장식",
    description: "고블린 정찰병이 전리품을 표시하는 데 쓰던 작은 장식",
    quantity: 0
  }),
  blackEmber: Object.freeze({
    id: "blackEmber",
    name: "검은 불씨",
    description: "꺼진 듯 보여도 검은 빛을 머금은 정체불명의 불씨",
    quantity: 0
  })
});

export function receiveMaterials(inventory, loot = {}) {
  const nextInventory = { ...inventory };
  for (const [materialId, quantity] of Object.entries(loot)) {
    nextInventory[materialId] = (nextInventory[materialId] ?? 0) + Math.max(0, quantity);
  }
  return nextInventory;
}
