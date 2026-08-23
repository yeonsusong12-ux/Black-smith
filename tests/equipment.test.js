import test from "node:test";
import assert from "node:assert/strict";
import { giveEquipment, modifyEquipment, repairEquipment } from "../src/equipment.js";
import { REPAIR_RULES } from "../src/data/repairs.js";
import { MODIFICATION_RULES } from "../src/data/modifications.js";

test("철검을 토마스에게 지급한다", () => {
  const sword = { id: "iron-sword", name: "철검" };
  const thomas = { id: "thomas", name: "토마스" };

  const result = giveEquipment(sword, thomas);

  assert.equal(result.given, true);
  assert.equal(result.item, null);
  assert.deepEqual(result.npc.equipment, sword);
  assert.equal(result.message, "토마스에게 철검을(를) 지급했습니다.");
  assert.equal(thomas.equipment, undefined);
});

test("제작한 장비가 없으면 지급하지 않는다", () => {
  const thomas = { id: "thomas", name: "토마스" };
  const result = giveEquipment(null, thomas);

  assert.equal(result.given, false);
  assert.equal(result.item, null);
  assert.equal(result.npc, thomas);
});

test("이미 장비가 있는 NPC에게 중복 지급하지 않는다", () => {
  const sword = { id: "iron-sword", name: "철검" };
  const thomas = { id: "thomas", name: "토마스", equipment: sword };
  const spareSword = { id: "iron-sword", name: "철검" };
  const result = giveEquipment(spareSword, thomas);

  assert.equal(result.given, false);
  assert.equal(result.item, spareSword);
  assert.equal(result.npc, thomas);
});

test("철 1개를 소비해 장비 내구도를 모두 회복하고 수리 이력을 남긴다", () => {
  const item = {
    id: "iron-sword",
    name: "철검",
    durability: 88,
    maxDurability: 100,
    history: [{ type: "combat", description: "늑대와 싸웠습니다." }]
  };

  const result = repairEquipment(
    item,
    { iron: 1, wood: 1 },
    REPAIR_RULES.fullRepair,
    "2026-08-23T12:00:00.000Z"
  );

  assert.equal(result.repaired, true);
  assert.deepEqual(result.inventory, { iron: 0, wood: 1 });
  assert.equal(result.item.durability, 100);
  assert.deepEqual(result.item.history[1], {
    type: "repair",
    occurredAt: "2026-08-23T12:00:00.000Z",
    durabilityBefore: 88,
    durabilityAfter: 100,
    description: "철 1개로 내구도를 88에서 100(으)로 회복했습니다."
  });
  assert.equal(result.message, "철검을 수리했습니다. 내구도 88 → 100.");
  assert.equal(item.durability, 88);
});

test("철이 부족하면 장비를 수리하지 않는다", () => {
  const item = { id: "iron-sword", name: "철검", durability: 50, maxDurability: 100 };
  const result = repairEquipment(item, { iron: 0 }, REPAIR_RULES.fullRepair);

  assert.equal(result.repaired, false);
  assert.equal(result.item, item);
  assert.deepEqual(result.inventory, { iron: 0 });
  assert.match(result.message, /재료가 부족/);
});

test("내구도가 최대인 장비에는 재료를 소비하지 않는다", () => {
  const item = { id: "iron-sword", name: "철검", durability: 100, maxDurability: 100 };
  const result = repairEquipment(item, { iron: 1 }, REPAIR_RULES.fullRepair);

  assert.equal(result.repaired, false);
  assert.deepEqual(result.inventory, { iron: 1 });
  assert.match(result.message, /이미 최대/);
});

test("늑대 송곳니로 기존 장비를 개조하고 원본 기록을 유지한다", () => {
  const item = {
    id: "iron-sword",
    name: "철검",
    craftedAt: "2026-08-20T08:00:00.000Z",
    durability: 88,
    maxDurability: 100,
    history: [{ type: "crafted", occurredAt: "2026-08-20T08:00:00.000Z", description: "대장간에서 제작했습니다." }]
  };
  const result = modifyEquipment(
    item,
    { iron: 0, wolfFang: 1 },
    MODIFICATION_RULES.wolfFangEdge,
    "2026-08-23T14:00:00.000Z"
  );

  assert.equal(result.modified, true);
  assert.deepEqual(result.inventory, { iron: 0, wolfFang: 0 });
  assert.equal(result.item.id, item.id);
  assert.equal(result.item.craftedAt, item.craftedAt);
  assert.deepEqual(result.item.history[0], item.history[0]);
  assert.equal(result.item.history[1].type, "modify");
  assert.equal(result.item.durability, 98);
  assert.equal(result.item.maxDurability, 110);
  assert.deepEqual(result.item.modifications, [{ id: "wolf-fang-edge", name: "송곳니 날" }]);
  assert.match(result.message, /원본 기록은 유지/);
  assert.equal(item.maxDurability, 100);
});

test("송곳니가 부족하거나 같은 개조가 적용된 장비는 변경하지 않는다", () => {
  const item = { id: "iron-sword", name: "철검", modifications: [{ id: "wolf-fang-edge", name: "송곳니 날" }] };
  const duplicate = modifyEquipment(item, { wolfFang: 1 }, MODIFICATION_RULES.wolfFangEdge);
  const missing = modifyEquipment({ id: "iron-sword", name: "철검" }, { wolfFang: 0 }, MODIFICATION_RULES.wolfFangEdge);

  assert.equal(duplicate.modified, false);
  assert.deepEqual(duplicate.inventory, { wolfFang: 1 });
  assert.match(duplicate.message, /이미/);
  assert.equal(missing.modified, false);
  assert.match(missing.message, /재료가 부족/);
});
