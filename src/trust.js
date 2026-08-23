export function trustAfterDialogue(npc) {
  if (npc.dialogueCompleted) return npc;

  return {
    ...npc,
    trust: (npc.trust ?? 0) + 1,
    dialogueCompleted: true
  };
}

export function expeditionTrustChange(report) {
  if (report.event === "recovered") return 1;

  const kills = Object.values(report.kills ?? {}).reduce((total, quantity) => total + quantity, 0);
  if (kills === 0) return -1;
  return report.injuries > 0 ? 1 : 2;
}

export function trustAfterExpedition(npc, report) {
  const trustChange = expeditionTrustChange(report);
  return {
    npc: { ...npc, trust: Math.max(0, (npc.trust ?? 0) + trustChange) },
    trustChange
  };
}
