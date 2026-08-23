export const QUESTS = Object.freeze({
  emergencySupply: Object.freeze({
    id: "emergencySupply",
    requiredGuildRank: "apprentice",
    npcId: "thomas",
    title: "긴급 대장간 보급",
    type: "repeatable",
    purpose: "비어 버린 자재함을 채우기 위해 숲 가장자리의 폐자재를 회수한다.",
    repeatable: true,
    requiresEquipment: false,
    availability: "emptyCoreMaterials",
    risk: Object.freeze({
      level: "매우 낮음",
      description: "전투를 피하고 대장간 근처의 버려진 자재만 회수한다."
    }),
    reward: Object.freeze({
      materials: Object.freeze({ iron: 2, wood: 2 }),
      description: "철 2개, 나무 2개 · 철과 나무가 모두 없을 때 가능"
    })
  }),
  lumberSupply: Object.freeze({
    id: "lumberSupply",
    requiredGuildRank: "apprentice",
    npcId: "luke",
    title: "대장간 땔감 벌목",
    type: "repeatable",
    purpose: "숲 가장자리에서 대장간에 쓸 나무를 베어 운반한다.",
    repeatable: true,
    risk: Object.freeze({
      level: "낮음",
      description: "숲 가장자리의 작은 짐승을 경계하면 된다."
    }),
    reward: Object.freeze({
      materials: Object.freeze({ wood: 3 }),
      description: "나무 3개 · 반복 가능"
    })
  }),
  oreSupply: Object.freeze({
    id: "oreSupply",
    requiredGuildRank: "apprentice",
    npcId: "luke",
    title: "대장간 광석 운송",
    type: "repeatable",
    purpose: "숲길의 오래된 채굴장에서 대장간에 쓸 철 광석을 운반한다.",
    repeatable: true,
    risk: Object.freeze({
      level: "낮음",
      description: "무거운 광석 수레를 끌며 숲길의 작은 짐승을 경계하면 된다."
    }),
    reward: Object.freeze({
      materials: Object.freeze({ iron: 3 }),
      description: "철 3개 · 반복 가능"
    })
  }),
  wolfSurvey: Object.freeze({
    id: "wolfSurvey",
    requiredGuildRank: "apprentice",
    npcId: "thomas",
    title: "늘어난 늑대 조사",
    type: "story",
    repeatable: false,
    purpose: "숲에서 늑대가 늘어난 원인을 조사한다.",
    risk: Object.freeze({
      level: "보통",
      description: "늑대 무리의 연속 공격을 받을 수 있다."
    }),
    reward: Object.freeze({
      materials: Object.freeze({ wolfFang: 1 }),
      description: "늑대 송곳니 1개"
    })
  }),
  forestTrailRecon: Object.freeze({
    id: "forestTrailRecon",
    requiredGuildRank: "bronze",
    npcId: "luke",
    title: "숲길 흔적 정찰",
    type: "story",
    repeatable: false,
    prerequisiteQuestId: "wolfSurvey",
    prerequisiteQuestTitle: "늘어난 늑대 조사",
    purpose: "멧돼지와 고블린이 남긴 흔적을 따라 안전한 숲길을 찾는다.",
    risk: Object.freeze({
      level: "높음",
      description: "매복을 만나거나 퇴로가 막힐 수 있다."
    }),
    reward: Object.freeze({
      materials: Object.freeze({ wood: 2 }),
      description: "나무 2개"
    })
  }),
  boarTracking: Object.freeze({
    id: "boarTracking",
    requiredGuildRank: "silver",
    npcId: "luke",
    title: "멧돼지 추적",
    type: "story",
    repeatable: false,
    prerequisiteQuestId: "forestTrailRecon",
    prerequisiteQuestTitle: "숲길 흔적 정찰",
    purpose: "숲길을 파헤치는 멧돼지를 추적해 돌진 경로를 확인한다.",
    risk: Object.freeze({
      level: "높음",
      description: "정면 돌진을 막지 못하면 부상과 큰 장비 손상이 발생한다."
    }),
    reward: Object.freeze({
      materials: Object.freeze({ wood: 2, boarTusk: 1 }),
      description: "나무 2개, 멧돼지 엄니 1개"
    })
  }),
  goblinScoutTracking: Object.freeze({
    id: "goblinScoutTracking",
    requiredGuildRank: "gold",
    npcId: "luke",
    title: "고블린 정찰병 추적",
    type: "story",
    repeatable: false,
    prerequisiteQuestId: "boarTracking",
    prerequisiteQuestTitle: "멧돼지 추적",
    purpose: "숲길에 매복한 고블린 정찰병을 찾아 퇴로를 확보한다.",
    risk: Object.freeze({
      level: "높음",
      description: "정찰병의 매복을 놓치면 공격을 받고 그대로 도주를 허용할 수 있다."
    }),
    reward: Object.freeze({
      materials: Object.freeze({ wood: 2, goblinTrinket: 1, blackEmber: 1 }),
      description: "나무 2개, 고블린 장식 1개, 검은 불씨 1개"
    })
  })
});
