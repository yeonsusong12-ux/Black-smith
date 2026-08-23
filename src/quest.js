export function availableQuests(quests, npcs) {
  return Object.values(quests).filter((quest) => {
    const npc = npcs[quest.npcId];
    return npc && (npc.questId === quest.id || npc.questIds?.includes(quest.id));
  });
}

export function selectQuest(quests, questId) {
  const quest = quests[questId];
  if (!quest) {
    return { selectedQuest: null, message: "선택할 수 없는 의뢰입니다." };
  }

  return {
    selectedQuest: quest,
    message: `의뢰 '${quest.title}'을(를) 선택했습니다.`
  };
}
