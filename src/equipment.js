const EVENT_LABELS = Object.freeze({
  crafted: "제작",
  repair: "수리",
  modify: "개조",
  lost: "분실",
  recovered: "회수",
  combat: "원정",
  trait: "특성 발견",
  nickname: "별명"
});

export const NICKNAME_HISTORY_REQUIREMENT = 3;

function chronologicalHistory(history) {
  return history
    .map((record, index) => ({ ...record, eventName: EVENT_LABELS[record.type] ?? "기타", index }))
    .sort((left, right) => {
      if (!left.occurredAt && !right.occurredAt) return left.index - right.index;
      if (!left.occurredAt) return 1;
      if (!right.occurredAt) return -1;
      return left.occurredAt.localeCompare(right.occurredAt) || left.index - right.index;
    })
    .map(({ index, ...record }) => record);
}

export function giveEquipment(item, npc) {
  if (!item) {
    return {
      given: false,
      item: null,
      npc,
      message: "지급할 장비가 없습니다."
    };
  }

  if (npc.equipment) {
    return {
      given: false,
      item,
      npc,
      message: `${npc.name}은(는) 이미 장비를 보유하고 있습니다.`
    };
  }

  return {
    given: true,
    item: null,
    npc: { ...npc, equipment: { ...item } },
    message: `${npc.name}에게 ${item.name}을(를) 지급했습니다.`
  };
}

export function repairEquipment(item, inventory, rule, repairedAt = new Date().toISOString()) {
  const unchanged = (message) => ({
    repaired: false,
    item,
    inventory: { ...inventory },
    message
  });

  if (!item) return unchanged("수리할 장비가 없습니다.");

  const durabilityBefore = item.durability ?? item.maxDurability ?? 100;
  const maxDurability = item.maxDurability ?? 100;
  if (durabilityBefore >= maxDurability) return unchanged(`${item.name}의 내구도가 이미 최대입니다.`);

  const missingMaterial = Object.entries(rule.costs).find(
    ([materialId, required]) => (inventory[materialId] ?? 0) < required
  );
  if (missingMaterial) return unchanged(`${item.name} 수리에 필요한 재료가 부족합니다.`);

  const nextInventory = { ...inventory };
  for (const [materialId, required] of Object.entries(rule.costs)) {
    nextInventory[materialId] -= required;
  }

  return {
    repaired: true,
    inventory: nextInventory,
    item: {
      ...item,
      durability: maxDurability,
      maxDurability,
      history: [
        ...(item.history ?? []),
        {
          type: "repair",
          occurredAt: repairedAt,
          durabilityBefore,
          durabilityAfter: maxDurability,
          description: `철 1개로 내구도를 ${durabilityBefore}에서 ${maxDurability}(으)로 회복했습니다.`
        }
      ]
    },
    message: `${item.name}을 수리했습니다. 내구도 ${durabilityBefore} → ${maxDurability}.`
  };
}

export function modifyEquipment(item, inventory, rule, modifiedAt = new Date().toISOString()) {
  const unchanged = (message) => ({
    modified: false,
    item,
    inventory: { ...inventory },
    message
  });

  if (!item) return unchanged("개조할 장비가 없습니다.");
  if ((item.modifications ?? []).some((modification) => modification.id === rule.id)) {
    return unchanged(`${item.name}에는 이미 ${rule.name} 개조가 적용되어 있습니다.`);
  }

  const missingMaterial = Object.entries(rule.costs).find(
    ([materialId, required]) => (inventory[materialId] ?? 0) < required
  );
  if (missingMaterial) return unchanged(`${item.name} 개조에 필요한 재료가 부족합니다.`);

  const nextInventory = { ...inventory };
  for (const [materialId, required] of Object.entries(rule.costs)) {
    nextInventory[materialId] -= required;
  }

  const durabilityBefore = item.durability ?? item.maxDurability ?? 100;
  const maxDurabilityBefore = item.maxDurability ?? 100;
  const maxDurabilityAfter = maxDurabilityBefore + rule.maxDurabilityBonus;
  return {
    modified: true,
    inventory: nextInventory,
    item: {
      ...item,
      durability: durabilityBefore + rule.maxDurabilityBonus,
      maxDurability: maxDurabilityAfter,
      modifications: [...(item.modifications ?? []), { id: rule.id, name: rule.name }],
      history: [
        ...(item.history ?? []),
        {
          type: "modify",
          occurredAt: modifiedAt,
          modificationId: rule.id,
          description: `늑대 송곳니 1개로 ${rule.name} 개조를 적용했습니다. 최대 내구도 ${maxDurabilityBefore} → ${maxDurabilityAfter}.`
        }
      ]
    },
    message: `${item.name}에 ${rule.name} 개조를 적용했습니다. 원본 기록은 유지됩니다.`
  };
}

export function nicknameEquipment(item, nickname, namedAt = new Date().toISOString()) {
  const normalizedNickname = nickname.trim();
  const unchanged = (message) => ({ named: false, item, message });

  if (!item) return unchanged("별명을 붙일 장비가 없습니다.");
  if ((item.history ?? []).length < NICKNAME_HISTORY_REQUIREMENT) {
    return unchanged(`별명을 붙이려면 사건 기록이 ${NICKNAME_HISTORY_REQUIREMENT}개 이상 필요합니다.`);
  }
  if (!normalizedNickname) return unchanged("별명을 입력하세요.");
  if (normalizedNickname.length > 12) return unchanged("별명은 12자 이하로 입력하세요.");

  return {
    named: true,
    item: {
      ...item,
      nickname: normalizedNickname,
      history: [
        ...(item.history ?? []),
        {
          type: "nickname",
          occurredAt: namedAt,
          description: `${item.name}에 '${normalizedNickname}'이라는 별명을 붙였습니다.`
        }
      ]
    },
    message: `${item.name}의 별명을 '${normalizedNickname}'(으)로 정했습니다.`
  };
}

export function equipmentRecord(item, userName = "사용자 없음") {
  if (!item) return null;

  const history = chronologicalHistory(item.history ?? []);
  const expeditions = history.filter((record) => record.type === "combat");
  const kills = expeditions.reduce(
    (total, record) => total + Object.values(record.kills ?? {}).reduce((sum, count) => sum + count, 0),
    0
  );
  const trait = item.hiddenTrait?.discovered ? item.hiddenTrait : null;

  return {
    id: item.id ?? null,
    name: item.name,
    weaponType: item.weaponType ?? "unknown",
    nickname: item.nickname ?? null,
    canNickname: history.length >= NICKNAME_HISTORY_REQUIREMENT,
    durability: item.durability ?? item.maxDurability ?? 100,
    maxDurability: item.maxDurability ?? 100,
    craftedAt: item.craftedAt ?? history.find((record) => record.type === "crafted")?.occurredAt ?? null,
    userName,
    expeditionCount: expeditions.length,
    kills,
    trait,
    modifications: [...(item.modifications ?? [])],
    history
  };
}

export function filterAndSortEquipmentRecords(records, filters = {}, sortBy = "newest") {
  const { weaponType = "all", user = "all", trait = "all", durability = "all" } = filters;
  const durabilityRatio = (record) => record.maxDurability > 0 ? record.durability / record.maxDurability : 0;
  const filtered = records.filter((record) => {
    if (weaponType !== "all" && record.weaponType !== weaponType) return false;
    if (user !== "all" && record.userName !== user) return false;
    if (trait === "discovered" && !record.trait) return false;
    if (trait === "undiscovered" && record.trait) return false;
    const ratio = durabilityRatio(record);
    if (durability === "good" && ratio < 0.7) return false;
    if (durability === "worn" && (ratio < 0.3 || ratio >= 0.7)) return false;
    if (durability === "critical" && ratio >= 0.3) return false;
    return true;
  });

  return filtered.map((record, index) => ({ record, index })).sort((left, right) => {
    if (sortBy === "name") return left.record.name.localeCompare(right.record.name, "ko") || left.index - right.index;
    if (sortBy === "durability-low") return durabilityRatio(left.record) - durabilityRatio(right.record) || left.index - right.index;
    if (sortBy === "durability-high") return durabilityRatio(right.record) - durabilityRatio(left.record) || left.index - right.index;
    const leftDate = left.record.craftedAt ?? "";
    const rightDate = right.record.craftedAt ?? "";
    return rightDate.localeCompare(leftDate) || left.index - right.index;
  }).map(({ record }) => record);
}
