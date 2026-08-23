import { GUILD_RANKS } from "./data/guild-ranks.js";

export function rankMeetsRequirement(rankId, requiredRankId = "apprentice") {
  const rankIndex = GUILD_RANKS.findIndex((rank) => rank.id === rankId);
  const requiredIndex = GUILD_RANKS.findIndex((rank) => rank.id === requiredRankId);
  return rankIndex >= Math.max(0, requiredIndex);
}

export function unlockedEntries(entries, rankId) {
  return Object.values(entries).filter((entry) => rankMeetsRequirement(rankId, entry.requiredGuildRank));
}

export function guildUnlockState({ quests, npcs, recipes }, rankId) {
  const visitors = unlockedEntries(npcs, rankId);
  const visitorIds = new Set(visitors.map(({ id }) => id));
  const availableQuests = Object.values(quests).filter((quest) =>
    visitorIds.has(quest.npcId)
    && rankMeetsRequirement(rankId, quest.requiredGuildRank)
  );

  return {
    quests: availableQuests,
    visitors,
    recipes: unlockedEntries(recipes, rankId)
  };
}
