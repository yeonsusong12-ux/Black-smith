import { equipmentRecord, giveEquipment } from "./equipment.js";

export function equipmentManagementEntries(items = [], assignedEquipmentIds = new Set()) {
  return items.filter(Boolean).map((item) => {
    const record = equipmentRecord(item);
    return {
      item,
      name: record.nickname ? `${record.nickname} · ${record.name}` : record.name,
      weaponType: item.weaponType ?? "sword",
      durability: record.durability,
      maxDurability: record.maxDurability,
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
