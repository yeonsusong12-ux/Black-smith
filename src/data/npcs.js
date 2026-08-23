export const NPCS = Object.freeze({
  thomas: Object.freeze({
    id: "thomas",
    requiredGuildRank: "apprentice",
    name: "토마스",
    role: "모험가",
    trust: 0,
    status: "장비 의뢰 대기",
    questId: "wolfSurvey",
    questIds: Object.freeze(["emergencySupply", "wolfSurvey"]),
    appearance: "낡은 망토를 두른 젊은 모험가",
    dialogue: Object.freeze([
      "대장장이님, 숲으로 떠나기 전에 부탁드릴 게 있어요.",
      "지금 쓰는 검은 날이 다 닳아서 늑대를 상대하기 어렵습니다.",
      "튼튼한 검을 하나 만들어 주실 수 있을까요?"
    ])
  }),
  luke: Object.freeze({
    id: "luke",
    requiredGuildRank: "bronze",
    name: "루크",
    role: "정찰꾼",
    trust: 0,
    status: "첫 방문 · 소개 대화 대기",
    questId: "boarTracking",
    questIds: Object.freeze(["lumberSupply", "oreSupply", "boarTracking", "goblinScoutTracking"]),
    appearance: "숲빛 후드를 쓴 노련한 정찰꾼",
    dialogue: Object.freeze([
      "처음 뵙겠습니다. 숲길을 살피는 정찰꾼 루크입니다.",
      "요즘 숲 깊은 곳에서 멧돼지와 고블린의 흔적이 함께 발견되고 있습니다.",
      "쓸 만한 장비가 필요해지면 다시 의뢰하러 오겠습니다."
    ])
  })
});
