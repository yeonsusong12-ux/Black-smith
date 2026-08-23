export const RECIPES = Object.freeze({
  ironSword: Object.freeze({
    id: "iron-sword",
    name: "철검",
    description: "철로 벼린 날에 나무 손잡이를 단 기본 검",
    weaponType: "sword",
    costs: Object.freeze({ iron: 2, wood: 1 })
  }),
  ironDagger: Object.freeze({
    id: "iron-dagger",
    name: "단검",
    description: "가볍고 빠르게 휘두를 수 있는 짧은 철제 칼",
    weaponType: "dagger",
    costs: Object.freeze({ iron: 1, wood: 1 })
  }),
  huntingSpear: Object.freeze({
    id: "hunting-spear",
    name: "사냥 창",
    description: "긴 나무 자루 끝에 철제 창날을 단 야수 사냥용 창",
    weaponType: "spear",
    costs: Object.freeze({ iron: 1, wood: 2 })
  }),
  fangSword: Object.freeze({
    id: "fang-sword",
    name: "송곳니 검",
    description: "늑대 송곳니를 날에 덧대어 만든 거친 검",
    weaponType: "sword",
    costs: Object.freeze({ iron: 1, wood: 1, wolfFang: 1 }),
    hiddenTraitId: "wolf-instinct"
  }),
  tuskSpear: Object.freeze({
    id: "tusk-spear",
    name: "엄니 창",
    description: "멧돼지 엄니를 창날 받침에 덧대 충격을 흘려보내는 창",
    weaponType: "spear",
    costs: Object.freeze({ iron: 1, wood: 1, boarTusk: 1 }),
    hiddenTraitId: "charge-guard"
  }),
  trinketDagger: Object.freeze({
    id: "trinket-dagger",
    name: "장식 단검",
    description: "고블린 장식을 손잡이에 달아 전리품의 흔적을 좇는 단검",
    weaponType: "dagger",
    costs: Object.freeze({ iron: 1, wood: 1, goblinTrinket: 1 }),
    hiddenTraitId: "loot-sense"
  })
});
