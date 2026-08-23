import { GUILD_RANKS } from "./data/guild-ranks.js";
import { guildOverview } from "./guild.js";

function rankIndex(rankId) {
  return GUILD_RANKS.findIndex((rank) => rank.id === rankId);
}

function newlyUnlocked(entries, previousRankId, nextRankId, labelFor) {
  const previousIndex = rankIndex(previousRankId);
  const nextIndex = rankIndex(nextRankId);

  return Object.values(entries)
    .filter((entry) => {
      const requiredIndex = rankIndex(entry.requiredGuildRank ?? "apprentice");
      return requiredIndex > previousIndex && requiredIndex <= nextIndex;
    })
    .map(labelFor);
}

export function guildPromotionReport(previousGuild, nextGuild, { quests = {}, npcs = {}, recipes = {} } = {}) {
  const previousRank = guildOverview(previousGuild).rank;
  const nextRank = guildOverview(nextGuild).rank;
  if (rankIndex(nextRank.id) <= rankIndex(previousRank.id)) return null;

  return {
    previousRank,
    rank: nextRank,
    unlocks: [
      ...newlyUnlocked(quests, previousRank.id, nextRank.id, (quest) => `새 의뢰 · ${quest.title}`),
      ...newlyUnlocked(npcs, previousRank.id, nextRank.id, (npc) => `새 모험가 · ${npc.name} (${npc.role})`),
      ...newlyUnlocked(recipes, previousRank.id, nextRank.id, (recipe) => `새 제작법 · ${recipe.name}`)
    ]
  };
}
