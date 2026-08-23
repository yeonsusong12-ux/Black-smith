export function workbenchStep(isOpen) {
  return {
    open: !isOpen,
    message: isOpen ? "작업대 사용을 마쳤습니다." : "작업대를 열었습니다. 만들 장비를 선택하세요."
  };
}

export function craft(recipe, inventory) {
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

  return {
    crafted: true,
    inventory: nextInventory,
    item: { id: recipe.id, name: recipe.name },
    message: `${recipe.name}을 제작했습니다.`
  };
}
