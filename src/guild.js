export const INITIAL_GUILD_STATE = Object.freeze({ reputation: 0 });

export function questReputationChange(report) {
  if (!report || report.event === "recovered") return 0;
  if (report.event === "lost") return -1;

  const rewarded = Object.values(report.loot ?? {}).some((quantity) => quantity > 0);
  return rewarded ? 2 : -1;
}

export function guildAfterQuest(guild, report) {
  const reputationChange = questReputationChange(report);
  return {
    guild: {
      ...INITIAL_GUILD_STATE,
      ...guild,
      reputation: Math.max(0, (guild?.reputation ?? 0) + reputationChange)
    },
    reputationChange
  };
}
