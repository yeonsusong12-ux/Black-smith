import { rankMeetsRequirement } from "./guild-unlocks.js";
import { GUILD_RANKS } from "./data/guild-ranks.js";

export function initialQuestProgress(quests) {
  return Object.fromEntries(Object.keys(quests).map((questId) => [questId, { completedCount: 0 }]));
}

export function normalizeQuestProgress(quests, progress = {}) {
  return Object.fromEntries(Object.keys(quests).map((questId) => [questId, {
    completedCount: Math.max(0, Number.isInteger(progress?.[questId]?.completedCount)
      ? progress[questId].completedCount
      : 0)
  }]));
}

export function completeQuest(quests, progress, questId) {
  const normalized = normalizeQuestProgress(quests, progress);
  if (!quests[questId]) return normalized;
  return {
    ...normalized,
    [questId]: { completedCount: normalized[questId].completedCount + 1 }
  };
}

export function reRegisterCompletedQuest(quests, selectedQuest, completedQuestId) {
  const completedQuest = quests[completedQuestId];
  if (!completedQuest?.repeatable || selectedQuest?.id !== completedQuestId) {
    return selectedQuest;
  }

  return null;
}

export function availableQuests(quests, npcs, rankId = "gold") {
  return Object.values(quests).filter((quest) => {
    const npc = npcs[quest.npcId];
    return npc
      && rankMeetsRequirement(rankId, npc.requiredGuildRank)
      && rankMeetsRequirement(rankId, quest.requiredGuildRank)
      && (npc.questId === quest.id || npc.questIds?.includes(quest.id));
  });
}

export function questBoardEntries(quests, npcs, rankId = "apprentice") {
  return Object.values(quests).flatMap((quest) => {
    const npc = npcs[quest.npcId];
    if (!npc) return [];

    const requiredRank = GUILD_RANKS.findLast((rank) =>
      rank.id === quest.requiredGuildRank || rank.id === npc.requiredGuildRank
    ) ?? GUILD_RANKS[0];

    return [{
      quest,
      npc,
      requiredRank,
      unlocked: rankMeetsRequirement(rankId, requiredRank.id)
    }];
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
