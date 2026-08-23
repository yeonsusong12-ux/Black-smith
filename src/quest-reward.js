import { receiveMaterials } from "./data/materials.js";
import { guildAfterQuest } from "./guild.js";
import { completeQuest } from "./quest.js";

export function claimQuestReport({ quests, progress, questId, inventory, guild, report, claimedAt = new Date().toISOString() }) {
  if (!report || report.rewardsClaimed) {
    return { claimed: false, progress, inventory, guild, report };
  }

  const guildResult = guildAfterQuest(guild, report);
  const quest = quests[questId];
  const activityLog = Array.isArray(guildResult.guild.activityLog) ? guildResult.guild.activityLog : [];
  const nextGuild = quest?.type === "repeatable"
    ? {
        ...guildResult.guild,
        activityLog: [...activityLog, {
          questId,
          questTitle: quest.title,
          completedAt: claimedAt,
          materials: { ...(report.loot ?? {}) },
          reputationChange: guildResult.reputationChange
        }]
      }
    : guildResult.guild;

  return {
    claimed: true,
    progress: completeQuest(quests, progress, questId),
    inventory: receiveMaterials(inventory, report.loot),
    guild: nextGuild,
    report: { ...report, rewardsClaimed: true }
  };
}
