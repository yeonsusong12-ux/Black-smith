import { equipmentRecord, giveEquipment } from "./equipment.js";

export function equipmentManagementEntries(items = [], assignedEquipmentIds = new Set()) {
  return items.filter(Boolean).map((item) => {
    const record = equipmentRecord(item);
    const durabilityPercent = Math.round((record.durability / Math.max(1, record.maxDurability)) * 100);
    return {
      item,
      name: record.nickname ? `${record.nickname} · ${record.name}` : record.name,
      weaponType: item.weaponType ?? "sword",
      durability: record.durability,
      maxDurability: record.maxDurability,
      durabilityPercent,
      durabilityState: durabilityPercent < 30 ? "위험" : durabilityPercent < 70 ? "주의" : "양호",
      expeditions: record.expeditionCount,
      kills: record.kills,
      trait: record.trait?.name ?? "발견된 특성 없음",
      available: !assignedEquipmentIds.has(item.id)
    };
  });
}

export function assignManagedEquipment(items, itemId, npc) {
  const item = items.find((candidate) => candidate?.id === itemId) ?? null;
  const result = giveEquipment(item, npc);
  return {
    ...result,
    items: result.given ? items.filter((candidate) => candidate !== item) : [...items]
  };
}
