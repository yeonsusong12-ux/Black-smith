import test from "node:test";
import assert from "node:assert/strict";
import { MATERIALS, receiveMaterials } from "../src/data/materials.js";

test("초기 재료로 철과 나무를 보유하고 전리품 재료는 아직 없다", () => {
  assert.deepEqual(Object.keys(MATERIALS), ["iron", "wood", "wolfFang", "boarTusk", "goblinTrinket", "blackEmber"]);
  assert.equal(MATERIALS.iron.name, "철");
  assert.equal(MATERIALS.iron.quantity, 3);
  assert.equal(MATERIALS.wood.name, "나무");
  assert.equal(MATERIALS.wood.quantity, 2);
  assert.equal(MATERIALS.wolfFang.name, "늑대 송곳니");
  assert.equal(MATERIALS.wolfFang.quantity, 0);
  assert.equal(MATERIALS.boarTusk.name, "멧돼지 엄니");
  assert.equal(MATERIALS.boarTusk.quantity, 0);
  assert.equal(MATERIALS.goblinTrinket.name, "고블린 장식");
  assert.equal(MATERIALS.goblinTrinket.quantity, 0);
  assert.equal(MATERIALS.blackEmber.name, "검은 불씨");
  assert.equal(MATERIALS.blackEmber.quantity, 0);
});

test("재료 데이터는 콘텐츠 로직에서 변경할 수 없다", () => {
  assert.equal(Object.isFrozen(MATERIALS), true);
  assert.equal(Object.isFrozen(MATERIALS.iron), true);
  assert.equal(Object.isFrozen(MATERIALS.wood), true);
  assert.equal(Object.isFrozen(MATERIALS.wolfFang), true);
  assert.equal(Object.isFrozen(MATERIALS.boarTusk), true);
  assert.equal(Object.isFrozen(MATERIALS.goblinTrinket), true);
  assert.equal(Object.isFrozen(MATERIALS.blackEmber), true);
});

test("첫 장 마지막 원정 전리품으로 검은 불씨를 획득한다", () => {
  const inventory = { blackEmber: 0 };
  const received = receiveMaterials(inventory, { blackEmber: 1 });

  assert.equal(received.blackEmber, 1);
  assert.equal(inventory.blackEmber, 0);
});

test("고블린 정찰병 원정 전리품으로 장식을 획득한다", () => {
  const inventory = { goblinTrinket: 0 };
  const received = receiveMaterials(inventory, { goblinTrinket: 1 });

  assert.equal(received.goblinTrinket, 1);
  assert.equal(inventory.goblinTrinket, 0);
});

test("멧돼지 원정 전리품으로 엄니를 획득한다", () => {
  const inventory = { iron: 1, wood: 1, wolfFang: 0, boarTusk: 0 };
  const received = receiveMaterials(inventory, { boarTusk: 1 });

  assert.equal(received.boarTusk, 1);
  assert.equal(inventory.boarTusk, 0);
});

test("원정 전리품으로 늑대 송곳니를 획득한다", () => {
  const inventory = { iron: 1, wood: 1, wolfFang: 0 };
  const received = receiveMaterials(inventory, { wolfFang: 1 });

  assert.deepEqual(received, { iron: 1, wood: 1, wolfFang: 1 });
  assert.equal(inventory.wolfFang, 0);
});
