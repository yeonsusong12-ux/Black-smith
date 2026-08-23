import test from "node:test";
import assert from "node:assert/strict";
import { RECIPES } from "../src/data/recipes.js";
import { craft, discoverActivatedTrait, recipeAvailability, workbenchStep } from "../src/workbench.js";

test("현재 재료로 제작 가능한지와 재료별 부족 수량을 계산한다", () => {
  assert.deepEqual(recipeAvailability(RECIPES.ironSword, { iron: 1, wood: 2 }), {
    craftable: false,
    materials: [
      { materialId: "iron", required: 2, owned: 1, missing: 1 },
      { materialId: "wood", required: 1, owned: 2, missing: 0 }
    ]
  });
  assert.equal(recipeAvailability(RECIPES.ironSword, { iron: 2, wood: 1 }).craftable, true);
});

test("작업대를 사용하면 제작 화면을 연다", () => {
  assert.deepEqual(workbenchStep(false), {
    open: true,
    message: "작업대를 열었습니다. 만들 장비를 선택하세요."
  });
});

test("열린 작업대에서 다시 사용하면 제작 화면을 닫는다", () => {
  assert.deepEqual(workbenchStep(true), {
    open: false,
    message: "작업대 사용을 마쳤습니다."
  });
});

test("철 2개와 나무 1개로 철검을 제작하고 제작일을 기록한다", () => {
  const result = craft(RECIPES.ironSword, { iron: 3, wood: 2 }, "2026-08-23T09:30:00.000Z");

  assert.deepEqual(result, {
    crafted: true,
    inventory: { iron: 1, wood: 1 },
    item: {
      id: "iron-sword",
      name: "철검",
      weaponType: "sword",
      durability: 100,
      maxDurability: 100,
      craftedAt: "2026-08-23T09:30:00.000Z",
      history: [{ type: "crafted", occurredAt: "2026-08-23T09:30:00.000Z", description: "대장간에서 제작했습니다." }]
    },
    message: "철검을 제작했습니다."
  });
});

test("철 1개와 나무 1개로 단검을 제작한다", () => {
  const result = craft(RECIPES.ironDagger, { iron: 3, wood: 2 });

  assert.equal(result.crafted, true);
  assert.deepEqual(result.inventory, { iron: 2, wood: 1 });
  assert.equal(result.item.name, "단검");
  assert.equal(result.item.weaponType, "dagger");
  assert.equal(result.item.history[0].type, "crafted");
  assert.equal(result.message, "단검을 제작했습니다.");
});

test("철 1개와 나무 2개로 사냥 창을 제작하고 창 장비 데이터를 저장한다", () => {
  const result = craft(RECIPES.huntingSpear, { iron: 3, wood: 2 });

  assert.equal(result.crafted, true);
  assert.deepEqual(result.inventory, { iron: 2, wood: 0 });
  assert.equal(result.item.id, "hunting-spear");
  assert.equal(result.item.name, "사냥 창");
  assert.equal(result.item.weaponType, "spear");
  assert.equal(result.item.durability, 100);
  assert.equal(result.message, "사냥 창을 제작했습니다.");
});

test("재료가 부족하면 철검을 제작하지 않는다", () => {
  const inventory = { iron: 1, wood: 2 };
  const result = craft(RECIPES.ironSword, inventory);

  assert.equal(result.crafted, false);
  assert.deepEqual(result.inventory, inventory);
  assert.equal(result.item, null);
  assert.equal(result.message, "철검 제작에 필요한 재료가 부족합니다.");
});

test("철과 나무와 늑대 송곳니로 송곳니 검을 제작한다", () => {
  const result = craft(RECIPES.fangSword, { iron: 2, wood: 2, wolfFang: 1 });

  assert.equal(result.crafted, true);
  assert.deepEqual(result.inventory, { iron: 1, wood: 1, wolfFang: 0 });
  assert.equal(result.item.name, "송곳니 검");
  assert.equal(result.item.history[0].type, "crafted");
  assert.deepEqual(result.item.hiddenTrait, {
    id: "wolf-instinct",
    activated: true,
    discovered: false,
    trigger: "crafted-with-material"
  });
  assert.equal(result.message, "송곳니 검을 제작했습니다. 검에서 정체불명의 기운이 깨어납니다.");
});

test("송곳니 검의 숨겨진 특성은 발동하지만 아직 발견되지는 않는다", () => {
  const result = craft(RECIPES.fangSword, { iron: 1, wood: 1, wolfFang: 1 });

  assert.equal(result.item.hiddenTrait.activated, true);
  assert.equal(result.item.hiddenTrait.discovered, false);
  assert.equal(result.item.hiddenTrait.id, "wolf-instinct");
});

test("늑대 송곳니가 없으면 송곳니 검을 제작하지 않는다", () => {
  const inventory = { iron: 2, wood: 2, wolfFang: 0 };
  const result = craft(RECIPES.fangSword, inventory);

  assert.equal(result.crafted, false);
  assert.deepEqual(result.inventory, inventory);
  assert.equal(result.item, null);
  assert.equal(result.message, "송곳니 검 제작에 필요한 재료가 부족합니다.");
});

test("발동한 송곳니 검 특성을 발견하고 발견 상태를 저장한다", () => {
  const crafted = craft(RECIPES.fangSword, { iron: 1, wood: 1, wolfFang: 1 });
  const discovery = discoverActivatedTrait(crafted.item);

  assert.equal(discovery.item.hiddenTrait.discovered, true);
  assert.equal(discovery.trait.name, "늑대의 본능");
  assert.match(discovery.trait.description, /첫 공격/);
  assert.equal(discovery.message, "새로운 특성 발견: 늑대의 본능");
});

test("이미 발견한 특성은 다시 발견하지 않는다", () => {
  const item = {
    id: "fang-sword",
    name: "송곳니 검",
    hiddenTrait: { id: "wolf-instinct", activated: true, discovered: true }
  };

  assert.equal(discoverActivatedTrait(item), null);
});

test("멧돼지 엄니로 엄니 창을 제작하고 돌진 대응 특성을 발견한다", () => {
  const crafted = craft(RECIPES.tuskSpear, { iron: 1, wood: 1, boarTusk: 1 });

  assert.equal(crafted.crafted, true);
  assert.deepEqual(crafted.inventory, { iron: 0, wood: 0, boarTusk: 0 });
  assert.equal(crafted.item.weaponType, "spear");
  assert.deepEqual(crafted.item.hiddenTrait, {
    id: "charge-guard",
    activated: true,
    discovered: false,
    trigger: "crafted-with-material"
  });

  const discovery = discoverActivatedTrait(crafted.item);
  assert.equal(discovery.item.hiddenTrait.discovered, true);
  assert.equal(discovery.trait.name, "돌진 대응");
  assert.match(discovery.trait.description, /부상과 장비 손상/);
});

test("고블린 장식으로 장식 단검을 제작하고 전리품 탐지 특성을 발견한다", () => {
  const crafted = craft(RECIPES.trinketDagger, { iron: 1, wood: 1, goblinTrinket: 1 });

  assert.equal(crafted.crafted, true);
  assert.deepEqual(crafted.inventory, { iron: 0, wood: 0, goblinTrinket: 0 });
  assert.equal(crafted.item.weaponType, "dagger");
  assert.deepEqual(crafted.item.hiddenTrait, {
    id: "loot-sense",
    activated: true,
    discovered: false,
    trigger: "crafted-with-material"
  });

  const discovery = discoverActivatedTrait(crafted.item);
  assert.equal(discovery.item.hiddenTrait.discovered, true);
  assert.equal(discovery.trait.name, "전리품 탐지");
  assert.match(discovery.trait.description, /찾기 어려운 보상/);
});
