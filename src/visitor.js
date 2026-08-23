import { rankMeetsRequirement } from "./guild-unlocks.js";

export function findVisitor(npcs, visitorId) {
  return npcs[visitorId] ?? null;
}

export function availableVisitors(npcs, rankId) {
  return Object.values(npcs).filter((visitor) => rankMeetsRequirement(rankId, visitor.requiredGuildRank));
}

export function visitorMotionClasses(visitorId, talking = false) {
  const classes = ["npc", "visitor", `npc-motion-${visitorId}`];
  if (talking) classes.push("is-talking");
  return classes;
}

export function createVisitorElement(visitor, documentObject = document) {
  const element = documentObject.createElement("div");
  element.id = visitor.id;
  element.className = visitorMotionClasses(visitor.id).join(" ");
  element.dataset.npcId = visitor.id;
  element.dataset.name = visitor.name;
  element.dataset.interaction = `${visitor.name}와 대화합니다.`;
  element.setAttribute("aria-label", `${visitor.name}, ${visitor.role}`);
  element.innerHTML = `<span>${visitor.name}</span><small>${visitor.role}</small><small class="npc-status">상태: ${visitor.status ?? "대기 중"}</small><small class="npc-trust">신뢰 ${visitor.trust ?? 0}</small><small class="npc-equipment">장비 없음</small>`;
  return element;
}
