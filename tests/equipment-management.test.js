import test from "node:test";
import assert from "node:assert/strict";
import { assignManagedEquipment, equipmentManagementEntries } from "../src/equipment-management.js";

test("보유 장비를 내구도, 원정, 처치, 특성과 함께 비교한다", () => {
  const entries = equipmentManagementEntries([{
    id: "fang-sword", name: "송곳니 검", weaponType: "sword", durability: 81, maxDurability: 110,
    hiddenTrait: { name: "늑대의 본능", discovered: true },
    history: [{ type: "combat", kills: { wolf: 2 } }]
  }]);
  assert.deepEqual(entries.map(({ name, weaponType, durability, maxDurability, expeditions, kills, trait }) =>
    ({ name, weaponType, durability, maxDurability, expeditions, kills, trait })), [{
    name: "송곳니 검", weaponType: "sword", durability: 81, maxDurability: 110,
    expeditions: 1, kills: 2, trait: "늑대의 본능"
  }]);
});

test("선택한 보유 장비만 NPC에게 지급하고 보유 목록에서 제거한다", () => {
  const sword = { id: "iron-sword", name: "철검" };
  const spear = { id: "hunting-spear", name: "사냥 창" };
  const result = assignManagedEquipment([sword, spear], "hunting-spear", { id: "luke", name: "루크" });
  assert.equal(result.given, true);
  assert.equal(result.npc.equipment.id, "hunting-spear");
  assert.deepEqual(result.items, [sword]);
});
