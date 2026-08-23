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

export function questAvailability(quest, inventory = {}, progress = null) {
  const completedCount = progress?.[quest?.id]?.completedCount ?? 0;
  if (progress && quest?.type === "story" && completedCount > 0) {
    return { available: false, reason: "이야기 의뢰 완료" };
  }

  if (progress && quest?.prerequisiteQuestId && (progress[quest.prerequisiteQuestId]?.completedCount ?? 0) < 1) {
    return {
      available: false,
      reason: `선행 의뢰 '${quest.prerequisiteQuestTitle ?? quest.prerequisiteQuestId}' 완료 필요`
    };
  }

  if (quest?.availability === "emptyCoreMaterials") {
    const available = (inventory.iron ?? 0) < 1 && (inventory.wood ?? 0) < 1;
    return {
      available,
      reason: available ? "긴급 보급 가능" : "철과 나무가 모두 없을 때 이용 가능"
    };
  }

  return { available: true, reason: "선택 가능" };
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

export function questBoardEntries(quests, npcs, rankId = "apprentice", inventory = {}, progress = null) {
  return Object.values(quests).flatMap((quest) => {
    const npc = npcs[quest.npcId];
    if (!npc) return [];

    const requiredRank = GUILD_RANKS.findLast((rank) =>
      rank.id === quest.requiredGuildRank || rank.id === npc.requiredGuildRank
    ) ?? GUILD_RANKS[0];

    const availability = questAvailability(quest, inventory, progress);
    return [{
      quest,
      npc,
      requiredRank,
      unlocked: rankMeetsRequirement(rankId, requiredRank.id),
      available: availability.available,
      availabilityReason: availability.reason
    }];
  });
}

export function selectQuest(quests, questId, rankId = "gold", inventory = {}, progress = null) {
  const quest = quests[questId];
  if (!quest || !rankMeetsRequirement(rankId, quest.requiredGuildRank) || !questAvailability(quest, inventory, progress).available) {
    return { selectedQuest: null, message: "선택할 수 없는 의뢰입니다." };
  }

  return {
    selectedQuest: quest,
    message: `의뢰 '${quest.title}'을(를) 선택했습니다.`
  };
}
