import { receiveMaterials } from "./data/materials.js";
import { guildAfterQuest } from "./guild.js";
import { completeQuest } from "./quest.js";

export function claimQuestReport({ quests, progress, questId, inventory, guild, report }) {
  if (!report || report.rewardsClaimed) {
    return { claimed: false, progress, inventory, guild, report };
  }

  return {
    claimed: true,
    progress: completeQuest(quests, progress, questId),
    inventory: receiveMaterials(inventory, report.loot),
    guild: guildAfterQuest(guild, report).guild,
    report: { ...report, rewardsClaimed: true }
  };
}
