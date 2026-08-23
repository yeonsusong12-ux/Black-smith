import { GUILD_RANKS } from "./data/guild-ranks.js";

export const INITIAL_GUILD_STATE = Object.freeze({
  reputation: 0,
  highestReputation: 0,
  rankId: GUILD_RANKS[0].id
});

export function guildRankForReputation(reputation) {
  const safeReputation = Math.max(0, Number.isFinite(reputation) ? reputation : 0);
  return GUILD_RANKS.findLast((rank) => safeReputation >= rank.requiredReputation) ?? GUILD_RANKS[0];
}

export function guildOverview(guild) {
  const reputation = Math.max(0, guild?.reputation ?? 0);
  const highestReputation = Math.max(guild?.highestReputation ?? reputation, reputation);
  const rank = GUILD_RANKS.find((candidate) => candidate.id === guild?.rankId)
    ?? guildRankForReputation(highestReputation);
  const rankIndex = GUILD_RANKS.findIndex((candidate) => candidate.id === rank.id);
  const nextRank = GUILD_RANKS[rankIndex + 1] ?? null;

  return {
    reputation,
    highestReputation,
    rank,
    nextRank,
    reputationNeeded: nextRank ? Math.max(0, nextRank.requiredReputation - highestReputation) : 0
  };
}

export function questReputationChange(report) {
  if (!report || report.event === "recovered") return 0;
  if (report.event === "lost") return -1;

  const rewarded = Object.values(report.loot ?? {}).some((quantity) => quantity > 0);
  return rewarded ? 2 : -1;
}

export function guildAfterQuest(guild, report) {
  const reputationChange = questReputationChange(report);
  const reputation = Math.max(0, (guild?.reputation ?? 0) + reputationChange);
  const highestReputation = Math.max(guild?.highestReputation ?? guild?.reputation ?? 0, reputation);
  return {
    guild: {
      ...INITIAL_GUILD_STATE,
      ...guild,
      reputation,
      highestReputation,
      rankId: guildRankForReputation(highestReputation).id
    },
    reputationChange
  };
}
