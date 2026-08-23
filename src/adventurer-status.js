import { GUILD_RANKS } from "./data/guild-ranks.js";

function requiredRankName(rankId) {
  return GUILD_RANKS.find((rank) => rank.id === rankId)?.name ?? rankId;
}

export function adventurerStatusEntry(npc, unlocked, expeditionDurationHours = 6) {
  const equipment = npc.equipment?.name ?? "미지급";
  if (!unlocked) return { id: npc.id, name: npc.name, role: npc.role, equipment: "확인 불가", action: "길드 소개 대기", returnTime: `${requiredRankName(npc.requiredGuildRank)} 등급 달성 시 방문` };
  const expedition = npc.expedition;
  if (expedition?.status === "away") {
    const remainingHours = Math.max(0, expeditionDurationHours - (expedition.elapsedHours ?? 0));
    return { id: npc.id, name: npc.name, role: npc.role, equipment, action: `${expedition.destination ?? "원정지"} 원정 중 · ${expedition.elapsedHours ?? 0}/${expeditionDurationHours}시간`, returnTime: remainingHours > 0 ? `${remainingHours}시간 후` : "곧 귀환" };
  }
  if (expedition?.status === "returned") return { id: npc.id, name: npc.name, role: npc.role, equipment, action: expedition.report ? "대장간 귀환 · 보고 완료" : "대장간 귀환", returnTime: "귀환 완료" };
  return { id: npc.id, name: npc.name, role: npc.role, equipment, action: npc.status ?? "대장간 대기", returnTime: "대장간에 있음" };
}

export function adventurerStatusEntries(npcs, unlockedVisitorIds, expeditionDurationHours = 6) {
  const unlocked = new Set(unlockedVisitorIds);
  return npcs.filter(Boolean).map((npc) => adventurerStatusEntry(npc, unlocked.has(npc.id), expeditionDurationHours));
}
