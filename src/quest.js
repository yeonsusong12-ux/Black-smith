import { rankMeetsRequirement } from "./guild-unlocks.js";

export function availableQuests(quests, npcs, rankId = "gold") {
  return Object.values(quests).filter((quest) => {
    const npc = npcs[quest.npcId];
    return npc
      && rankMeetsRequirement(rankId, npc.requiredGuildRank)
      && rankMeetsRequirement(rankId, quest.requiredGuildRank)
      && (npc.questId === quest.id || npc.questIds?.includes(quest.id));
  });
}

export function selectQuest(quests, questId, rankId = "gold") {
  const quest = quests[questId];
  if (!quest || !rankMeetsRequirement(rankId, quest.requiredGuildRank)) {
    return { selectedQuest: null, message: "선택할 수 없는 의뢰입니다." };
  }

  return {
    selectedQuest: quest,
    message: `의뢰 '${quest.title}'을(를) 선택했습니다.`
  };
}
