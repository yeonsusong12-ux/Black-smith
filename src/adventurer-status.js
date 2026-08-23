import { GUILD_RANKS } from "./data/guild-ranks.js";

function requiredRankName(rankId) {
  return GUILD_RANKS.find((rank) => rank.id === rankId)?.name ?? rankId;
}

export function adventurerStatusEntry(npc, unlocked, expeditionDurationHours = 6) {
  if (!unlocked) return { id: npc.id, name: npc.name, role: npc.role, location: "아직 방문하지 않음", status: "길드 소개 대기", nextVisit: `${requiredRankName(npc.requiredGuildRank)} 등급 달성 시 방문` };
  const expedition = npc.expedition;
  if (expedition?.status === "away") {
    const remainingHours = Math.max(0, expeditionDurationHours - (expedition.elapsedHours ?? 0));
    return { id: npc.id, name: npc.name, role: npc.role, location: expedition.destination ?? "원정지", status: `원정 중 · ${expedition.elapsedHours ?? 0}/${expeditionDurationHours}시간`, nextVisit: `${remainingHours}시간 진행 후 대장간 귀환` };
  }
  if (expedition?.status === "returned") return { id: npc.id, name: npc.name, role: npc.role, location: "대장간", status: expedition.report ? "원정 귀환 · 보고 완료" : "원정 귀환", nextVisit: "현재 대장간에 머무는 중" };
  return { id: npc.id, name: npc.name, role: npc.role, location: "대장간", status: npc.status ?? "방문 대기", nextVisit: "현재 대장간에 머무는 중" };
}

export function adventurerStatusEntries(npcs, unlockedVisitorIds, expeditionDurationHours = 6) {
  const unlocked = new Set(unlockedVisitorIds);
  return npcs.filter(Boolean).map((npc) => adventurerStatusEntry(npc, unlocked.has(npc.id), expeditionDurationHours));
}
