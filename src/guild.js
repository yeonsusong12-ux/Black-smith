import { GUILD_RANKS } from "./data/guild-ranks.js";
import { GUILD_REPUTATION_REWARDS } from "./data/guild-reputation-rewards.js";

export const INITIAL_GUILD_STATE = Object.freeze({
  reputation: 0,
  highestReputation: 0,
  rankId: GUILD_RANKS[0].id,
  activityLog: Object.freeze([]),
  record: Object.freeze({
    completedQuests: 0,
    successfulQuests: 0,
    cumulativeReputation: 0,
    highestRankId: GUILD_RANKS[0].id
  })
});

export function guildActivityLog(guild) {
  return Array.isArray(guild?.activityLog)
    ? guild.activityLog.filter((entry) => entry && typeof entry === "object")
    : [];
}

export function guildRecord(guild) {
  const record = guild?.record ?? {};
  const completedQuests = Math.max(0, record.completedQuests ?? 0);
  const successfulQuests = Math.min(completedQuests, Math.max(0, record.successfulQuests ?? 0));
  const highestRank = GUILD_RANKS.find((rank) => rank.id === record.highestRankId)
    ?? GUILD_RANKS.find((rank) => rank.id === guild?.rankId)
    ?? guildRankForReputation(guild?.highestReputation ?? 0);

  return {
    completedQuests,
    successfulQuests,
    successRate: completedQuests ? Math.round((successfulQuests / completedQuests) * 100) : 0,
    cumulativeReputation: Math.max(0, record.cumulativeReputation ?? 0),
    highestRank
  };
}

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
  if (report.event === "lost") return GUILD_REPUTATION_REWARDS.equipmentLost;

  const rewarded = Object.values(report.loot ?? {}).some((quantity) => quantity > 0);
  if (!rewarded) return GUILD_REPUTATION_REWARDS.failure;
  if ((report.injuries ?? 0) > 0) return GUILD_REPUTATION_REWARDS.partialSuccess;
  return GUILD_REPUTATION_REWARDS.success;
}

export function guildAfterQuest(guild, report) {
  const reputationChange = questReputationChange(report);
  const reputation = Math.max(0, (guild?.reputation ?? 0) + reputationChange);
  const highestReputation = Math.max(guild?.highestReputation ?? guild?.reputation ?? 0, reputation);
  const rankId = guildRankForReputation(highestReputation).id;
  const previousRecord = guildRecord(guild);
  const countsAsQuest = report?.event !== "recovered";
  const completedQuests = previousRecord.completedQuests + (countsAsQuest ? 1 : 0);
  const successfulQuests = previousRecord.successfulQuests + (countsAsQuest && reputationChange > 0 ? 1 : 0);
  return {
    guild: {
      ...INITIAL_GUILD_STATE,
      ...guild,
      reputation,
      highestReputation,
      rankId,
      record: {
        completedQuests,
        successfulQuests,
        cumulativeReputation: previousRecord.cumulativeReputation + Math.max(0, reputationChange),
        highestRankId: rankId
      }
    },
    reputationChange
  };
}
