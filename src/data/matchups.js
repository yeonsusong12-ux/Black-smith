const WEAPON_MATCHUPS = Object.freeze({
  wolf: Object.freeze({ sword: 0, dagger: -1, spear: 1 }),
  boar: Object.freeze({ sword: 0, dagger: -1, spear: 1 }),
  goblin: Object.freeze({ sword: 0, dagger: 1, spear: -1 })
});

const NPC_WEAPON_AFFINITIES = Object.freeze({
  thomas: "sword",
  luke: "dagger"
});

const WEAPON_NAMES = Object.freeze({ sword: "검", dagger: "단검", spear: "창" });
const MONSTER_MATCHUP_REASONS = Object.freeze({
  wolf: Object.freeze({
    sword: "검은 늑대의 빠른 도약에 특별한 이점도 약점도 없었습니다.",
    dagger: "단검의 짧은 사거리 때문에 늑대의 도약을 피하기 어려웠습니다.",
    spear: "창의 긴 사거리로 늑대의 도약을 미리 막을 수 있었습니다."
  }),
  boar: Object.freeze({
    sword: "검은 멧돼지의 돌진에 특별한 이점도 약점도 없었습니다.",
    dagger: "단검의 짧은 사거리로는 멧돼지의 돌진을 막기 어려웠습니다.",
    spear: "창의 긴 자루로 멧돼지의 돌진을 안전하게 막을 수 있었습니다."
  }),
  goblin: Object.freeze({
    sword: "검은 고블린의 매복에 특별한 이점도 약점도 없었습니다.",
    dagger: "단검은 좁은 매복 지형에서 빠르게 꺼내 도주를 막기 좋았습니다.",
    spear: "창은 좁은 매복 지형에서 돌리기 어려워 대응이 늦었습니다."
  })
});

function matchupReason(npcId, monsterId, weaponType, npcModifier) {
  const monsterReason = MONSTER_MATCHUP_REASONS[monsterId]?.[weaponType]
    ?? "이 장비는 이번 적에게 특별한 이점도 약점도 없었습니다.";
  const affinityReason = npcModifier > 0
    ? `${npcId === "thomas" ? "토마스" : npcId === "luke" ? "루크" : "모험가"}가 익숙한 ${WEAPON_NAMES[weaponType] ?? "무기"}이라 제 성능을 냈습니다.`
    : "";

  return [monsterReason, affinityReason].filter(Boolean).join(" ");
}

export function weaponMatchup(npcId, monsterId, weaponType) {
  const monsterModifier = WEAPON_MATCHUPS[monsterId]?.[weaponType] ?? 0;
  const npcModifier = NPC_WEAPON_AFFINITIES[npcId] === weaponType ? 1 : 0;
  const score = monsterModifier + npcModifier;

  return {
    npcId,
    monsterId,
    weaponType,
    monsterModifier,
    npcModifier,
    score,
    grade: score >= 2 ? "excellent" : score >= 1 ? "good" : score < 0 ? "poor" : "normal",
    reason: matchupReason(npcId, monsterId, weaponType, npcModifier)
  };
}
