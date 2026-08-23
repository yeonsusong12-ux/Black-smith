const WEAPON_MATCHUPS = Object.freeze({
  wolf: Object.freeze({ sword: 0, dagger: -1, spear: 1 }),
  boar: Object.freeze({ sword: 0, dagger: -1, spear: 1 }),
  goblin: Object.freeze({ sword: 0, dagger: 1, spear: -1 })
});

const NPC_WEAPON_AFFINITIES = Object.freeze({
  thomas: "sword",
  luke: "dagger"
});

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
    grade: score >= 2 ? "excellent" : score >= 1 ? "good" : score < 0 ? "poor" : "normal"
  };
}
