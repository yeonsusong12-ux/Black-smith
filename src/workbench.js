import { TRAITS } from "./data/traits.js";

function activateHiddenTrait(recipe) {
  const trait = Object.values(TRAITS).find(
    (candidate) => candidate.id === recipe.hiddenTraitId
  );

  if (!trait || !recipe.costs[trait.sourceMaterialId]) return null;

  return {
    id: trait.id,
    activated: true,
    discovered: false,
    trigger: trait.trigger
  };
}

export function workbenchStep(isOpen) {
  return {
    open: !isOpen,
    message: isOpen ? "작업대 사용을 마쳤습니다." : "작업대를 열었습니다. 만들 장비를 선택하세요."
  };
}

export function recipeAvailability(recipe, inventory) {
  const materials = Object.entries(recipe.costs).map(([materialId, required]) => {
    const owned = inventory[materialId] ?? 0;
    return { materialId, required, owned, missing: Math.max(0, required - owned) };
  });

  return {
    craftable: materials.every(({ missing }) => missing === 0),
    materials
  };
}

export function discoverActivatedTrait(item) {
  const hiddenTrait = item?.hiddenTrait;
  const trait = Object.values(TRAITS).find(
    (candidate) => candidate.id === hiddenTrait?.id
  );

  if (!hiddenTrait?.activated || hiddenTrait.discovered || !trait) return null;

  return {
    item: {
      ...item,
      hiddenTrait: { ...hiddenTrait, discovered: true, name: trait.name, description: trait.description },
      history: [
        ...(item.history ?? []),
        { type: "trait", traitId: trait.id, description: `특성 ${trait.name}을 발견했습니다.` }
      ]
    },
    trait,
    message: `새로운 특성 발견: ${trait.name}`
  };
}

export function craft(recipe, inventory, craftedAt = new Date().toISOString()) {
  const missingMaterial = Object.entries(recipe.costs).find(
    ([materialId, required]) => (inventory[materialId] ?? 0) < required
  );

  if (missingMaterial) {
    return {
      crafted: false,
      inventory: { ...inventory },
      item: null,
      message: `${recipe.name} 제작에 필요한 재료가 부족합니다.`
    };
  }

  const nextInventory = { ...inventory };
  for (const [materialId, required] of Object.entries(recipe.costs)) {
    nextInventory[materialId] -= required;
  }

  const hiddenTrait = activateHiddenTrait(recipe);
  const item = {
    id: recipe.id,
    name: recipe.name,
    durability: 100,
    maxDurability: 100,
    craftedAt,
    history: [
      {
        type: "crafted",
        occurredAt: craftedAt,
        description: "대장간에서 제작했습니다."
      }
    ]
  };
  if (recipe.weaponType) item.weaponType = recipe.weaponType;
  if (hiddenTrait) item.hiddenTrait = hiddenTrait;

  return {
    crafted: true,
    inventory: nextInventory,
    item,
    message: hiddenTrait
      ? `${recipe.name}을 제작했습니다. 검에서 정체불명의 기운이 깨어납니다.`
      : `${recipe.name}을 제작했습니다.`
  };
}
