import test from "node:test";
import assert from "node:assert/strict";
import { RECIPES } from "../src/data/recipes.js";
import { craft, workbenchStep } from "../src/workbench.js";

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

test("철 2개와 나무 1개로 철검을 제작한다", () => {
  const result = craft(RECIPES.ironSword, { iron: 3, wood: 2 });

  assert.deepEqual(result, {
    crafted: true,
    inventory: { iron: 1, wood: 1 },
    item: { id: "iron-sword", name: "철검" },
    message: "철검을 제작했습니다."
  });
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

  assert.deepEqual(result, {
    crafted: true,
    inventory: { iron: 1, wood: 1, wolfFang: 0 },
    item: {
      id: "fang-sword",
      name: "송곳니 검",
      hiddenTrait: {
        id: "wolf-instinct",
        activated: true,
        discovered: false,
        trigger: "crafted-with-material"
      }
    },
    message: "송곳니 검을 제작했습니다. 검에서 정체불명의 기운이 깨어납니다."
  });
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
